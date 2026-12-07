"use client";

import { Printer } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { printEmerge, progressFill } from "@/components/motion";
import { SimulationBadge } from "@/components/simulation-badge";
import { StatusPanel } from "@/components/status-panel";
import { StepShell } from "@/components/step-shell";
import { getFilter, getFrame } from "@/data";
import { useComposite } from "@/hooks/use-composite";
import { useSession } from "@/session";
import { useFlowGuard } from "../_flow/use-flow-guard";

/** Lama simulasi cetak per lembar. */
const SHEET_MS = 2_600;

// S-08 Mencetak, Simulasi (US-08)
export default function CetakPage() {
  const allowed = useFlowGuard("/cetak");
  const router = useRouter();
  const { choices, updateChoices, photos, composite, setComposite } = useSession();
  const frame = getFrame(choices.frameId);
  const filterCss = getFilter(choices.filterId)?.css ?? "none";
  const total = choices.printCount;
  /** Lembar yang sudah keluar. */
  const [printed, setPrinted] = useState(0);

  // Dari E-02 di /foto, alur melewati Preview, jadi Hasil Akhir mungkin belum disusun.
  useComposite({ frame, photos, filterCss, composite, onComposed: setComposite });

  // Simulasi: satu lembar keluar tiap SHEET_MS, selalu berhasil.
  useEffect(() => {
    if (!allowed || !composite) return;
    if (printed >= total) {
      updateChoices({ printed: true });
      const id = setTimeout(() => router.push("/selesai"), 1_200);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setPrinted((n) => n + 1), SHEET_MS);
    return () => clearTimeout(id);
  }, [allowed, composite, printed, total, updateChoices, router]);

  if (!allowed || !frame) return null;

  const done = printed >= total;
  const sheet = Math.min(printed + 1, total);

  return (
    <StepShell step="Cetak">
      <div className="grid flex-1 items-center gap-16 landscape:grid-cols-12">
        <div className="flex flex-col items-center landscape:col-span-6">
          <StatusPanel
            icon={<Printer strokeWidth={1.5} />}
            title={done ? "Selesai Dicetak" : "Sedang Mencetak"}
            body={done ? `${total} lembar siap diambil di bawah.` : `Lembar ${sheet} dari ${total}`}
            className="w-full max-w-[420px]"
          >
            <div
              className="mt-8 h-1 w-full overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-label="Kemajuan cetak"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={printed}
            >
              <motion.div
                className="h-full bg-burgundy"
                initial={{ width: 0 }}
                animate={{ width: `${(printed / total) * 100}%`, transition: progressFill }}
              />
            </div>
            <div className="mt-6">
              <SimulationBadge />
            </div>
          </StatusPanel>
        </div>

        <div className="flex justify-center landscape:col-span-6">
          <PrintSlot composite={composite} sheetKey={done ? "done" : printed} aspect={frame.width / frame.height} />
        </div>
      </div>
    </StepShell>
  );
}

/** #7 Hasil Akhir keluar perlahan dari slot printer, satu kali per lembar. */
function PrintSlot({
  composite,
  sheetKey,
  aspect,
}: {
  composite: string | null;
  sheetKey: number | string;
  aspect: number;
}) {
  return (
    <div className="flex w-full max-w-[400px] flex-col items-center">
      <div aria-hidden className="relative z-10 h-4 w-full rounded-sm bg-espresso shadow-soft">
        <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-mocha" />
      </div>
      <div className="h-[520px] w-[86%] overflow-hidden">
        {composite && (
          <motion.div
            key={sheetKey}
            className="photo-mat mx-auto p-2"
            style={{ height: "100%", aspectRatio: aspect, maxWidth: "100%" }}
            variants={printEmerge(sheetKey === "done" ? 0 : SHEET_MS / 1000 - 0.3)}
            initial="hidden"
            animate="shown"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- Hasil Akhir berupa data URL di memori */}
            <img src={composite} alt="Hasil Akhir yang sedang dicetak" className="size-full object-contain" />
          </motion.div>
        )}
      </div>
    </div>
  );
}
