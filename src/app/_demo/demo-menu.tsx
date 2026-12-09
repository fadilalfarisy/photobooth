"use client";

import { Settings2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getFrame, getPackage, photoCount } from "@/data";
import { makeSamplePhoto } from "@/lib/sample-photo";
import { useSession, type SessionChoices } from "@/session";
import { demoStore, useDemo } from "./demo-store";

// PLACEHOLDER: data dummy default untuk lompat layar.
const DEMO_PACKAGE = "strip";
const DEMO_FRAME = "strip-a";

type Jump = {
  id: string;
  name: string;
  route: string;
  /** Sampai langkah mana data default diisi. */
  upto: "none" | "package" | "paid" | "frame" | "shooting" | "photos" | "printed";
};

const JUMPS: Jump[] = [
  { id: "S-01", name: "Start", route: "/", upto: "none" },
  { id: "S-02", name: "Pilih Paket", route: "/paket", upto: "none" },
  { id: "S-03", name: "Pembayaran", route: "/bayar", upto: "package" },
  { id: "S-04", name: "Pilih Frame", route: "/frame", upto: "paid" },
  { id: "S-06", name: "Ambil Foto", route: "/foto", upto: "shooting" },
  { id: "S-07", name: "Edit (Filter & Frame)", route: "/edit", upto: "photos" },
  { id: "S-08", name: "Mencetak", route: "/cetak", upto: "photos" },
  { id: "S-09", name: "Selesai & QR", route: "/selesai", upto: "printed" },
];

const ORDER = ["none", "package", "paid", "frame", "shooting", "photos", "printed"] as const;

/** Waktu Foto mulai sekarang. Dipanggil dari handler klik, bukan saat render. */
function now(): number {
  return Date.now();
}

/** Menu demo tersembunyi di pojok: hanya untuk review, bukan bagian alur customer. */
export function DemoMenu() {
  const router = useRouter();
  const { clearSession, updateChoices, resetPhotos, setPhoto } = useSession();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { jumpTo } = useDemo();

  // Lompatan selesai saat rute tujuan sudah tampil: guard kembali aktif.
  useEffect(() => {
    if (jumpTo !== null && pathname === jumpTo) demoStore.set({ jumpTo: null });
  }, [jumpTo, pathname]);

  function jump(j: Jump) {
    const level = ORDER.indexOf(j.upto);
    const pkg = getPackage(DEMO_PACKAGE)!;
    const frame = getFrame(DEMO_FRAME)!;
    const slotCount = photoCount(frame);

    demoStore.set({ jumpTo: j.route });
    clearSession();

    const patch: Partial<SessionChoices> = {};
    if (level >= 1) Object.assign(patch, { packageId: pkg.id, printCount: pkg.includedPrints });
    if (level >= 2) patch.paid = true;
    if (level >= 3) patch.frameId = frame.id;
    if (level >= 4) {
      patch.photoStartedAt = now();
    }
    if (level >= 6) patch.printed = true;
    updateChoices(patch);

    if (level >= 4) resetPhotos(slotCount);
    if (level >= 5) for (let i = 0; i < slotCount; i++) setPhoto(i, makeSamplePhoto(i));

    setOpen(false);
    router.push(j.route);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Menu demo"
            className="fixed top-1 left-1 z-40 opacity-40 hover:opacity-100 focus-visible:opacity-100"
          />
        }
      >
        <Settings2 />
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Menu demo</DialogTitle>
          <DialogDescription>Mengisi data contoh dan menghapus Sesi yang sedang berjalan.</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-1">
          {JUMPS.map((j) => (
            <li key={j.id}>
              <Button variant="ghost" className="w-full justify-start" onClick={() => jump(j)}>
                <Badge variant="outline" className="w-12 tabular-nums">
                  {j.id}
                </Badge>
                {j.name}
              </Button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
