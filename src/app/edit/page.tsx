"use client";

import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { FramePreview } from "@/components/frame-preview";
import { SessionTimer } from "@/components/session-timer";
import { PageTransition, NAV_BACK } from "@/components/page-transition";
import { SiteHeader } from "@/components/step-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { filters, frames, getFilter, getFrame, getPackage } from "@/data";
import { useCountdown } from "@/hooks/use-countdown";
import { useSessionTimer } from "@/hooks/use-session-timer";
import { cn } from "@/lib/utils";
import { useSession } from "@/session";
import { TimeUpDialog } from "../_flow/time-up-dialog";
import { useFlowGuard } from "../_flow/use-flow-guard";

type Tab = "filter" | "frame";

// S-07 Edit (US-05, US-07): hasil di tengah dengan Ulangi per Slot,
// panel kanan bertab Filter / Frame. Hasil Akhir disusun saat Cetak dari pilihan terakhir.
export default function EditPage() {
  const allowed = useFlowGuard("/edit");
  const router = useRouter();
  const { choices, updateChoices, photos, setPhoto, setComposite } =
    useSession();
  const frame = getFrame(choices.frameId);
  const pkg = getPackage(choices.packageId);
  const filter = getFilter(choices.filterId) ?? filters[0];
  const [tab, setTab] = useState<Tab>("filter");

  const timeUp = useCountdown();
  const { start: startTimeUp } = timeUp;
  const [expired, setExpired] = useState(false);

  // Waktu Foto habis di Edit: semua Slot sudah terisi, jadi langsung cetak setelah dialog.
  const onExpire = useCallback(() => {
    setExpired(true);
    startTimeUp(3, () => router.push("/cetak"));
  }, [startTimeUp, router, setExpired]);
  const { remainingSec } = useSessionTimer(
    pkg?.sessionDurationSec ?? 0,
    choices.photoStartedAt,
    onExpire,
  );

  if (!allowed || !frame) return null;

  // Hanya Frame dengan jumlah Slot sama: foto yang sudah diambil tetap pas.
  const sameSlotFrames = frames.filter(
    (f) => f.slots.length === frame.slots.length,
  );
  const samplePhoto = photos.find((p) => p) ?? null;

  function choose(patch: { filterId?: string; frameId?: string }) {
    updateChoices(patch);
    // Hasil Akhir lama tidak lagi cocok; Cetak menyusun ulang.
    setComposite(null);
  }

  function ulangi(slot: number) {
    // Slot dikosongkan; /foto otomatis mengambil Slot kosong pertama lalu kembali ke sini.
    setPhoto(slot, null);
    router.push("/foto", NAV_BACK);
  }

  return (
    <PageTransition>
      <div className="flex min-h-dvh flex-1 bg-background text-foreground portrait:flex-col">
        <div className="flex flex-1 flex-col px-10 pt-5 pb-6">
          <SiteHeader right={<SessionTimer remainingSec={remainingSec} />} />

          <main className="flex flex-1 items-center justify-center py-6">
            <h1 className="sr-only">Edit hasil foto</h1>
            <Card className="h-full max-h-[880px] items-center justify-center px-6 portrait:max-h-[620px]">
              <FramePreview
                frame={frame}
                photos={photos}
                filterCss={filter.css}
                className="h-full max-h-full"
                renderOverlay={(i) => (
                  <button
                    type="button"
                    aria-label={`Ulangi foto ${i + 1}`}
                    disabled={expired}
                    onClick={() => ulangi(i)}
                    className="absolute inset-0 flex items-center justify-center transition-colors hover:bg-foreground/20 disabled:pointer-events-none"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm">
                      <RotateCcw className="size-6" aria-hidden />
                    </span>
                  </button>
                )}
              />
            </Card>
          </main>
        </div>

        <aside className="flex w-[480px] shrink-0 flex-col gap-6 border-l px-8 py-8 portrait:w-full portrait:border-t portrait:border-l-0">
          <Tabs
            value={tab}
            onValueChange={(v) => setTab(v as Tab)}
            className="min-h-0 flex-1"
          >
            <TabsList className="w-full">
              <TabsTrigger value="filter">Filter</TabsTrigger>
              <TabsTrigger value="frame">Frame</TabsTrigger>
            </TabsList>

            <TabsContent value="filter" className="overflow-y-auto">
              <div
                role="radiogroup"
                aria-label="Filter"
                className="grid grid-cols-2 gap-4 p-1"
              >
                {filters.map((f) => (
                  <Option
                    key={f.id}
                    label={f.name}
                    selected={f.id === filter.id}
                    disabled={expired}
                    onSelect={() => choose({ filterId: f.id })}
                  >
                    {samplePhoto && (
                      // eslint-disable-next-line @next/next/no-img-element -- data URL di memori
                      <img
                        src={samplePhoto}
                        alt=""
                        className="size-full object-cover"
                        style={{ filter: f.css }}
                      />
                    )}
                  </Option>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="frame" className="overflow-y-auto">
              <div
                role="radiogroup"
                aria-label="Frame"
                className="grid grid-cols-2 gap-4 p-1"
              >
                {sameSlotFrames.map((f) => (
                  <Option
                    key={f.id}
                    label={f.name}
                    selected={f.id === frame.id}
                    disabled={expired}
                    onSelect={() => choose({ frameId: f.id })}
                  >
                    <FramePreview
                      frame={f}
                      photos={photos}
                      filterCss={filter.css}
                      className="h-full"
                    />
                  </Option>
                ))}
                {sameSlotFrames.length === 1 && (
                  <p className="col-span-2 text-sm text-muted-foreground">
                    Belum ada frame lain dengan {frame.slots.length} foto.
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex flex-col gap-2">
            <Button
              size="lg"
              disabled={expired}
              onClick={() => router.push("/cetak")}
            >
              Cetak Sekarang
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Akan dicetak: {choices.printCount} lembar
            </p>
          </div>
        </aside>

        {expired && (
          <TimeUpDialog
            seconds={timeUp.value}
            body="Semua foto sudah ada. Hasilmu langsung dicetak."
          />
        )}
      </div>
    </PageTransition>
  );
}

/** Kotak pratinjau + nama di panel Edit. */
function Option({
  label,
  selected,
  disabled,
  onSelect,
  children,
}: {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className="flex flex-col items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
    >
      <span
        className={cn(
          "flex aspect-[9/8] w-full items-center justify-center overflow-hidden rounded-lg bg-muted",
          selected
            ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
            : "ring-1 ring-border",
        )}
      >
        {children}
      </span>
      <span
        className={cn(
          "text-sm",
          selected ? "font-medium" : "text-muted-foreground",
        )}
      >
        {label}
      </span>
    </button>
  );
}
