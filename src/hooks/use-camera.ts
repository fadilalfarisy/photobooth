"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "loading" | "ready" | "error";

/**
 * Mengelola webcam lewat getUserMedia. Stream dimatikan saat komponen unmount
 * (tidak ada stream yang tertinggal setelah keluar dari halaman kamera).
 *
 * `forceError` dipakai menu demo untuk menampilkan E-01 tanpa mencabut kamera.
 */
export function useCamera({ forceError = false }: { forceError?: boolean } = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let opened: MediaStream | null = null;

    async function open() {
      if (forceError) throw new DOMException("demo", "NotFoundError");
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("UNSUPPORTED");
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: "user" },
        audio: false,
      });
      if (cancelled) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      opened = s;
      setStream(s);
      setError(null);
      setStatus("ready");
    }

    open().catch((err: unknown) => {
      if (cancelled) return;
      setStream(null);
      setError(describeCameraError(err));
      setStatus("error");
    });

    return () => {
      cancelled = true;
      opened?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt, forceError]);

  /** Untuk tombol "Coba Lagi" (AC-06.4). */
  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  /** Ambil satu frame dari `videoRef` sebagai data URL (tanpa filter; filter diterapkan saat komposisi). */
  const capture = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    // Live view ditampilkan mirror; hasil foto juga di-mirror agar sesuai yang dilihat customer.
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.9);
  }, []);

  return { videoRef, stream, status, error, retry, capture };
}

function describeCameraError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError") return "Izin kamera ditolak di browser.";
  if (name === "NotFoundError") return "Tidak ada kamera yang terhubung.";
  if (err instanceof Error && err.message === "UNSUPPORTED") {
    return "Browser ini tidak bisa membuka kamera (butuh HTTPS atau localhost).";
  }
  return "Kamera sedang dipakai aplikasi lain atau tidak merespons.";
}
