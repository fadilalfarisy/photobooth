"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { PriceSummary } from "@/components/price-summary";
import { QuantityStepper } from "@/components/quantity-stepper";
import { SelectableCard } from "@/components/selectable-card";
import { ScreenTitle, StepShell } from "@/components/step-shell";
import { getPackage, packages } from "@/data";
import { useIdleTimeout } from "@/hooks/use-idle-timeout";
import { calculateTotal, clampPrintCount, extraPrintCount, formatRupiah } from "@/lib/pricing";
import { useSession } from "@/session";

/** Tanpa sentuhan selama 60 detik sebelum bayar: Sesi dihapus, kembali ke START (ARCHITECTURE §5). */
const IDLE_MS = 60_000;

// S-02 Pilih Paket (US-02)
export default function PaketPage() {
  const router = useRouter();
  const { choices, updateChoices } = useSession();
  const selected = getPackage(choices.packageId);

  // START menghapus Sesi saat dibuka.
  const goHome = useCallback(() => router.replace("/"), [router]);
  useIdleTimeout(IDLE_MS, goHome);

  const included = selected?.includedPrints ?? 2;
  const extra = selected ? extraPrintCount(selected, choices.printCount) : 0;
  const extraPrice = selected?.extraPrintPrice ?? packages[0].extraPrintPrice;

  return (
    <StepShell
      step="Paket"
      back={{ label: "Kembali", onClick: goHome }}
      next={{
        label: "Lanjut ke Pembayaran",
        href: "/bayar",
        disabled: !selected,
      }}
    >
      <ScreenTitle title="Pilih Paket" instruction={`Harga sudah termasuk ${included} lembar cetak.`} />

      <div
        role="radiogroup"
        aria-label="Paket"
        className="mt-8 grid gap-6 landscape:grid-cols-3 portrait:grid-cols-1"
      >
        {packages.map((pkg) => (
          <SelectableCard
            key={pkg.id}
            label={`${pkg.name}, ${formatRupiah(pkg.basePrice)}, Waktu Foto ${pkg.sessionDurationSec / 60} menit`}
            selected={pkg.id === choices.packageId}
            onSelect={() =>
              updateChoices({ packageId: pkg.id, printCount: clampPrintCount(pkg, choices.printCount) })
            }
          >
            <h2 className="type-h2">{pkg.name}</h2>
            <div className="mt-5">
              <p className="type-price text-burgundy">{formatRupiah(pkg.basePrice)}</p>
              <p className="type-body mt-2 text-[18px]">Waktu foto {pkg.sessionDurationSec / 60} menit</p>
              <p className="type-body text-[18px] text-muted-foreground">
                Termasuk {pkg.includedPrints} lembar cetak
              </p>
            </div>
          </SelectableCard>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-8 landscape:grid-cols-12">
        <div className="landscape:col-span-6">
          <h2 className="type-h2">Cetak tambahan</h2>
          <p className="type-body mt-1 text-muted-foreground">
            {formatRupiah(extraPrice)} per lembar tambahan.
          </p>
          <div className="mt-5">
            <QuantityStepper
              value={choices.printCount}
              min={selected?.includedPrints ?? 2}
              max={selected?.maxPrints ?? 2}
              disabled={!selected}
              onChange={(n) => selected && updateChoices({ printCount: clampPrintCount(selected, n) })}
            />
          </div>
          {!selected && <p className="type-body mt-3 text-[16px] text-muted-foreground">Pilih paket dulu.</p>}
        </div>

        <PriceSummary
          className="landscape:col-span-6"
          format={formatRupiah}
          rows={[
            { label: selected ? `Paket ${selected.name}` : "Paket", amount: selected?.basePrice ?? 0 },
            {
              label: "Cetak tambahan",
              detail: `${extra} × ${formatRupiah(extraPrice)}`,
              amount: extra * extraPrice,
            },
          ]}
          total={selected ? calculateTotal(selected, choices.printCount) : 0}
        />
      </div>
    </StepShell>
  );
}
