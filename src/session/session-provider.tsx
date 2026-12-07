"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { choicesStore } from "./storage";
import type { SessionChoices } from "./types";

type SessionContextValue = {
  /** Dipersist ke sessionStorage. */
  choices: SessionChoices;
  updateChoices: (patch: Partial<SessionChoices>) => void;

  /**
   * Foto mentah per Slot (data URL). Hanya di memori: hilang saat refresh (ADR-0002).
   * Array kosong berarti belum ada sesi foto di memori ini; `null` per Slot berarti Slot kosong.
   */
  photos: (string | null)[];
  /** `null` mengosongkan Slot (untuk Ulangi). Hasil Akhir lama ikut dibuang. */
  setPhoto: (slotIndex: number, dataUrl: string | null) => void;
  resetPhotos: (slotCount: number) => void;

  /** Hasil Akhir. Hanya di memori. */
  composite: string | null;
  setComposite: (dataUrl: string | null) => void;

  /** Hapus SEMUA data sesi. Wajib dipanggil saat kembali ke START (ARCHITECTURE §6). */
  clearSession: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const choices = useSyncExternalStore(
    choicesStore.subscribe,
    choicesStore.getSnapshot,
    choicesStore.getServerSnapshot,
  );
  const [photos, setPhotos] = useState<(string | null)[]>([]);
  const [composite, setComposite] = useState<string | null>(null);

  const setPhoto = useCallback((slotIndex: number, dataUrl: string | null) => {
    setPhotos((prev) => {
      const next = [...prev];
      next[slotIndex] = dataUrl;
      return next;
    });
    setComposite(null);
  }, []);

  const resetPhotos = useCallback((slotCount: number) => {
    setPhotos(Array.from({ length: slotCount }, () => null));
    setComposite(null);
  }, []);

  const clearSession = useCallback(() => {
    choicesStore.clear();
    setPhotos([]);
    setComposite(null);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      choices,
      updateChoices: choicesStore.update,
      photos,
      setPhoto,
      resetPhotos,
      composite,
      setComposite,
      clearSession,
    }),
    [choices, photos, setPhoto, resetPhotos, composite, clearSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession harus dipakai di dalam <SessionProvider>");
  return ctx;
}
