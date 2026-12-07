"use client";

import { CameraOff, Phone, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AlertPanel } from "@/components/alert-panel";
import { LiveVideo } from "@/components/live-video";
import { countdownNumber, fade, shutterFlash } from "@/components/motion";
import { SessionTimer } from "@/components/session-timer";
import { SlotStrip } from "@/components/slot-strip";
import { StepShell } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { getFilter, getFrame, getPackage } from "@/data";
import { useCamera } from "@/hooks/use-camera";
import { useCountdown } from "@/hooks/use-countdown";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { makeSamplePhoto } from "@/lib/sample-photo";
import { emptySlots, nextEmptySlot } from "@/lib/slots";
import { useSession } from "@/session";
import { useDemo } from "../_demo/demo-store";
import { TimeUpDialog } from "../_flow/time-up-dialog";
import { useFlowGuard } from "../_flow/use-flow-guard";

const COUNTDOWN_SEC = 3;
/** Jeda setelah Slot terakhir terisi, agar thumbnail sempat "jatuh" sebelum pindah ke Preview. */
const AFTER_LAST_SHOT_MS = 900;

/**
 * shooting: customer menekan Ambil Foto per Slot.
 * time-up: E-02, dialog hitung mundur.
 * auto-fill: Slot kosong difoto otomatis, lalu langsung ke Cetak.
 */
type Phase = "shooting" | "time-up" | "auto-fill";

// S-06 Ambil Foto (US-06), dengan E-01, E-02, E-03
export default function FotoPage() {
  const { choices } = useSession();
  // Waktu Foto baru (mulai, Ambil Ulang Foto, menu demo) = layar foto baru, tanpa sisa fase/countdown lama.
  return <FotoScreen key={choices.photoStartedAt ?? "belum-mulai"} />;
}

