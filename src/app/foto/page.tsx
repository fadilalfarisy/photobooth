"use client";

import { CameraOff, Phone, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FramePreview } from "@/components/frame-preview";
import { LiveVideo } from "@/components/live-video";
import { countdownNumber, fade, shutterFlash } from "@/components/motion";
import { SessionTimer } from "@/components/session-timer";
import { StepShell } from "@/components/step-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getFilter, getFrame, getPackage } from "@/data";
import { useCamera } from "@/hooks/use-camera";
import { useCountdown } from "@/hooks/use-countdown";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { makeSamplePhoto } from "@/lib/sample-photo";
import { emptySlots, nextEmptySlot } from "@/lib/slots";
import { cn } from "@/lib/utils";
import { useSession } from "@/session";
import { useDemo } from "../_demo/demo-store";
import { TimeUpDialog } from "../_flow/time-up-dialog";
import { useFlowGuard } from "../_flow/use-flow-guard";

const COUNTDOWN_SEC = 3;
/** Jeda setelah Slot terakhir terisi, agar foto terakhir sempat terlihat sebelum pindah ke Edit. */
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
  // Waktu Foto baru (pilih Frame, Ambil Ulang Foto, menu demo) = layar foto baru, tanpa sisa fase/countdown lama.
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

  // Masuk /foto dari Pilih Frame (atau menu demo): Waktu Foto mulai sekarang.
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

  // Semua Slot terisi: ke Edit.
  useEffect(() => {
    if (phase !== "shooting" || !complete) return;
    const id = setTimeout(() => router.push("/edit"), AFTER_LAST_SHOT_MS);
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
  const canShoot = !photosLost && !busy && current !== null;

  return (
    <StepShell headerRight={<SessionTimer remainingSec={remainingSec} />}>
      <div className="flex flex-1 items-center justify-center gap-10 portrait:flex-col">
        {/* Kiri: Frame dengan Slot yang terisi satu per satu. */}
        <Card className="h-[min(820px,calc(100dvh-180px))] shrink-0 items-center justify-center px-6 portrait:h-[560px]">
          <FramePreview
            frame={frame}
            photos={photos}
            filterCss={filterCss}
            className="h-full max-h-full"
            renderEmpty={(i) => (
              <span
                className={cn(
                  "flex size-full items-center justify-center text-2xl",
                  i === current ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground",
                )}
              >
                {i + 1}
              </span>
            )}
          />
        </Card>

        {/* Kanan: live view besar dengan tombol shutter bulat di bawah tengah. */}
        <div className="flex min-w-0 flex-col">
          <div className="relative aspect-[4/3] h-[min(660px,calc(100dvh-280px),(100vw-760px)*0.75)] overflow-hidden rounded-xl bg-muted portrait:h-auto portrait:w-full">
            {camera.status === "error" ? (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <CameraOff className="size-16" aria-hidden />
              </div>
            ) : (
              <LiveVideo videoRef={camera.videoRef} stream={camera.stream} filterCss={filterCss} />
            )}
            <CountdownOverlay value={shutter.value} />
            <ShutterFlash flashKey={flashKey} />

            {(photosLost || cameraError) && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 p-8 backdrop-blur-sm">
                {photosLost ? (
                  <Alert role="status" className="max-w-[560px]">
                    <RotateCcw />
                    <AlertTitle>Foto perlu diambil ulang</AlertTitle>
                    <AlertDescription>
                      <p>
                        Halaman dimuat ulang sehingga foto sebelumnya terhapus. Pilihan paket dan frame tetap
                        tersimpan, dan sisa waktu foto tetap berjalan.
                      </p>
                      <Button size="lg" className="mt-3" onClick={() => resetPhotos(slotCount)}>
                        Ambil Ulang Foto
                      </Button>
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert variant="destructive" className="max-w-[560px]">
                    <CameraOff />
                    <AlertTitle>Kamera tidak terdeteksi</AlertTitle>
                    <AlertDescription>
                      <p>Pastikan izin kamera diizinkan dan kamera terhubung.</p>
                      <p>{camera.error}</p>
                      {operatorAsked && (
                        <p role="status">Petugas booth sudah diberi tahu. Tunggu sebentar di sini.</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button size="lg" onClick={camera.retry}>
                          Coba Lagi
                        </Button>
                        <Button variant="outline" size="lg" onClick={() => setOperatorAsked(true)}>
                          <Phone data-icon="inline-start" aria-hidden />
                          Hubungi operator
                        </Button>
                        <Button variant="ghost" size="lg" onClick={fillWithSamples}>
                          Pakai foto contoh
                        </Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            {/* E-01: tombol tetap terlihat tetapi nonaktif sampai kamera siap. */}
            <AnimatePresence>
              {canShoot && !cameraError && (
                <motion.div
                  className="absolute inset-x-0 bottom-8 flex justify-center"
                  variants={fade}
                  initial="hidden"
                  animate="shown"
                  exit="gone"
                >
                  <button
                    type="button"
                    aria-label={camera.status === "loading" ? "Menyiapkan kamera" : "Ambil Foto"}
                    disabled={camera.status !== "ready"}
                    onClick={takePhoto}
                    className="group flex size-24 items-center justify-center rounded-full border-4 border-background/80 bg-transparent transition-transform duration-150 active:scale-95 disabled:opacity-50"
                  >
                    <span className="size-[72px] rounded-full bg-background shadow-md" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="mt-4 text-center text-muted-foreground" aria-live="polite">
            {current === null
              ? "Semua foto selesai. Menyiapkan hasilmu…"
              : camera.status === "loading"
                ? "Menyiapkan kamera…"
                : `Foto ${current + 1} dari ${slotCount}. Lihat ke kamera, lalu tekan tombol bulat.`}
          </p>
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

/** #5 Angka 3-2-1 membesar lalu memudar di atas live view. */
function CountdownOverlay({ value }: { value: number | null }) {
  return (
    <AnimatePresence>
      {value !== null && (
        <motion.div
          key="countdown"
          aria-live="assertive"
          className="absolute inset-0 flex flex-col items-center justify-center bg-foreground/40 text-background"
          variants={fade}
          initial="hidden"
          animate="shown"
          exit="gone"
        >
          <div className="relative h-[320px] w-full">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={value}
                className="type-countdown absolute inset-0 text-center"
                variants={countdownNumber}
                initial="hidden"
                animate="shown"
                exit="gone"
              >
                {value}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-4 text-2xl font-medium">Senyum!</p>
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
      className="pointer-events-none absolute inset-0 bg-background"
      variants={shutterFlash(!!reduce)}
      initial="hidden"
      animate="shown"
    />
  );
}
