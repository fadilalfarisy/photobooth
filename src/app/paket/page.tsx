"use client";

import { Clock, Printer } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  PICK_HOLD_MS,
  packageCard,
  shutterFlash,
  tagReveal,
} from "@/components/motion";
import { NAV_RESET } from "@/components/page-transition";
import { PrintLayoutGlyph } from "@/components/print-layout-glyph";
import { StepShell } from "@/components/step-shell";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { packages } from "@/data";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/pricing";
import { useSession } from "@/session";

/** Tanpa sentuhan selama 60 detik sebelum bayar: Sesi dihapus, kembali ke START (ARCHITECTURE §5). */
const IDLE_MS = 60_000;

// S-02 Pilih Paket (US-02): empat kartu, satu per format cetak; ketuk kartu untuk lanjut bayar.
export default function PaketPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { choices, updateChoices } = useSession();
  // Paket yang baru diketuk: kartunya dikonfirmasi dulu sebelum pindah ke halaman bayar.
  const [pickedId, setPickedId] = useState<string | null>(null);

  // START menghapus Sesi saat dibuka.
  const goHome = useCallback(() => router.replace("/", NAV_RESET), [router]);
  useIdleTimeout(IDLE_MS, goHome);

  useEffect(() => {
    if (!pickedId) return;
    const t = setTimeout(() => router.push("/bayar"), PICK_HOLD_MS);
    return () => clearTimeout(t);
  }, [pickedId, router]);

  return (
    <StepShell>
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center gap-8">
        <h1 className="type-title">Pilih Paket</h1>
        <div
          role="radiogroup"
          aria-label="Paket"
          className="grid gap-6 portrait:grid-cols-2 landscape:grid-cols-4"
        >
          {packages.map((pkg) => {
            const picked = pkg.id === pickedId;
            const selected = pickedId ? picked : pkg.id === choices.packageId;
            return (
              <motion.button
                key={pkg.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${pkg.name}, ${formatRupiah(pkg.basePrice)}, waktu ${pkg.sessionDurationSec / 60} menit, cetak ${pkg.includedPrints} lembar`}
                // Setelah satu kartu diketuk, ketukan berikutnya diabaikan sampai halaman berganti.
                disabled={pickedId !== null}
                variants={packageCard}
                initial={false}
                animate={pickedId ? (picked ? "picked" : "dismissed") : "idle"}
                onClick={() => {
                  // Jumlah Cetakan mengikuti bawaan Paket; tidak ada cetak tambahan di kiosk.
                  updateChoices({
                    packageId: pkg.id,
                    printCount: pkg.includedPrints,
                  });
                  setPickedId(pkg.id);
                }}
                className="rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default"
              >
                <Card
                  className={cn(
                    "relative h-full transition-colors duration-300",
                    picked && "bg-primary text-primary-foreground ring-primary",
                  )}
                >
                  {/* Label "Dipilih" di pojok kanan atas kartu, sejajar dengan tepi atas gambar format. */}
                  <AnimatePresence>
                    {selected && (
                      <motion.span
                        className="absolute top-(--card-spacing) right-(--card-spacing) z-10"
                        variants={tagReveal}
                        initial="hidden"
                        animate="shown"
                      >
                        <Badge variant={picked ? "secondary" : "default"}>
                          Dipilih
                        </Badge>
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <div className="flex h-32 items-end px-(--card-spacing)">
                    <PrintLayoutGlyph layout={pkg.layout} />
                  </div>
                  <CardHeader>
                    <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-base">
                    <p className="type-figure mb-4 text-4xl">
                      {formatRupiah(pkg.basePrice)}
                    </p>
                    <span className="flex items-center gap-2">
                      <Clock
                        className={cn(
                          "size-4 text-muted-foreground transition-colors duration-300",
                          picked && "text-primary-foreground/70",
                        )}
                        aria-hidden
                      />
                      Waktu {pkg.sessionDurationSec / 60} menit
                    </span>
                    <span className="flex items-center gap-2">
                      <Printer
                        className={cn(
                          "size-4 text-muted-foreground transition-colors duration-300",
                          picked && "text-primary-foreground/70",
                        )}
                        aria-hidden
                      />
                      Cetak {pkg.includedPrints} lembar
                    </span>
                  </CardContent>
                  {/* Kilatan blitz di atas kartu yang dipilih, sama dengan jepretan di halaman foto. */}
                  {picked && (
                    <motion.div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-background"
                      variants={shutterFlash(!!reduce)}
                      initial="hidden"
                      animate="shown"
                    />
                  )}
                </Card>
              </motion.button>
            );
          })}
        </div>
      </div>
    </StepShell>
  );
}
