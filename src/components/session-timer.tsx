import { cn } from "@/lib/utils";

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Timer Waktu Foto `mm:ss` di kanan atas. Di bawah 60 detik berubah menjadi peringatan. */
export function SessionTimer({ remainingSec }: { remainingSec: number }) {
  const low = remainingSec < 60;
  return (
    <div
      role="timer"
      aria-label={`Sisa Waktu Foto ${Math.floor(remainingSec / 60)} menit ${remainingSec % 60} detik`}
      className={cn(
        "type-timer rounded-sm border px-4 py-1.5 transition-colors duration-300",
        low
          ? "border-destructive text-destructive dark:border-cream dark:bg-cream dark:text-wine"
          : "border-border text-foreground dark:border-rose/50",
      )}
    >
      {formatTimer(remainingSec)}
    </div>
  );
}
