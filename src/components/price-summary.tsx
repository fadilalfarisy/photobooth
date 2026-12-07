"use client";

import { AnimatedNumber } from "@/components/motion";
import { cn } from "@/lib/utils";

export type PriceRow = { label: string; detail?: string; amount: number };

/** Panel linen: baris label/jumlah, hairline burgundy, lalu total besar (design.md §6). */
export function PriceSummary({
  rows,
  total,
  format,
  className,
}: {
  rows: PriceRow[];
  total: number;
  format: (amount: number) => string;
  className?: string;
}) {
  return (
    <section aria-label="Ringkasan harga" className={cn("rounded-lg bg-linen px-7 py-6", className)}>
      <dl className="space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-6">
            <dt className="type-body">
              {row.label}
              {row.detail && <span className="block text-[16px] text-muted-foreground">{row.detail}</span>}
            </dt>
            <dd className="type-body tabular-nums">
              <AnimatedNumber value={row.amount} format={format} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="my-4 h-px bg-burgundy" />
      <div className="flex items-baseline justify-between gap-6">
        <span className="type-overline text-muted-foreground">Total</span>
        <span className="type-price text-[40px] text-burgundy">
          <AnimatedNumber value={total} format={format} />
        </span>
      </div>
    </section>
  );
}
