// Saklar menu demo (wireframes §2). Hanya di memori, bukan bagian Sesi customer.
import { useSyncExternalStore } from "react";

type DemoState = {
  cameraFail: boolean;
  /**
   * Rute tujuan lompatan demo yang sedang berjalan. Selama terisi, guard halaman lain tidak
   * mengalihkan, karena data Sesi sedang diganti sebelum navigasi selesai.
   */
  jumpTo: string | null;
};

let state: DemoState = { cameraFail: false, jumpTo: null };
const listeners = new Set<() => void>();

export const demoStore = {
  set(patch: Partial<DemoState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => state,
};

export function useDemo(): DemoState {
  return useSyncExternalStore(demoStore.subscribe, demoStore.get, demoStore.get);
}
