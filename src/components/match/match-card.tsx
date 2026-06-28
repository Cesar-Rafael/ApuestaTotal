"use client";

import { motion } from "motion/react";
import { Clock, Trophy } from "lucide-react";

import type { Match, Pick } from "@/types";
import { cn } from "@/lib/utils";
import { formatTime, PICK_SLOT } from "@/lib/format";
import { TeamCrest } from "@/components/match/team-crest";
import { useBetSlip } from "@/components/bet/bet-slip-context";

type OddEntry = { pick: Pick; odd: number; label: string };

export function MatchCard({ match }: { match: Match }) {
  const { select, isSelected } = useBetSlip();

  const { home, draw, away } = match.market.odds;
  const odds: OddEntry[] = [
    { pick: "HOME", odd: home, label: match.homeTeam.name },
    { pick: "DRAW", odd: draw, label: "Empate" },
    { pick: "AWAY", odd: away, label: match.awayTeam.name },
  ];
  const favourite = Math.min(home, draw, away);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <span className="inline-block size-1.5 rounded-full bg-primary" />
          {match.league.name}
          <span className="text-border">·</span>
          <span className="text-muted-foreground/70">{match.league.country}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold tabular-nums text-secondary-foreground">
          <Clock className="size-3" />
          {formatTime(match.startTime)}
        </span>
      </div>

      {/* Teams */}
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <TeamCrest short={match.homeTeam.shortName} />
          <span className="truncate text-sm font-semibold">
            {match.homeTeam.name}
          </span>
        </div>
        <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          vs
        </span>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
          <span className="truncate text-right text-sm font-semibold">
            {match.awayTeam.name}
          </span>
          <TeamCrest short={match.awayTeam.shortName} />
        </div>
      </div>

      {/* 1X2 selector */}
      <div className="grid grid-cols-3 gap-2 px-4 pb-4">
        {odds.map(({ pick, odd }) => {
          const active = isSelected(match.id, pick);
          const isFav = odd === favourite;
          return (
            <button
              key={pick}
              type="button"
              onClick={() => select(match, pick)}
              aria-pressed={active}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-lg border px-2 py-2.5 transition-all active:scale-[0.97]",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-background hover:border-primary/40 hover:bg-accent",
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-bold uppercase tracking-wider",
                  active ? "text-primary-foreground/80" : "text-muted-foreground",
                )}
              >
                {PICK_SLOT[pick]}
              </span>
              <span className="text-base font-bold tabular-nums">
                {odd.toFixed(2)}
              </span>
              {isFav && !active && (
                <Trophy className="absolute right-1.5 top-1.5 size-3 text-primary/70" />
              )}
            </button>
          );
        })}
      </div>
    </motion.article>
  );
}
