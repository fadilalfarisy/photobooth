import { cn } from "@/lib/utils";

export const STEPS = ["Paket", "Bayar", "Frame", "Filter", "Foto", "Preview", "Cetak"] as const;
export type StepName = (typeof STEPS)[number];

/**
 * 7 langkah disambung garis tipis (design.md §5). Langkah aktif bertitik penuh,
 * langkah selesai berwarna primary, langkah berikutnya redup.
 */
export function StepIndicator({ current }: { current: StepName }) {
  const index = STEPS.indexOf(current);
  return (
    <nav aria-label={`Langkah ${index + 1} dari ${STEPS.length}`} className="hidden landscape:lg:block">
      <ol className="flex items-center">
        {STEPS.map((name, i) => {
          const state = i < index ? "done" : i === index ? "current" : "todo";
          return (
            <li key={name} className="flex items-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn("mx-3 h-px w-6", i <= index ? "bg-primary" : "bg-border dark:bg-rose/40")}
                />
              )}
              <span
                aria-current={state === "current" ? "step" : undefined}
                className={cn(
                  "type-overline flex items-center gap-2",
                  state === "todo" ? "text-line dark:text-rose/70" : "text-primary",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full border",
                    state === "current" ? "border-primary bg-primary" : "border-transparent",
                    state === "done" && "border-primary",
                  )}
                />
                {name}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Versi ringkas untuk layar sempit/portrait, menggantikan deretan 7 label. */
export function StepCaption({ current }: { current: StepName }) {
  const index = STEPS.indexOf(current);
  return (
    <p className="type-overline text-muted-foreground landscape:lg:hidden">
      Langkah {index + 1} dari {STEPS.length}
    </p>
  );
}
