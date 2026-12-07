import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** `[ − ]  3 lembar  [ + ]` (design.md §6). */
export function QuantityStepper({
  value,
  min,
  max,
  onChange,
  disabled,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-4" role="group" aria-label="Jumlah Cetakan">
      <Button
        variant="quiet"
        size="kiosk-icon"
        aria-label="Kurangi satu lembar"
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus strokeWidth={1.5} />
      </Button>
      <output aria-live="polite" className="min-w-36 text-center">
        <span className="font-heading text-[32px] font-semibold tabular-nums">{value}</span>
        <span className="type-body ml-2 text-muted-foreground">lembar</span>
      </output>
      <Button
        variant="quiet"
        size="kiosk-icon"
        aria-label="Tambah satu lembar"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus strokeWidth={1.5} />
      </Button>
    </div>
  );
}
