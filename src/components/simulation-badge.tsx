import { Badge } from "@/components/ui/badge";

/** Penanda wajib bagian Simulasi (GLOSSARY): pembayaran dan cetak tidak sungguhan. */
export function SimulationBadge() {
  return (
    <Badge variant="outline" title="Prototipe: proses ini tidak sungguhan">
      Simulasi
    </Badge>
  );
}
