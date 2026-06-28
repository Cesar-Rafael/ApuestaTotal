"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import type { Match, Pick } from "@/types";

export interface BetSelection {
  match: Match;
  pick: Pick;
}

export type BetMode = "SINGLE" | "COMBINED";

function oddOf(match: Match, pick: Pick): number {
  const { home, draw, away } = match.market.odds;
  if (pick === "HOME") return home;
  if (pick === "AWAY") return away;
  return draw;
}

interface BetSlipContextValue {
  selections: BetSelection[];
  mode: BetMode;
  setMode: (mode: BetMode) => void;
  /** Sheet visibility on mobile/tablet (desktop dock ignores this). */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Toggle a pick. Picking another outcome of the same match replaces it. */
  select: (match: Match, pick: Pick) => void;
  remove: (matchId: string) => void;
  clear: () => void;
  isSelected: (matchId: string, pick: Pick) => boolean;
  /** Latest selection added — used by the mobile floating button. */
  latest: BetSelection | null;
  /** Product of every selected odd (combined / parlay odd). */
  combinedOdd: number;
}

const BetSlipContext = createContext<BetSlipContextValue | null>(null);

export function BetSlipProvider({ children }: { children: React.ReactNode }) {
  const [selections, setSelections] = useState<BetSelection[]>([]);
  const [mode, setMode] = useState<BetMode>("SINGLE");
  const [open, setOpen] = useState(false);
  const [latest, setLatest] = useState<BetSelection | null>(null);

  const select = useCallback((match: Match, pick: Pick) => {
    setSelections((prev) => {
      const existing = prev.find((s) => s.match.id === match.id);
      // Same match + same pick → remove (toggle off).
      if (existing && existing.pick === pick) {
        return prev.filter((s) => s.match.id !== match.id);
      }
      // Same match, different pick → replace outcome.
      if (existing) {
        return prev.map((s) =>
          s.match.id === match.id ? { match, pick } : s,
        );
      }
      // New match.
      return [...prev, { match, pick }];
    });
    setLatest({ match, pick });
  }, []);

  const remove = useCallback((matchId: string) => {
    setSelections((prev) => prev.filter((s) => s.match.id !== matchId));
  }, []);

  const clear = useCallback(() => {
    setSelections([]);
    setOpen(false);
  }, []);

  const isSelected = useCallback(
    (matchId: string, pick: Pick) =>
      selections.some((s) => s.match.id === matchId && s.pick === pick),
    [selections],
  );

  const combinedOdd = useMemo(
    () => selections.reduce((acc, s) => acc * oddOf(s.match, s.pick), 1),
    [selections],
  );

  const value = useMemo(
    () => ({
      selections,
      mode,
      setMode,
      open,
      setOpen,
      select,
      remove,
      clear,
      isSelected,
      latest,
      combinedOdd,
    }),
    [
      selections,
      mode,
      open,
      select,
      remove,
      clear,
      isSelected,
      latest,
      combinedOdd,
    ],
  );

  return (
    <BetSlipContext.Provider value={value}>{children}</BetSlipContext.Provider>
  );
}

export function useBetSlip(): BetSlipContextValue {
  const ctx = useContext(BetSlipContext);
  if (!ctx) {
    throw new Error("useBetSlip must be used within a BetSlipProvider");
  }
  return ctx;
}

export { oddOf };
