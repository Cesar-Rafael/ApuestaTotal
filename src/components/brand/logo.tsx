import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
  onDark = false,
}: {
  className?: string;
  href?: string;
  onDark?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="BetDay Lite — inicio"
      className={cn(
        "group inline-flex items-baseline gap-0.5 text-2xl font-extrabold tracking-tight",
        className,
      )}
    >
      <span className={onDark ? "text-white" : "text-foreground"}>apuesta</span>
      <span className="text-primary">total</span>
      <span
        className={cn(
          "ml-1.5 translate-y-[-1px] rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest",
          onDark
            ? "bg-white/10 text-white/80"
            : "bg-secondary text-muted-foreground",
        )}
      >
        BetDay
      </span>
    </Link>
  );
}
