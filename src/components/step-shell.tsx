import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StepCaption, StepIndicator, type StepName } from "@/components/step-indicator";

export { STEPS, type StepName } from "@/components/step-indicator";

/** Aksi footer: link (`href`) atau tombol (`onClick`). */
export type NavAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
};

type StepShellProps = {
  /** Langkah aktif untuk step indicator. Kosongkan di START dan Selesai. */
  step?: StepName;
  /** Layar wine (START, Foto, Selesai). */
  dark?: boolean;
  back?: NavAction;
  next?: NavAction;
  /** Kanan atas, mis. timer Waktu Foto. */
  headerRight?: React.ReactNode;
  /** Sembunyikan header (START, Selesai). */
  bare?: boolean;
  className?: string;
  children?: React.ReactNode;
};

/** Struktur layar bersama dari docs/design.md §5: header, konten, footer. */
export function StepShell({
  step,
  dark,
  back,
  next,
  headerRight,
  bare,
  className,
  children,
}: StepShellProps) {
  return (
    <div
      data-screen={dark ? "dark" : "light"}
      className={cn(dark && "dark", "grain flex min-h-dvh flex-1 flex-col bg-background text-foreground")}
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-10 py-6 landscape:px-12">
        {!bare && (
          <header className="flex min-h-14 items-center justify-between gap-8">
            <span className="font-heading text-2xl font-semibold tracking-[0.01em]">Photobooth</span>
            {step && (
              <>
                <StepIndicator current={step} />
                <StepCaption current={step} />
              </>
            )}
            <div className="flex min-w-32 justify-end">{headerRight}</div>
          </header>
        )}

        <main className={cn("flex flex-1 flex-col", !bare && "pt-6 pb-6", className)}>{children}</main>

        {(back || next) && (
          <footer className="flex items-center justify-between gap-4 portrait:flex-col-reverse portrait:items-stretch">
            {back ? <NavButton action={back} variant="quiet" /> : <span />}
            {next && <NavButton action={next} variant="default" className="px-12" />}
          </footer>
        )}
      </div>
    </div>
  );
}

function NavButton({
  action,
  variant,
  className,
}: {
  action: NavAction;
  variant: "default" | "quiet";
  className?: string;
}) {
  const classes = cn("portrait:w-full", className);
  if (action.href && !action.disabled) {
    return (
      <Button
        variant={variant}
        size="kiosk"
        className={classes}
        nativeButton={false}
        render={<Link href={action.href} />}
      >
        {action.label}
      </Button>
    );
  }
  return (
    <Button
      variant={variant}
      size="kiosk"
      className={classes}
      onClick={action.onClick}
      disabled={action.disabled}
    >
      {action.label}
    </Button>
  );
}

/** Judul layar (Heading 1) + satu baris instruksi. */
export function ScreenTitle({
  title,
  instruction,
  className,
}: {
  title: string;
  instruction?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <h1 className="type-h1">{title}</h1>
      {instruction && <p className="type-body mt-3 max-w-[38ch] text-muted-foreground">{instruction}</p>}
    </div>
  );
}
