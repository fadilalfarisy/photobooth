"use client";

import { Building2, QrCode } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useEffect } from "react";
import { drawCircle, drawTick, fade, rise } from "@/components/motion";
import { PriceSummary } from "@/components/price-summary";
import { SelectableCard } from "@/components/selectable-card";
import { SimulationBadge } from "@/components/simulation-badge";
import { ScreenTitle, StepShell } from "@/components/step-shell";
import { StatusPanel } from "@/components/status-panel";
import { getPackage } from "@/data";
import { calculateTotal, extraPrintCount, formatRupiah } from "@/lib/pricing";
import { useSession, type PaymentMethod } from "@/session";
import { useFlowGuard } from "../_flow/use-flow-guard";

// PLACEHOLDER: isi QRIS dan nomor rekening dummy. Pembayaran disimulasikan dan selalu berhasil.
const DUMMY_QRIS = "SIMULASI-QRIS-PHOTOBOOTH";
/** QR ditulis ke atribut SVG, jadi pakai hex palet (design.md §2): espresso di atas cream. */
const QR_INK = "#1E100F";
const QR_PAPER = "#F6F3E4";
const DUMMY_ACCOUNT = "8808 1234 5678 90";
/** Jeda sebelum pembayaran simulasi dianggap berhasil (wireframes §2: 5 dtk). */
const PAY_DELAY_MS = 5_000;
/** Jeda layar "Berhasil" sebelum lanjut otomatis ke Frame. */
const CONTINUE_DELAY_MS = 2_000;

const METHODS: { id: PaymentMethod; name: string; hint: string; icon: React.ReactNode }[] = [
  { id: "qris", name: "QRIS", hint: "E-wallet atau m‑banking", icon: <QrCode strokeWidth={1.5} /> },
  { id: "transfer", name: "Transfer Bank", hint: "Ke rekening virtual", icon: <Building2 strokeWidth={1.5} /> },
];

// S-03 Pembayaran, Simulasi (US-03)
export default function BayarPage() {
  const allowed = useFlowGuard("/bayar");
  const router = useRouter();
  const { choices, updateChoices } = useSession();
  const pkg = getPackage(choices.packageId);
  const { paid, paymentMethod } = choices;

  // Simulasi: setelah jeda, pembayaran berhasil. Mengganti metode memulai ulang jeda.
  useEffect(() => {
    if (!allowed || paid) return;
    const id = setTimeout(() => updateChoices({ paid: true }), PAY_DELAY_MS);
    return () => clearTimeout(id);
  }, [allowed, paid, paymentMethod, updateChoices]);

  useEffect(() => {
    if (!paid) return;
    const id = setTimeout(() => router.push("/frame"), CONTINUE_DELAY_MS);
    return () => clearTimeout(id);
  }, [paid, router]);

  if (!allowed || !pkg) return null;

  const extra = extraPrintCount(pkg, choices.printCount);

  return (
    <StepShell step="Bayar" back={paid ? undefined : { label: "Kembali", href: "/paket" }}>
      <div className="grid flex-1 gap-12 landscape:grid-cols-12">
        <div className="flex flex-col landscape:col-span-6">
          <ScreenTitle title="Pembayaran" instruction="Pilih cara bayar, lalu selesaikan di HP-mu." />
          <div role="radiogroup" aria-label="Metode pembayaran" className="mt-8 grid grid-cols-2 gap-5">
            {METHODS.map((m) => (
              <SelectableCard
                key={m.id}
                label={m.name}
                selected={paymentMethod === m.id}
                onSelect={() => !paid && updateChoices({ paymentMethod: m.id })}
                className="gap-3"
              >
                <span className="text-burgundy [&_svg]:size-8">{m.icon}</span>
                <span className="type-h2">{m.name}</span>
                <span className="type-body text-[16px] text-muted-foreground">{m.hint}</span>
              </SelectableCard>
            ))}
          </div>
          <PriceSummary
            className="mt-8"
            format={formatRupiah}
            rows={[
              { label: `Paket ${pkg.name}`, amount: pkg.basePrice },
              {
                label: "Cetak tambahan",
                detail: `${extra} × ${formatRupiah(pkg.extraPrintPrice)}`,
                amount: extra * pkg.extraPrintPrice,
              },
            ]}
            total={calculateTotal(pkg, choices.printCount)}
          />
        </div>

        <div className="relative flex min-h-[480px] flex-col items-center justify-center rounded-lg bg-linen p-10 landscape:col-span-6">
          <div className="absolute top-5 right-5">
            <SimulationBadge />
          </div>
          <AnimatePresence mode="wait">
            {paid ? (
              <motion.div
                key="paid"
                variants={rise}
                initial="hidden"
                animate="shown"
              >
                <StatusPanel
                  icon={<DrawnCheck />}
                  title="Pembayaran Berhasil"
                  body="Lanjut memilih frame…"
                  className="[&>div:first-child]:text-success"
                />
              </motion.div>
            ) : (
              <motion.div
                key={paymentMethod}
                className="flex flex-col items-center text-center"
                variants={fade}
                initial="hidden"
                animate="shown"
                exit="gone"
              >
                {paymentMethod === "qris" ? (
                  <>
                    <div className="border border-burgundy bg-cream p-5">
                      <QRCodeSVG value={DUMMY_QRIS} size={240} fgColor={QR_INK} bgColor={QR_PAPER} />
                    </div>
                    <p className="type-body mt-6 max-w-[30ch]">
                      Pindai dengan aplikasi e‑wallet atau m‑banking.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="type-overline text-muted-foreground">Nomor rekening virtual</p>
                    <p className="type-price mt-3 text-burgundy">{DUMMY_ACCOUNT}</p>
                    <p className="type-body mt-6 max-w-[30ch]">
                      Transfer tepat {formatRupiah(calculateTotal(pkg, choices.printCount))} dari bank mana pun.
                    </p>
                  </>
                )}
                <p role="status" className="type-body mt-8 flex items-center gap-3 text-muted-foreground">
                  <span className="size-5 animate-spin rounded-full border-2 border-line border-t-burgundy motion-reduce:animate-none" />
                  Menunggu pembayaran…
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </StepShell>
  );
}

/** #4 Ikon ceklis yang tergambar. */
function DrawnCheck() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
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

