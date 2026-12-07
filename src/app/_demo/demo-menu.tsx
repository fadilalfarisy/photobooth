"use client";

import { Settings2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { dialogPanel, overlay } from "@/components/motion";
import { getFrame, getPackage } from "@/data";
import { makeSamplePhoto } from "@/lib/sample-photo";
import { useSession, type SessionChoices } from "@/session";
import { demoStore, useDemo } from "./demo-store";

// PLACEHOLDER: data dummy default untuk lompat layar.
const DEMO_PACKAGE = "signature";
const DEMO_FRAME = "heritage-strip";

type Jump = {
  id: string;
  name: string;
  route: string;
  /** Sampai langkah mana data default diisi. */
  upto: "none" | "package" | "paid" | "frame" | "shooting" | "photos" | "printed";
  cameraFail?: boolean;
  /** Waktu Foto tinggal sekian detik (E-02). */
  secondsLeft?: number;
  /** Foto di memori dikosongkan seperti setelah refresh (E-03). */
  dropPhotos?: boolean;
};

const JUMPS: Jump[] = [
  { id: "S-01", name: "START", route: "/", upto: "none" },
  { id: "S-02", name: "Pilih Paket", route: "/paket", upto: "none" },
  { id: "S-03", name: "Pembayaran", route: "/bayar", upto: "package" },
  { id: "S-04", name: "Pilih Frame", route: "/frame", upto: "paid" },
  { id: "S-05", name: "Pilih Filter", route: "/filter", upto: "frame" },
  { id: "S-06", name: "Ambil Foto", route: "/foto", upto: "shooting" },
  { id: "S-07", name: "Preview", route: "/preview", upto: "photos" },
  { id: "S-08", name: "Mencetak", route: "/cetak", upto: "photos" },
  { id: "S-09", name: "Selesai & QR", route: "/selesai", upto: "printed" },
  { id: "E-01", name: "Kamera tidak terdeteksi", route: "/foto", upto: "shooting", cameraFail: true },
  { id: "E-02", name: "Waktu Foto habis di Foto", route: "/foto", upto: "shooting", secondsLeft: 3 },
  { id: "E-02b", name: "Waktu Foto habis di Preview", route: "/preview", upto: "photos", secondsLeft: 3 },
  { id: "E-03", name: "Foto hilang setelah refresh", route: "/foto", upto: "shooting", dropPhotos: true },
];

const ORDER = ["none", "package", "paid", "frame", "shooting", "photos", "printed"] as const;

/** Waktu mulai Waktu Foto agar tersisa `secondsLeft` detik (tanpa nilai: mulai sekarang). Dipanggil dari handler klik. */
function startedAt(durationSec: number, secondsLeft?: number): number {
  const elapsed = secondsLeft === undefined ? 0 : durationSec - secondsLeft;
  return Date.now() - elapsed * 1000;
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
    const slotCount = frame.slots.length;

    demoStore.set({ cameraFail: !!j.cameraFail, jumpTo: j.route });
    clearSession();

    const patch: Partial<SessionChoices> = {};
    if (level >= 1) Object.assign(patch, { packageId: pkg.id, printCount: pkg.includedPrints });
    if (level >= 2) patch.paid = true;
    if (level >= 3) patch.frameId = frame.id;
    if (level >= 4) {
      patch.photoStartedAt = startedAt(pkg.sessionDurationSec, j.secondsLeft);
    }
    if (level >= 6) patch.printed = true;
    updateChoices(patch);

    if (level >= 4) resetPhotos(j.dropPhotos ? 0 : slotCount);
    if (level >= 5) for (let i = 0; i < slotCount; i++) setPhoto(i, makeSamplePhoto(i));

    setOpen(false);
    router.push(j.route);
  }

  return (
    <>
      <button
        type="button"
        aria-label="Menu demo"
        onClick={() => setOpen(true)}
        className="fixed top-1 left-1 z-40 flex size-11 items-center justify-center rounded-sm text-mocha/40 transition-colors hover:text-mocha focus-visible:text-mocha"
      >
        <Settings2 className="size-5" strokeWidth={1.5} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-start justify-start bg-espresso/40 p-4"
            variants={overlay}
            initial="hidden"
            animate="shown"
            exit="hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Menu demo"
              variants={dialogPanel}
              initial="hidden"
              animate="shown"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
              className="light w-[380px] rounded-lg bg-cream p-5 text-espresso shadow-soft"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="type-overline text-mocha">Menu demo</p>
                <button
                  type="button"
                  aria-label="Tutup menu demo"
                  onClick={() => setOpen(false)}
                  className="flex size-11 items-center justify-center rounded-sm text-burgundy"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>
              </div>
              <ul className="grid gap-1">
                {JUMPS.map((j) => (
                  <li key={j.id}>
                    <button
                      type="button"
                      onClick={() => jump(j)}
                      className="flex min-h-11 w-full items-baseline gap-3 rounded-sm px-2 py-1.5 text-left text-[16px] hover:bg-linen"
                    >
                      <span className="w-11 font-semibold text-burgundy tabular-nums">{j.id}</span>
                      <span>{j.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[16px] text-mocha">Mengisi data contoh dan menghapus Sesi yang sedang berjalan.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
