import type { Frame } from "@/data";
import { cn } from "@/lib/utils";

/**
 * Pratinjau Frame di layar: isi Slot di bawah, gambar frame (berlubang) di atas.
 * Posisi Slot memakai persen dari koordinat yang sama dengan komposisi canvas.
 */
export function FramePreview({
  frame,
  photos = [],
  filterCss = "none",
  renderEmpty,
  renderOverlay,
  className,
}: {
  frame: Frame;
  photos?: readonly (string | null | undefined)[];
  filterCss?: string;
  /** Isi Slot kosong. Default: nomor Slot dalam garis putus-putus. */
  renderEmpty?: (index: number) => React.ReactNode;
  /** Lapisan di atas tiap foto (argumen: indeks foto), mis. tombol Ulangi di layar Edit. */
  renderOverlay?: (index: number) => React.ReactNode;
  className?: string;
}) {
  // Lapisan (mis. tombol Ulangi) dipasang sekali per foto, di Slot terakhir yang menampilkannya:
  // pada kertas 2x4 itu strip kanan, bukan strip kiri.
  const overlaySlot = new Map<number, number>();
  frame.slots.forEach((slot, i) => overlaySlot.set(slot.photo ?? i, i));

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
    >
      {frame.slots.map((slot, i) => {
        // Slot ulangan (mis. strip kedua di kertas 2x4) memakai foto Slot aslinya.
        const copy = slot.photo !== undefined;
        const photoIndex = slot.photo ?? i;
        const photo = photos[photoIndex];
        return (
          <div
            key={i}
            className="absolute flex items-center justify-center overflow-hidden bg-muted"
            style={{
              left: `${(slot.x / frame.width) * 100}%`,
              top: `${(slot.y / frame.height) * 100}%`,
              width: `${(slot.width / frame.width) * 100}%`,
              height: `${(slot.height / frame.height) * 100}%`,
              transform: slot.rotation ? `rotate(${slot.rotation}deg)` : undefined,
            }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- data URL di memori, bukan aset statis
              <img src={photo} alt="" className="size-full object-cover" style={{ filter: filterCss }} />
            ) : copy ? (
              <span className="text-xl text-muted-foreground">{slot.photo! + 1}</span>
            ) : renderEmpty ? (
              renderEmpty(i)
            ) : (
              <span className="text-xl text-muted-foreground">{i + 1}</span>
            )}
            {overlaySlot.get(photoIndex) === i && renderOverlay?.(photoIndex)}
          </div>
        );
      })}
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG berlubang di atas foto */}
      <img src={frame.src} alt="" className="pointer-events-none absolute inset-0 size-full" draggable={false} />
    </div>
  );
}
