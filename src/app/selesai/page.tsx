"use client";

import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useCallback } from "react";
import { NAV_RESET } from "@/components/page-transition";
import { StepShell } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <StepShell bare>
      <div className="grid flex-1 items-center gap-16 landscape:grid-cols-12">
        <div className="flex flex-col gap-6 landscape:col-span-7">
          <h1 className="type-display">Terima Kasih</h1>
          <p className="type-lead text-muted-foreground">
            Ambil hasil cetakmu di bawah. Pindai QR untuk menyimpan softcopy di HP.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button variant="outline" size="lg" className="min-w-40" onClick={finish}>
              Selesai
            </Button>
            <p className="text-sm text-muted-foreground" aria-live="off">
              Kembali ke awal otomatis dalam {secondsLeft} detik.
              <br />
              Data sesimu akan dihapus.
            </p>
          </div>
        </div>

        <div className="flex justify-center landscape:col-span-5">
          <Card>
            <CardContent className="flex justify-center">
              <QRCodeSVG value={DUMMY_SOFTCOPY_URL} size={248} />
            </CardContent>
            <CardHeader className="text-center">
              <CardTitle>Pindai untuk mengunduh</CardTitle>
              <CardDescription>Tautan contoh, belum aktif pada prototipe.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </StepShell>
  );
}
