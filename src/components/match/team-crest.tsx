import { cn } from "@/lib/utils";

/**
 * Brand-consistent team badge — a dark "crest" with the team's short code.
 * Avoids external logo assets while keeping the white/black/red palette.
 */
export function TeamCrest({
  short,
  className,
}: {
  short: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg bg-ink text-[11px] font-bold tracking-tight text-ink-foreground ring-1 ring-black/5",
        className,
      )}
    >
      {short.slice(0, 3)}
    </span>
  );
}
