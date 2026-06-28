"use client";

import { cn } from "@/lib/utils";
import { useBetSlip } from "@/components/bet/bet-slip-context";
import { BetSlip } from "@/components/bet/bet-slip";

/**
 * Wraps the scrollable page content and reserves room on the right (xl+) for the
 * fixed bet-slip dock so it never overlaps the content. Below xl the dock is a
 * floating button + sheet, so no space is reserved.
 */
export function BetSlipShell({ children }: { children: React.ReactNode }) {
  const { selections } = useBetSlip();
  const open = selections.length > 0;

  return (
    <div
      className={cn(
        "transition-[padding] duration-300 ease-out",
        open && "xl:pr-96",
      )}
    >
      {children}
      <BetSlip />
    </div>
  );
}
