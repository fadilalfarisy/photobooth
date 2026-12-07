import { cn } from "@/lib/utils";

/** Garis rambut dengan belah ketupat kecil di tengah (design.md §4). Maksimal satu per layar. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center gap-3 text-primary dark:text-rose", className)}>
      <span className="h-px w-16 bg-current opacity-70" />
      <span className="size-2 rotate-45 bg-current" />
      <span className="h-px w-16 bg-current opacity-70" />
    </div>
  );
}
