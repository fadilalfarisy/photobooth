// Fungsi murni untuk kemajuan pengisian Slot. Tanpa React.

/** Foto per Slot; `null` atau tidak ada = Slot kosong. */
export type SlotPhotos = readonly (string | null | undefined)[];

/** Indeks Slot kosong pertama, atau `null` jika semua Slot terisi. */
export function nextEmptySlot(photos: SlotPhotos, slotCount: number): number | null {
  for (let i = 0; i < slotCount; i++) {
    if (!photos[i]) return i;
  }
  return null;
}

/** Semua indeks Slot yang belum berisi foto (dipakai saat Waktu Foto habis). */
export function emptySlots(photos: SlotPhotos, slotCount: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < slotCount; i++) {
    if (!photos[i]) result.push(i);
  }
  return result;
}

export function isComplete(photos: SlotPhotos, slotCount: number): boolean {
  return slotCount > 0 && nextEmptySlot(photos, slotCount) === null;
}
