"use client";

import { motion } from "motion/react";
import { lateHint } from "@/components/motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { StepShell } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { useSession } from "@/session";
import { demoStore } from "./_demo/demo-store";

// S-01 START (US-01): logo kiri atas, judul + deskripsi + tombol di tengah.
export default function StartPage() {
  const router = useRouter();
  const { clearSession } = useSession();

  // Kembali ke START = Sesi dihapus (ARCHITECTURE §6), dari Selesai, idle di Paket, atau jalan lain.
  // Dihapus di sini, bukan sebelum navigasi, agar guard halaman lama tidak sempat mengalihkan ke /paket.
  useEffect(() => {
    clearSession();
    demoStore.set({ cameraFail: false });
  }, [clearSession]);

  function begin() {
    router.push("/paket");
  }

  return (
    <StepShell>
      {/* Seluruh layar bisa disentuh untuk mulai; tombol Mulai tetap ada untuk keyboard dan pembaca layar. */}
      <div
        onClick={begin}
        className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-6 text-center"
      >
        <h1 className="type-display">Photobooth</h1>
        <p className="type-lead text-muted-foreground">
          Abadikan momenmu dalam beberapa langkah.
        </p>
        <Button
          size="lg"
          className="mt-4 min-w-48"
          onClick={(e) => {
            e.stopPropagation();
            begin();
          }}
        >
          Mulai
        </Button>
        <motion.p
          className="text-sm text-muted-foreground"
          variants={lateHint}
          initial="hidden"
          animate="shown"
        >
          Sentuh layar untuk memulai
        </motion.p>
      </div>
    </StepShell>
  );
}
