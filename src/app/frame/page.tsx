"use client";

import { FramePreview } from "@/components/frame-preview";
import { SelectableCard } from "@/components/selectable-card";
import { ScreenTitle, StepShell } from "@/components/step-shell";
import { frames } from "@/data";
import { useSession } from "@/session";
import { useFlowGuard } from "../_flow/use-flow-guard";

// S-04 Pilih Frame (US-04)
export default function FramePage() {
  const allowed = useFlowGuard("/frame");
  const { choices, updateChoices } = useSession();
  if (!allowed) return null;

  return (
    <StepShell
      step="Frame"
      // Tanpa Kembali: Bayar sudah berhasil, jadi tidak ada yang bisa diubah di sana.
      next={{ label: "Lanjut", href: "/filter", disabled: !choices.frameId }}
    >
      <ScreenTitle title="Pilih Frame" instruction="Jumlah foto mengikuti slot pada frame." />
      <div
        role="radiogroup"
        aria-label="Frame"
        className="mt-10 grid content-start gap-6 landscape:flex-1 landscape:grid-cols-4 portrait:grid-cols-2"
      >
        {frames.map((frame) => (
          <SelectableCard
            key={frame.id}
            label={`${frame.name}, ${frame.slots.length} foto`}
            selected={frame.id === choices.frameId}
            onSelect={() => updateChoices({ frameId: frame.id })}
            className="items-center gap-5 px-5 pt-7 pb-5"
          >
            {/* Tinggi pratinjau sama untuk semua frame; strip yang ramping tampil lebih sempit. */}
            <div className="flex h-[300px] w-full items-center justify-center">
              <div className="photo-mat h-full p-1.5">
                <FramePreview frame={frame} className="h-full" />
              </div>
            </div>
            <div className="w-full text-center">
              <h2 className="type-h2 text-[24px]">{frame.name}</h2>
              <p className="type-body text-[16px] text-muted-foreground">{frame.slots.length} foto</p>
            </div>
          </SelectableCard>
        ))}
      </div>
    </StepShell>
  );
}
