import { cn } from "@/lib/utils";

/** Kartu cream dengan garis kiri 4px warna error (design.md §6). Selalu cream, juga di layar wine. */
export function AlertPanel({
  icon,
  title,
  children,
  actions,
  tone = "error",
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  /** `info` untuk pesan yang bukan kesalahan (E-03). */
  tone?: "error" | "info";
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "light rounded-lg border-l-4 bg-cream p-8 text-espresso shadow-soft",
        tone === "error" ? "border-l-destructive" : "border-l-burgundy",
        className,
      )}
    >
      <div className="flex gap-5">
        {icon && (
          <div
            className={cn(
              "shrink-0 pt-1 [&_svg]:size-8",
              tone === "error" ? "text-destructive" : "text-burgundy",
            )}
          >
            {icon}
          </div>
        )}
        <div className="flex-1">
          <h2 className="type-h2">{title}</h2>
          {children && <div className="type-body mt-2 text-mocha">{children}</div>}
          {actions && <div className="mt-6 flex flex-wrap items-center gap-6">{actions}</div>}
        </div>
      </div>
    </div>
  );
}
