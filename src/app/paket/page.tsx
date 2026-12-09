"use client";

import { Clock, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { NAV_RESET } from "@/components/page-transition";
import { StepShell } from "@/components/step-shell";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { packages } from "@/data";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { formatRupiah } from "@/lib/pricing";
import { useSession } from "@/session";

/** Tanpa sentuhan selama 60 detik sebelum bayar: Sesi dihapus, kembali ke START (ARCHITECTURE §5). */
const IDLE_MS = 60_000;

// S-02 Pilih Paket (US-02): tiga kartu, ketuk kartu untuk lanjut bayar.
export default function PaketPage() {
  const router = useRouter();
  const { choices, updateChoices } = useSession();

  // START menghapus Sesi saat dibuka.
  const goHome = useCallback(() => router.replace("/", NAV_RESET), [router]);
  useIdleTimeout(IDLE_MS, goHome);

  return (
    <StepShell>
      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center gap-8">
        <h1 className="type-title">Pilih Paket</h1>
        <div
          role="radiogroup"
          aria-label="Paket"
          className="grid gap-6 landscape:grid-cols-3"
        >
          {packages.map((pkg) => {
            const selected = pkg.id === choices.packageId;
            return (
              <button
                key={pkg.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${pkg.name}, ${formatRupiah(pkg.basePrice)}, Waktu Foto ${pkg.sessionDurationSec / 60} menit`}
                onClick={() => {
                  // Jumlah Cetakan mengikuti bawaan Paket; tidak ada cetak tambahan di kiosk.
                  updateChoices({
                    packageId: pkg.id,
                    printCount: pkg.includedPrints,
                  });
                  router.push("/bayar");
                }}
                className="rounded-xl text-left transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]"
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                    {selected && (
                      <CardAction>
                        <Badge>Dipilih</Badge>
                      </CardAction>
                    )}
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-base">
                    <p className="type-figure mb-4 text-4xl">
                      {formatRupiah(pkg.basePrice)}
                    </p>
                    <span className="flex items-center gap-2">
                      <Clock
                        className="size-4 text-muted-foreground"
                        aria-hidden
                      />
                      Waktu foto {pkg.sessionDurationSec / 60} menit
                    </span>
                    <span className="flex items-center gap-2">
                      <Printer
                        className="size-4 text-muted-foreground"
                        aria-hidden
                      />
                      Termasuk {pkg.includedPrints} lembar cetak
                    </span>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>
      </div>
    </StepShell>
  );
}
