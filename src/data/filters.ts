// PLACEHOLDER: daftar filter dummy (docs/design.md S-05).
import type { Filter } from "./types";

export const filters: Filter[] = [
  { id: "normal", name: "Normal", css: "none" },
  { id: "bw", name: "Hitam Putih", css: "grayscale(1) contrast(1.1)" },
  { id: "sepia", name: "Sepia", css: "sepia(0.8) contrast(1.05)" },
  { id: "warm", name: "Hangat", css: "sepia(0.25) saturate(1.3) brightness(1.05)" },
];

export function getFilter(id: string | null): Filter | undefined {
  return filters.find((f) => f.id === id);
}
