"use client";

import { useEffect } from "react";
import { photoCount, type Frame } from "@/data";
import { composePhotos } from "@/lib/compose";
import { isComplete } from "@/lib/slots";

/**
 * Menyusun Hasil Akhir (foto + Frame + Filter) bila semua Slot terisi dan belum ada hasil.
 * Hasil disimpan lewat `onComposed` (memori Sesi), sehingga Cetak memakai gambar yang sama dengan pilihan terakhir di Edit.
 */
export function useComposite({
  frame,
  photos,
  filterCss,
  composite,
  onComposed,
}: {
  frame: Frame | undefined;
  photos: (string | null)[];
  filterCss: string;
  composite: string | null;
  onComposed: (dataUrl: string) => void;
}) {
  const ready = !!frame && isComplete(photos, photoCount(frame));

  useEffect(() => {
    if (!ready || !frame || composite) return;
    let cancelled = false;
    composePhotos({ frame, photos, filterCss }).then((url) => {
      if (!cancelled) onComposed(url);
    });
    return () => {
      cancelled = true;
    };
  }, [ready, frame, photos, filterCss, composite, onComposed]);
}
