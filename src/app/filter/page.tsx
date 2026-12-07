"use client";

import { CameraOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { LiveVideo } from "@/components/live-video";
import { ScreenTitle, StepShell } from "@/components/step-shell";
import { filters, getFilter, getFrame } from "@/data";
import { useCamera } from "@/hooks/use-camera";
import { cn } from "@/lib/utils";
import { useSession } from "@/session";
import { useFlowGuard } from "../_flow/use-flow-guard";

// S-05 Pilih Filter (US-05)
export default function FilterPage() {
  const allowed = useFlowGuard("/filter");
  const router = useRouter();
  const { choices, updateChoices, resetPhotos } = useSession();
  const { stream, status } = useCamera();
  const active = getFilter(choices.filterId) ?? filters[0];

  if (!allowed) return null;

  function startPhotos() {
    const frame = getFrame(choices.frameId);
    if (!frame) return;
    // Waktu Foto mulai saat masuk /foto, bukan sejak bayar (ARCHITECTURE §5).
    resetPhotos(frame.slots.length);
    updateChoices({ photoStartedAt: Date.now() });
    router.push("/foto");
  }

  return (
    <StepShell
      step="Filter"
      back={{ label: "Kembali", href: "/frame" }}
      next={{ label: "Mulai Foto", onClick: startPhotos }}
    >
      <div className="grid flex-1 items-start gap-12 landscape:grid-cols-12">
        <div className="photo-mat landscape:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden bg-espresso">
            {status === "error" ? (
              <div className="flex size-full flex-col items-center justify-center gap-4 text-rose">
                <CameraOff className="size-12" strokeWidth={1.5} />
                <p className="type-body max-w-[32ch] text-center">
                  Kamera belum terdeteksi. Kamu tetap bisa memilih filter dan mencoba lagi di langkah foto.
                </p>
              </div>
            ) : (
              <LiveVideo stream={stream} filterCss={active.css} />
            )}
          </div>
        </div>

        <div className="landscape:col-span-5">
          <ScreenTitle title="Pilih Filter" instruction="Filter yang sama dipakai di hasil cetak." />
          <div role="radiogroup" aria-label="Filter" className="mt-8 grid grid-cols-2 gap-4 portrait:grid-cols-4">
            {filters.map((f) => {
              const selected = f.id === active.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateChoices({ filterId: f.id })}
                  className="flex flex-col items-center gap-2 rounded-lg p-1.5 text-center"
                >
                  <span
                    className={cn(
                      "relative block aspect-[4/3] w-full overflow-hidden rounded-lg border bg-espresso",
                      selected ? "border-transparent" : "border-border",
                    )}
                  >
                    {status !== "error" && <LiveVideo stream={stream} filterCss={f.css} />}
                    {/* Double-rule di atas video, agar garis dalamnya tidak tertutup. */}
                    {selected && <span aria-hidden className="double-rule absolute inset-0 rounded-lg" />}
                  </span>
                  <span className={cn("type-body", selected ? "font-semibold text-burgundy" : "text-foreground")}>
                    {f.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StepShell>
  );
}
