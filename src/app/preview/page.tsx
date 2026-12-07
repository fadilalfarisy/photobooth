"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { placeOnTable } from "@/components/motion";
import { SessionTimer } from "@/components/session-timer";
import { SlotStrip } from "@/components/slot-strip";
import { ScreenTitle, StepShell } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { getFilter, getFrame, getPackage } from "@/data";
import { useComposite } from "@/hooks/use-composite";
import { useCountdown } from "@/hooks/use-countdown";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { useSession } from "@/session";
import { TimeUpDialog } from "../_flow/time-up-dialog";
import { useFlowGuard } from "../_flow/use-flow-guard";

// S-07 Preview (US-07)
export default function PreviewPage() {
  const allowed = useFlowGuard("/preview");
  const router = useRouter();
  const { choices, photos, setPhoto, composite, setComposite } = useSession();
  const frame = getFrame(choices.frameId);
  const pkg = getPackage(choices.packageId);
  const filterCss = getFilter(choices.filterId)?.css ?? "none";

  const timeUp = useCountdown();
  const { start: startTimeUp } = timeUp;
  const [expired, setExpired] = useState(false);

  useComposite({ frame, photos, filterCss, composite, onComposed: setComposite });

  // Waktu Foto habis di Preview: semua Slot sudah terisi, jadi langsung cetak setelah dialog.
  const onExpire = useCallback(() => {
    setExpired(true);
    startTimeUp(3, () => router.push("/cetak"));
  }, [startTimeUp, router, setExpired]);
  const { remainingSec } = useSessionTimer(pkg?.sessionDurationSec ?? 0, choices.photoStartedAt, onExpire);

  if (!allowed || !frame) return null;

  function ulangi(slot: number) {
    // Slot dikosongkan; /foto otomatis mengambil Slot kosong pertama lalu kembali ke sini.
    setPhoto(slot, null);
    router.push("/foto");
  }

  return (
    <StepShell step="Preview" headerRight={<SessionTimer remainingSec={remainingSec} />}>
      <div className="grid flex-1 items-center gap-14 landscape:grid-cols-12">
        <div className="flex h-full max-h-[640px] items-center justify-center landscape:col-span-6">
          {composite ? (
            <motion.div
              variants={placeOnTable}
              initial="hidden"
              animate="shown"
              className="photo-mat h-full max-h-[620px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- Hasil Akhir berupa data URL di memori */}
              <img
                src={composite}
                alt={`Hasil Akhir dengan frame ${frame.name}`}
                className="h-full w-auto"
                style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
              />
            </motion.div>
          ) : (
            <p className="type-body text-muted-foreground" role="status">
              Menyusun hasilmu…
            </p>
          )}
        </div>

        <div className="flex flex-col landscape:col-span-6">
          <ScreenTitle title="Hasilmu" instruction="Ketuk Ulangi di bawah foto selama waktu masih ada." />
          <SlotStrip
            className="mt-8"
            photos={photos}
            slotCount={frame.slots.length}
            current={null}
            filterCss={filterCss}
            renderBelow={(i) => (
              <Button
                variant="text"
                size="inline"
                className="text-[18px]"
                disabled={expired}
                aria-label={`Ulangi foto ${i + 1}`}
                onClick={() => ulangi(i)}
              >
                Ulangi
              </Button>
            )}
          />
          <div className="mt-12 flex flex-col gap-3">
            <Button size="kiosk" disabled={!composite || expired} onClick={() => router.push("/cetak")}>
              Cetak Sekarang
            </Button>
            <p className="type-body text-center text-muted-foreground">
              Akan dicetak: {choices.printCount} lembar
            </p>
          </div>
        </div>
      </div>

      {expired && (
        <TimeUpDialog seconds={timeUp.value} body="Semua foto sudah ada. Hasilmu langsung dicetak." />
      )}
    </StepShell>
  );
}
