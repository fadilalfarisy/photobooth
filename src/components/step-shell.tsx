import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  PageTransition,
  type NavTransition,
} from "@/components/page-transition";
import { Button } from "@/components/ui/button";

/** Aksi footer: link (`href`) atau tombol (`onClick`). */
export type NavAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
};

type StepShellProps = {
  back?: NavAction;
  next?: NavAction;
  /** Kanan atas, mis. timer Waktu Foto. */
  headerRight?: React.ReactNode;
  /** Sembunyikan header (Selesai). */
  bare?: boolean;
  className?: string;
  children?: React.ReactNode;
};

/** Logo booth di kiri atas setiap layar. */
export function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- logo statis kecil, tanpa optimasi
    <img
      src="/logo.png"
      alt="You & Me Photobooth"
      className={cn("h-20 w-auto", className)}
      draggable={false}
    />
  );
}

/** Header bersama; diberi nama view transition agar diam saat konten halaman bergeser. */
export function SiteHeader({
  right,
  className,
}: {
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "flex min-h-24 items-center justify-between gap-8",
        className,
      )}
    >
      <Logo />
      <div className="flex min-w-32 justify-end">{right}</div>
    </header>
  );
}

/** Struktur layar bersama: logo di kiri atas, konten, footer opsional. */
export function StepShell({
  back,
  next,
  headerRight,
  bare,
  className,
  children,
}: StepShellProps) {
  return (
    <PageTransition>
      <div className="flex min-h-dvh flex-1 flex-col bg-background text-foreground">
        {!bare && <SiteHeader right={headerRight} className="px-10 pt-5" />}
        <div className="mx-auto flex w-full max-w-[1640px] flex-1 flex-col px-10 pb-6 landscape:px-16">
          <main
            className={cn(
              "flex flex-1 flex-col",
              !bare && "pt-4 pb-6",
              className,
            )}
          >
            {children}
          </main>

          {(back || next) && (
            <footer className="flex items-center justify-between gap-4 portrait:flex-col-reverse portrait:items-stretch">
              {back ? (
                <NavButton
                  action={back}
                  variant="outline"
                  transition="nav-back"
                />
              ) : (
                <span />
              )}
              {next && (
                <NavButton
                  action={next}
                  variant="default"
                  transition="nav-forward"
                />
              )}
            </footer>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

function NavButton({
  action,
  variant,
  transition,
}: {
  action: NavAction;
  variant: "default" | "outline";
  transition: NavTransition;
}) {
  if (action.href && !action.disabled) {
    return (
      <Button
        variant={variant}
        size="lg"
        className="portrait:w-full"
        nativeButton={false}
        render={<Link href={action.href} transitionTypes={[transition]} />}
      >
        {action.label}
      </Button>
    );
  }
  return (
    <Button
      variant={variant}
      size="lg"
      className="portrait:w-full"
      onClick={action.onClick}
      disabled={action.disabled}
    >
      {action.label}
    </Button>
  );
}
