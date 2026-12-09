"use client";

import { useEffect } from "react";

const KIOSK_PARAM = "kiosk";
const KIOSK_STORAGE_KEY = "photobooth:kiosk";

/**
 * Mode kiosk hanya aktif bila halaman dibuka lewat `npm run kiosk` (`scripts/kiosk.ps1`), yang
 * menambahkan `?kiosk=1` ke URL. Tanda itu disimpan di sessionStorage agar tetap berlaku setelah
 * navigasi antar-layar menghapus query-nya. Dibuka biasa (mis. `npm run dev` di browser), tidak ada
 * yang terjadi.
 */
function isKioskMode(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get(KIOSK_PARAM) === "1") {
      window.sessionStorage.setItem(KIOSK_STORAGE_KEY, "1");
      return true;
    }
    return window.sessionStorage.getItem(KIOSK_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Kiosk: masuk layar penuh saat sentuhan/tombol pertama, dan masuk lagi pada sentuhan berikutnya
 * bila layar penuh sempat keluar. Cadangan untuk browser kiosk; browser hanya mengizinkan
 * Fullscreen API dari gestur pengguna, jadi tidak bisa otomatis saat halaman dimuat.
 */
export function KioskFullscreen() {
  useEffect(() => {
    if (!isKioskMode()) return;

    const root = document.documentElement;
    if (!root.requestFullscreen) return;

    const enter = () => {
      if (document.fullscreenElement) return;
      root.requestFullscreen({ navigationUI: "hide" }).catch(() => {
        // Ditolak (mis. di dalam iframe tanpa izin): biarkan, coba lagi di gestur berikutnya.
      });
    };

    // Capture phase agar tetap terpanggil walau handler lain menghentikan propagasi.
    window.addEventListener("pointerdown", enter, { capture: true });
    window.addEventListener("keydown", enter, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", enter, { capture: true });
      window.removeEventListener("keydown", enter, { capture: true });
    };
  }, []);

  return null;
}
