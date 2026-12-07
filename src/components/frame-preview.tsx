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
  className,
}: {
  frame: Frame;
  photos?: readonly (string | null | undefined)[];
  filterCss?: string;
  /** Isi Slot kosong. Default: nomor Slot dalam garis putus-putus. */
  renderEmpty?: (index: number) => React.ReactNode;
  className?: string;
}) {
  const onBurgundy = frame.paper === "burgundy";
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
            className={cn(
              "absolute flex items-center justify-center overflow-hidden",
              onBurgundy ? "bg-wine" : "bg-linen",
            )}
            style={{
              left: `${(slot.x / frame.width) * 100}%`,
              top: `${(slot.y / frame.height) * 100}%`,
              width: `${(slot.width / frame.width) * 100}%`,
              height: `${(slot.height / frame.height) * 100}%`,
            }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- data URL di memori, bukan aset statis
              <img src={photo} alt="" className="size-full object-cover" style={{ filter: filterCss }} />
            ) : renderEmpty ? (
              renderEmpty(i)
            ) : (
              <span
                className={cn(
                  "font-heading text-xl italic",
                  onBurgundy ? "text-rose/80" : "text-mocha/70",
                )}
              >
                {i + 1}
              </span>
            )}
          </div>
        );
      })}
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG berlubang di atas foto */}
      <img src={frame.src} alt="" className="pointer-events-none absolute inset-0 size-full" draggable={false} />
    </div>
  );
}
