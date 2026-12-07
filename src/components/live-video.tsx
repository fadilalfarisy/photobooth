"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Menampilkan stream webcam yang sudah dibuka (mirror, dengan filter CSS).
 * Beberapa LiveVideo boleh memakai stream yang sama, mis. thumbnail chip filter.
 */
export function LiveVideo({
  stream,
  filterCss,
  className,
  videoRef,
}: {
  stream: MediaStream | null;
  filterCss: string;
  className?: string;
  /** Diisi jika halaman perlu mengambil frame dari video ini. */
  videoRef?: React.RefObject<HTMLVideoElement | null>;
}) {
  const ownRef = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? ownRef;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.srcObject = stream;
    if (stream) video.play().catch(() => {});
  }, [stream, ref]);

  return (
    <video
      ref={ref}
      playsInline
      muted
      aria-hidden
      className={cn("size-full -scale-x-100 object-cover", className)}
      style={{ filter: filterCss }}
    />
  );
}
