import { cn } from "@/lib/utils";

/** Panel status di tengah (bayar, cetak): ikon garis besar, judul Lora, satu baris isi. */
export function StatusPanel({
  icon,
  title,
  body,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  body?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" className={cn("flex flex-col items-center text-center", className)}>
      <div className="mb-6 text-burgundy [&_svg]:size-16">{icon}</div>
      <h2 className="type-h2">{title}</h2>
      {body && <p className="type-body mt-2 text-muted-foreground">{body}</p>}
      {children}
    </div>
  );
}
