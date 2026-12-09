"use client";

import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useCallback } from "react";
import { NAV_RESET } from "@/components/page-transition";
import { StepShell } from "@/components/step-shell";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { useFlowGuard } from "../_flow/use-flow-guard";

// PLACEHOLDER: URL dummy, belum ada halaman unduh (ARCHITECTURE §8).
const DUMMY_SOFTCOPY_URL = "https://example.com/unduh/dummy";
/** Kembali ke START otomatis. Sentuhan mengulang hitungan. */
const AUTO_RETURN_MS = 30_000;

// S-09 Selesai & QR (US-09)
export default function SelesaiPage() {
  const allowed = useFlowGuard("/selesai");
  const router = useRouter();
  // START menghapus semua data Sesi saat dibuka (ARCHITECTURE §6).
  const finish = useCallback(() => router.replace("/", NAV_RESET), [router]);
  const secondsLeft = useIdleTimeout(AUTO_RETURN_MS, finish);

  if (!allowed) return null;

  return (
    // Teks dan QR berdampingan sebagai satu kelompok di tengah layar; bertumpuk saat portrait.
    <StepShell>
      <div className="flex flex-1 items-center justify-center gap-20 portrait:flex-col portrait:gap-10 portrait:text-center">
        <div className="flex flex-col gap-4 portrait:items-center">
          <h1 className="type-display">Terima kasih</h1>
          <p className="type-lead text-muted-foreground">
            Pindai QR untuk menyimpan softcopy di HP.
          </p>
        </div>

        <Card className="w-80 shrink-0 bg-primary text-center text-primary-foreground [--card-spacing:--spacing(6)]">
          <CardContent className="flex justify-center">
            <QRCodeSVG
              value={DUMMY_SOFTCOPY_URL}
              size={272}
              title="QR untuk mengunduh softcopy"
              className="size-full"
            />
          </CardContent>
          <CardFooter
            className="flex-col gap-0.5 border-primary-foreground/15 bg-transparent py-4 text-primary-foreground/70"
            aria-live="off"
          >
            <p>
              Kembali ke awal dalam{" "}
              <span className="type-figure text-base text-primary-foreground">
                {secondsLeft}
              </span>{" "}
              detik
            </p>
            <p>Data sesimu akan dihapus.</p>
          </CardFooter>
        </Card>
      </div>
    </StepShell>
  );
}
