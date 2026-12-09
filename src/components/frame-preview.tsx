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
  /** Lapisan di atas foto tiap Slot, mis. tombol Ulangi di layar Edit. */
  renderOverlay?: (index: number) => React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
    >
      {frame.slots.map((slot, i) => {
        const photo = photos[i];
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
            ) : renderEmpty ? (
              renderEmpty(i)
            ) : (
              <span className="text-xl text-muted-foreground">{i + 1}</span>
            )}
            {renderOverlay?.(i)}
          </div>
        );
      })}
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG berlubang di atas foto */}
      <img src={frame.src} alt="" className="pointer-events-none absolute inset-0 size-full" draggable={false} />
    </div>
  );
}
