"use client";

import { AnimatePresence, motion } from "motion/react";
import { Receipt } from "lucide-react";

import { PICK_SLOT } from "@/lib/format";
import { useBetSlip } from "@/components/bet/bet-slip-context";
import { BetSlipContent } from "@/components/bet/bet-slip-content";

export function BetSlip() {
  const { selections, open, setOpen, latest } = useBetSlip();
  const count = selections.length;

  return (
    <>
      {/* Desktop: fixed dock pinned to the right, full viewport height below the
          header. It never scrolls — only the page content on the left does. */}
      <div className="hidden xl:block">
        <AnimatePresence initial={false}>
          {count > 0 && (
            <motion.aside
              key="dock"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 36 }}
              className="fixed right-0 top-16 bottom-0 z-30 w-96 overflow-hidden border-l border-border bg-card"
              aria-label="Cupón de apuesta"
            >
              <BetSlipContent />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile / tablet: floating button with the latest pick. */}
      <AnimatePresence>
        {count > 0 && !open && (
          <motion.button
            key="fab"
            type="button"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-primary py-2.5 pl-3 pr-4 text-primary-foreground shadow-xl xl:hidden"
            aria-label={`Ver cupón (${count})`}
          >
            <span className="relative flex size-9 items-center justify-center rounded-full bg-primary-foreground/15">
              <Receipt className="size-5" />
              <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-ink-foreground">
                {count}
              </span>
            </span>
            {latest && (
              <span className="flex flex-col items-start leading-tight">
                <span className="text-[10px] font-medium uppercase tracking-wider opacity-80">
                  Cupón
                </span>
                <span className="max-w-32 truncate text-xs font-bold">
                  {PICK_SLOT[latest.pick]} ·{" "}
                  {latest.match.homeTeam.shortName} v{" "}
                  {latest.match.awayTeam.shortName}
                </span>
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile / tablet sheet */}
      <AnimatePresence>
        {count > 0 && open && (
          <div className="xl:hidden">
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm"
            />
            <motion.aside
              key="sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-2xl border-t border-border bg-card shadow-2xl"
              aria-label="Cupón de apuesta"
            >
              <BetSlipContent onClose={() => setOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
