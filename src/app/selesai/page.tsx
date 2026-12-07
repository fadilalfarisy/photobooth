"use client";

import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useCallback } from "react";
import { Ornament } from "@/components/ornament";
import { StepShell } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { useFlowGuard } from "../_flow/use-flow-guard";

// PLACEHOLDER: URL dummy, belum ada halaman unduh (ARCHITECTURE §8).
const DUMMY_SOFTCOPY_URL = "https://example.com/unduh/dummy";
/** QR ditulis ke atribut SVG, jadi pakai hex palet (design.md §2): espresso di atas cream. */
const QR_INK = "#1E100F";
const QR_PAPER = "#F6F3E4";
/** Kembali ke START otomatis (design.md S-09). Sentuhan mengulang hitungan. */
const AUTO_RETURN_MS = 30_000;

// S-09 Selesai & QR (US-09)
export default function SelesaiPage() {
  const allowed = useFlowGuard("/selesai");
  const router = useRouter();
  // START menghapus semua data Sesi saat dibuka (ARCHITECTURE §6).
  const finish = useCallback(() => router.replace("/"), [router]);
  const secondsLeft = useIdleTimeout(AUTO_RETURN_MS, finish);

  if (!allowed) return null;

  return (
    <StepShell dark bare>
      <div className="grid flex-1 items-center gap-16 landscape:grid-cols-12">
        <div className="landscape:col-span-7">
          <h1 className="type-display">Terima Kasih</h1>
          <Ornament className="mt-8" />
          <p className="type-body mt-8 max-w-[34ch] text-rose">
            Ambil hasil cetakmu di bawah. Pindai QR untuk menyimpan softcopy di HP.
          </p>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Button variant="quiet" size="kiosk" className="min-w-56" onClick={finish}>
              Selesai
            </Button>
            <p className="type-body text-[16px] text-rose" aria-live="off">
              Kembali ke awal otomatis dalam {secondsLeft} detik.
              <br />
              Data sesimu akan dihapus.
            </p>
          </div>
        </div>

        <div className="flex justify-center landscape:col-span-5">
          <figure className="light rounded-lg bg-cream p-8 text-center text-espresso">
            <div className="border border-burgundy p-4">
              <QRCodeSVG value={DUMMY_SOFTCOPY_URL} size={248} fgColor={QR_INK} bgColor={QR_PAPER} />
            </div>
            <figcaption className="mt-6">
              <span className="type-h2 block text-[24px]">Pindai untuk mengunduh</span>
              <span className="type-body mt-1 block text-[16px] text-mocha">
                Tautan contoh, belum aktif pada prototipe.
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </StepShell>
  );
}
