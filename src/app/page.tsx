"use client";

import { motion } from "motion/react";
import { lateHint } from "@/components/motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Ornament } from "@/components/ornament";
import { StepShell } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { useSession } from "@/session";
import { demoStore } from "./_demo/demo-store";
import { StripCollage } from "./_start/strip-collage";

// S-01 START (US-01)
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
    <StepShell dark bare>
      {/* Seluruh layar bisa disentuh untuk mulai; tombol Mulai tetap ada untuk keyboard dan pembaca layar. */}
      <div
        onClick={begin}
        className="grid flex-1 cursor-pointer items-center gap-12 landscape:grid-cols-12 portrait:grid-rows-[1fr_auto]"
      >
        <div className="flex flex-col items-start landscape:col-span-6 portrait:order-2 portrait:items-center portrait:text-center">
          <p className="type-overline text-rose">Selamat datang</p>
          <h1 className="type-display mt-5">Photobooth</h1>
          <Ornament className="mt-7" />
          <p className="type-subtitle mt-6 max-w-[22ch] text-rose">Abadikan momenmu dalam beberapa langkah.</p>
          <Button
            size="kiosk"
            className="mt-12 min-w-72"
            onClick={(e) => {
              e.stopPropagation();
              begin();
            }}
          >
            Mulai
          </Button>
          <motion.p
            className="type-body mt-6 text-[16px] text-rose"
            variants={lateHint}
            initial="hidden"
            animate="shown"
          >
            Sentuh layar untuk memulai
          </motion.p>
        </div>
        <div className="relative h-full min-h-[420px] landscape:col-span-6 portrait:order-1 portrait:min-h-[56vh]">
          <StripCollage />
        </div>
      </div>
    </StepShell>
  );
}
