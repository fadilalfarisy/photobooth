"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useEffect } from "react";
import { drawCircle, drawTick, fade } from "@/components/motion";
import { SimulationBadge } from "@/components/simulation-badge";
import { StepShell } from "@/components/step-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { getPackage } from "@/data";
import { calculateTotal, formatRupiah } from "@/lib/pricing";
import { useSession } from "@/session";
import { useFlowGuard } from "../_flow/use-flow-guard";

// PLACEHOLDER: isi QRIS dummy. Pembayaran disimulasikan dan selalu berhasil.
const DUMMY_QRIS = "SIMULASI-QRIS-PHOTOBOOTH";
/** Jeda sebelum pembayaran simulasi dianggap berhasil. */
const PAY_DELAY_MS = 5_000;
/** Jeda status "Berhasil" sebelum lanjut otomatis ke Frame. */
const CONTINUE_DELAY_MS = 2_000;

// S-03 Pembayaran, Simulasi (US-03): judul + nominal, QRIS + status.
export default function BayarPage() {
  const allowed = useFlowGuard("/bayar");
  const router = useRouter();
  const { choices, updateChoices } = useSession();
  const pkg = getPackage(choices.packageId);
  const { paid } = choices;

  // Simulasi: setelah jeda, pembayaran berhasil.
  useEffect(() => {
    if (!allowed || paid) return;
    const id = setTimeout(() => updateChoices({ paid: true }), PAY_DELAY_MS);
    return () => clearTimeout(id);
  }, [allowed, paid, updateChoices]);

  useEffect(() => {
    if (!paid) return;
    const id = setTimeout(() => router.push("/frame"), CONTINUE_DELAY_MS);
    return () => clearTimeout(id);
  }, [paid, router]);

  if (!allowed || !pkg) return null;

  return (
    <StepShell
      back={paid ? undefined : { label: "Kembali", href: "/paket" }}
      headerRight={<SimulationBadge />}
    >
      <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="text-2xl">Pembayaran</CardTitle>
            <CardDescription className="text-primary-foreground/70">
              Paket {pkg.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <p className="type-figure text-5xl">
              {formatRupiah(calculateTotal(pkg, choices.printCount))}
            </p>
            <div className="flex size-72 items-center justify-center">
              <AnimatePresence mode="wait">
                {paid ? (
                  <motion.div
                    key="paid"
                    className="size-40 text-success"
                    variants={fade}
                    initial="hidden"
                    animate="shown"
                  >
                    <DrawnCheck />
                  </motion.div>
                ) : (
                  <motion.div
                    key="qr"
                    variants={fade}
                    initial="hidden"
                    animate="shown"
                    exit="gone"
                  >
                    <QRCodeSVG value={DUMMY_QRIS} size={256} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardContent>
          <CardFooter
            role="status"
            className="justify-center gap-2 border-primary-foreground/15 bg-transparent text-primary-foreground/70"
          >
            {paid ? (
              <span className="font-medium text-primary-foreground">
                Pembayaran berhasil, lanjut memilih frame…
              </span>
            ) : (
              <>
                <Spinner />
                Menunggu pembayaran QRIS…
              </>
            )}
          </CardFooter>
        </Card>
      </div>
    </StepShell>
  );
}

/** #4 Ikon ceklis yang tergambar. */
function DrawnCheck() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <motion.circle
        cx="32"
        cy="32"
        r="28"
        variants={drawCircle}
        initial="hidden"
        animate="shown"
      />
      <motion.path
        d="M20 33l8 8 16-17"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={drawTick}
        initial="hidden"
        animate="shown"
      />
    </svg>
  );
}
