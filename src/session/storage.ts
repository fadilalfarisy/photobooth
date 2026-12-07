// Satu-satunya modul yang membaca dan menulis sessionStorage (ARCHITECTURE §4).
// Berbentuk external store agar bisa dibaca lewat useSyncExternalStore tanpa hydration mismatch.
import { initialChoices, type SessionChoices } from "./types";

const STORAGE_KEY = "photobooth.session.v1";

let cache: SessionChoices | null = null;
const listeners = new Set<() => void>();

function read(): SessionChoices {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialChoices;
    return { ...initialChoices, ...(JSON.parse(raw) as Partial<SessionChoices>) };
  } catch {
    return initialChoices;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export const choicesStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): SessionChoices {
    if (cache === null) cache = read();
    return cache;
  },
  getServerSnapshot(): SessionChoices {
    return initialChoices;
  },
  update(patch: Partial<SessionChoices>) {
    cache = { ...choicesStore.getSnapshot(), ...patch };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    emit();
  },
  clear() {
    cache = initialChoices;
    window.sessionStorage.removeItem(STORAGE_KEY);
    emit();
  },
};
