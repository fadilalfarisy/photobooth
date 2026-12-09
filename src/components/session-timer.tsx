import { Badge } from "@/components/ui/badge";

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Timer Waktu Foto `mm:ss` di kanan atas. Di bawah 60 detik berubah menjadi peringatan. */
export function SessionTimer({ remainingSec }: { remainingSec: number }) {
  return (
    <Badge
      role="timer"
      aria-label={`Sisa Waktu Foto ${Math.floor(remainingSec / 60)} menit ${remainingSec % 60} detik`}
      variant={remainingSec < 60 ? "destructive" : "outline"}
      className="tabular-nums"
    >
      {formatTimer(remainingSec)}
    </Badge>
  );
}