function FotoScreen() {
  const allowed = useFlowGuard("/foto");
  const router = useRouter();
  const { cameraFail } = useDemo();
  const { choices, updateChoices, photos, setPhoto, resetPhotos } = useSession();
  const frame = getFrame(choices.frameId);
  const pkg = getPackage(choices.packageId);
  const filterCss = getFilter(choices.filterId)?.css ?? "none";
  const slotCount = frame?.slots.length ?? 0;

  const camera = useCamera({ forceError: cameraFail });
  const { status: cameraStatus, capture } = camera;
  const shutter = useCountdown();
  const { isRunning: shutterRunning, start: startShutter, cancel: cancelShutter } = shutter;
  const timeUp = useCountdown();
  const { start: startTimeUp } = timeUp;
  const [phase, setPhase] = useState<Phase>("shooting");
  const [flashKey, setFlashKey] = useState(0);
  const [operatorAsked, setOperatorAsked] = useState(false);

  // E-03: Waktu Foto sudah berjalan, tetapi foto di memori hilang karena refresh.
  const photosLost = allowed && choices.photoStartedAt !== null && photos.length === 0;
  const current = nextEmptySlot(photos, slotCount);
  const complete = slotCount > 0 && current === null;

  // Masuk /foto tanpa Waktu Foto berjalan (mis. lewat menu demo): mulai sekarang.
  useEffect(() => {
    if (allowed && slotCount > 0 && choices.photoStartedAt === null) {
      resetPhotos(slotCount);
      updateChoices({ photoStartedAt: Date.now() });
    }
  }, [allowed, slotCount, choices.photoStartedAt, resetPhotos, updateChoices]);

  const onExpire = useCallback(() => {
    cancelShutter();
    setPhase("time-up");
    startTimeUp(COUNTDOWN_SEC, () => setPhase("auto-fill"));
  }, [cancelShutter, startTimeUp, setPhase]);

  // Waktu Foto tetap berjalan selama E-03: refresh tidak boleh menambah waktu.
  const { remainingSec } = useSessionTimer(pkg?.sessionDurationSec ?? 0, choices.photoStartedAt, onExpire);

  const shoot = useCallback(
    (slot: number) => {
      const shot = cameraStatus === "ready" ? capture() : null;
      setPhoto(slot, shot ?? makeSamplePhoto(slot));
      setFlashKey((k) => k + 1);
    },
    [cameraStatus, capture, setPhoto, setFlashKey],
  );

  function takePhoto() {
    if (current === null || shutterRunning) return;
    const slot = current;
    startShutter(COUNTDOWN_SEC, () => shoot(slot));
  }

  function fillWithSamples() {
    emptySlots(photos, slotCount).forEach((i) => setPhoto(i, makeSamplePhoto(i)));
  }

  // Semua Slot terisi: ke Preview.
  useEffect(() => {
    if (phase !== "shooting" || !complete) return;
    const id = setTimeout(() => router.push("/preview"), AFTER_LAST_SHOT_MS);
    return () => clearTimeout(id);
  }, [phase, complete, router]);

  // Waktu Foto habis: Slot kosong difoto satu per satu, lalu langsung cetak.
  useEffect(() => {
    if (phase !== "auto-fill" || shutterRunning) return;
    if (current === null) {
      router.push("/cetak");
      return;
    }
    const slot = current;
    startShutter(COUNTDOWN_SEC, () => shoot(slot));
  }, [phase, current, shutterRunning, startShutter, shoot, router]);

  if (!allowed || !frame) return null;

  const cameraError = camera.status === "error" && phase === "shooting";
  const busy = shutterRunning || phase !== "shooting";

  return (
    <StepShell dark step="Foto" headerRight={<SessionTimer remainingSec={remainingSec} />}>
      <div className="grid flex-1 items-center gap-12 landscape:grid-cols-12">
        <div className="landscape:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-rose/50 bg-espresso">
            {camera.status === "error" ? (
              <div className="flex size-full items-center justify-center bg-wine text-cream">
                <CameraOff className="size-16" strokeWidth={1.5} aria-hidden />
              </div>
            ) : (
              <LiveVideo videoRef={camera.videoRef} stream={camera.stream} filterCss={filterCss} />
            )}
            <CountdownOverlay value={shutter.value} />
            <ShutterFlash flashKey={flashKey} />
          </div>
        </div>

        <div className="flex flex-col landscape:col-span-5">
          {photosLost ? (
            <AlertPanel
              tone="info"
              icon={<RotateCcw strokeWidth={1.5} />}
              title="Foto perlu diambil ulang"
              actions={
                <Button size="kiosk" onClick={() => resetPhotos(slotCount)}>
                  Ambil Ulang Foto
                </Button>
              }
            >
              Halaman dimuat ulang sehingga foto sebelumnya terhapus. Pilihan paket, frame, dan filter tetap
              tersimpan, dan sisa waktu foto tetap berjalan.
            </AlertPanel>
          ) : cameraError ? (
            <AlertPanel
              icon={<CameraOff strokeWidth={1.5} />}
              title="Kamera tidak terdeteksi"
              actions={
                <>
                  <Button size="kiosk" onClick={camera.retry}>
                    Coba Lagi
                  </Button>
                  <div className="flex w-full flex-wrap gap-x-8 gap-y-3">
                    <Button variant="text" size="inline" onClick={() => setOperatorAsked(true)}>
                      <Phone strokeWidth={1.5} aria-hidden />
                      Hubungi operator
                    </Button>
                    <Button variant="text" size="inline" onClick={fillWithSamples}>
                      Pakai foto contoh
                    </Button>
                  </div>
                </>
              }
            >
              <p>Pastikan izin kamera diizinkan dan kamera terhubung.</p>
              <p className="mt-1 text-[16px]">{camera.error}</p>
              {operatorAsked && (
                <p role="status" className="mt-3 text-espresso">
                  Petugas booth sudah diberi tahu. Tunggu sebentar di sini.
                </p>
              )}
            </AlertPanel>
          ) : (
            <>
              <p className="type-overline text-rose" aria-live="polite">
                {current === null ? "Semua foto selesai" : `Foto ${current + 1} dari ${slotCount}`}
              </p>
              <h1 className="type-h1 mt-3">
                {current === null ? "Menyiapkan hasilmu…" : "Lihat ke kamera dan bersiap."}
              </h1>
            </>
          )}

          <SlotStrip
            className="mt-10"
            photos={photos}
            slotCount={slotCount}
            current={current}
            filterCss={filterCss}
          />

          {/* E-01: tombol tetap terlihat tetapi nonaktif sampai kamera siap. */}
          {!photosLost && (
            <div className="mt-10 h-[72px]">
              <AnimatePresence>
                {!busy && current !== null && (
                  <motion.div
                    variants={fade}
                    initial="hidden"
                    animate="shown"
                    exit="gone"
                  >
                    <Button
                      size="kiosk"
                      className="w-full"
                      disabled={camera.status !== "ready"}
                      onClick={takePhoto}
                    >
                      {camera.status === "loading" ? "Menyiapkan kamera…" : "Ambil Foto"}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {phase === "time-up" && (
        <TimeUpDialog
          seconds={timeUp.value}
          body="Foto yang kosong akan diambil otomatis, lalu hasilmu langsung dicetak."
        />
      )}
    </StepShell>
  );
}

/** #5 Angka 3-2-1 membesar lalu memudar di atas live view, dengan vignette wine. */
function CountdownOverlay({ value }: { value: number | null }) {
  return (
    <AnimatePresence>
      {value !== null && (
        <motion.div
          key="countdown"
          aria-live="assertive"
          className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(48,5,14,0.75)_100%)]"
          variants={fade}
          initial="hidden"
          animate="shown"
          exit="gone"
        >
          <div className="relative h-[240px] w-full">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={value}
                className="absolute inset-0 text-center font-heading text-[240px] leading-none font-medium text-cream [text-shadow:0_4px_40px_rgba(48,5,14,0.6)]"
                variants={countdownNumber}
                initial="hidden"
                animate="shown"
                exit="gone"
              >
                {value}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="type-subtitle mt-4 text-cream">Senyum!</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** #5 Kilatan putih shutter. Dengan reduced motion kilatannya lebih redup. */
function ShutterFlash({ flashKey }: { flashKey: number }) {
  const reduce = useReducedMotion();
  if (flashKey === 0) return null;
  return (
    <motion.div
      key={flashKey}
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-cream"
      variants={shutterFlash(!!reduce)}
      initial="hidden"
      animate="shown"
    />
  );
}
