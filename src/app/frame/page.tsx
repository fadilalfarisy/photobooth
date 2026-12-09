"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FramePreview } from "@/components/frame-preview";
import { StepShell } from "@/components/step-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card";
import { framesForPackage, getPackage, photoCount, type Frame } from "@/data";
import { cn } from "@/lib/utils";
import { useSession } from "@/session";
import { useFlowGuard } from "../_flow/use-flow-guard";

/** Jumlah kartu per halaman carousel. */
const PER_PAGE = 4;
/** Geser horizontal minimal agar dianggap swipe, dalam piksel. */
const SWIPE_PX = 60;

// S-04 Pilih Frame (US-04): carousel 4 kartu, panah kiri/kanan, titik halaman.
export default function FramePage() {
  const allowed = useFlowGuard("/frame");
  const router = useRouter();
  const { choices, updateChoices } = useSession();
  // Hanya frame yang cocok dengan format cetak Paket (mis. Paket strip 1x4 hanya frame strip).
  const frames = framesForPackage(getPackage(choices.packageId));
  const pageCount = Math.ceil(frames.length / PER_PAGE);
  const [page, setPage] = useState(() => {
    const i = frames.findIndex((f) => f.id === choices.frameId);
    return i < 0 ? 0 : Math.floor(i / PER_PAGE);
  });
  const [direction, setDirection] = useState(1);
  const swipeStart = useRef<number | null>(null);
  /** Swipe yang berakhir di atas kartu tidak boleh dihitung sebagai ketukan memilih frame. */
  const swiped = useRef(false);

  if (!allowed) return null;

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(pageCount - 1, next));
    if (clamped === page) return;
    setDirection(clamped > page ? 1 : -1);
    setPage(clamped);
  }

  function choose(frame: Frame) {
    // Waktu Foto belum mulai: /foto memulainya saat dibuka (ARCHITECTURE §5).
    updateChoices({ frameId: frame.id, filterId: "normal", photoStartedAt: null });
    router.push("/foto");
  }

  const visible = frames.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  // Paket yang format cetaknya belum punya frame sama sekali.
  if (frames.length === 0) {
    return (
      <StepShell>
        <div className="flex flex-1 flex-col">
          <h1 className="type-title">Pilih Frame</h1>
          <p className="mt-8 flex flex-1 items-center justify-center text-xl text-muted-foreground">
            Belum ada frame untuk paket ini.
          </p>
        </div>
      </StepShell>
    );
  }

  return (
    <StepShell>
      <div className="flex flex-1 flex-col">
        <h1 className="type-title">Pilih Frame</h1>

        <div className="mt-8 flex flex-1 items-center gap-6">
          <Arrow side="left" disabled={page === 0} onClick={() => goTo(page - 1)} />

          <div
            className="relative flex-1 touch-pan-y overflow-hidden"
            onPointerDown={(e) => {
              swipeStart.current = e.clientX;
              swiped.current = false;
            }}
            onPointerUp={(e) => {
              if (swipeStart.current === null) return;
              const dx = e.clientX - swipeStart.current;
              swipeStart.current = null;
              if (Math.abs(dx) > SWIPE_PX) {
                swiped.current = true;
                goTo(page + (dx < 0 ? 1 : -1));
              }
            }}
            onClickCapture={(e) => {
              if (!swiped.current) return;
              swiped.current = false;
              e.stopPropagation();
            }}
          >
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.div
                key={page}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ x: `${d * 100}%`, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d: number) => ({ x: `${d * -100}%`, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                role="radiogroup"
                aria-label={`Frame, halaman ${page + 1} dari ${pageCount}`}
                className="grid gap-8 landscape:grid-cols-4 portrait:grid-cols-2"
              >
                {visible.map((frame) => {
                  const selected = frame.id === choices.frameId;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${frame.name}, ${photoCount(frame)} foto`}
                      onClick={() => choose(frame)}
                      className="rounded-xl text-left transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]"
                    >
                      <Card className="aspect-[4/7] bg-primary text-primary-foreground">
                        <CardContent className="flex min-h-0 flex-1 items-center justify-center">
                          <FramePreview
                            frame={frame}
                            className="h-full max-h-full border border-primary-foreground/15"
                          />
                        </CardContent>
                        <CardFooter className="justify-between gap-2 border-primary-foreground/15 bg-transparent">
                          <div>
                            <CardTitle>{frame.name}</CardTitle>
                            <CardDescription className="text-primary-foreground/70">
                              {photoCount(frame)} foto
                            </CardDescription>
                          </div>
                          {selected && <Badge variant="secondary">Dipilih</Badge>}
                        </CardFooter>
                      </Card>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <Arrow side="right" disabled={page === pageCount - 1} onClick={() => goTo(page + 1)} />
        </div>

        {pageCount > 1 && (
          <div className="mt-8 flex justify-center gap-2" role="tablist" aria-label="Halaman frame">
            {Array.from({ length: pageCount }, (_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === page}
                aria-label={`Halaman ${i + 1}`}
                onClick={() => goTo(i)}
                className="flex size-11 items-center justify-center"
              >
                <span
                  className={cn(
                    "size-3 rounded-full transition-colors",
                    i === page ? "bg-primary" : "bg-muted",
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </StepShell>
  );
}

/** Tombol panah di sisi carousel. */
function Arrow({ side, disabled, onClick }: { side: "left" | "right"; disabled: boolean; onClick: () => void }) {
  return (
    // Target sentuh kiosk: 80px, terisi gelap agar terbaca dari jarak lengan.
    // Saat tidak bisa ditekan, hampir hilang supaya jelas arah mana yang masih ada frame-nya.
    <Button
      variant="default"
      aria-label={side === "left" ? "Frame sebelumnya" : "Frame berikutnya"}
      disabled={disabled}
      onClick={onClick}
      className="size-20 rounded-full shadow-md active:scale-95 disabled:opacity-15 disabled:shadow-none [&_svg:not([class*='size-'])]:size-10"
    >
      {side === "left" ? <ChevronLeft strokeWidth={2.5} /> : <ChevronRight strokeWidth={2.5} />}
    </Button>
  );
}
