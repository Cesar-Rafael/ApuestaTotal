import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";

import type { BetWithMatch } from "@/types";
import {
  PICK_SLOT,
  formatMoney,
  formatDateTime,
  pickLabel,
} from "@/lib/format";
import { StatusBadge } from "@/components/bet/status-badge";
import { TeamCrest } from "@/components/match/team-crest";

export function BetCard({ bet }: { bet: BetWithMatch }) {
  if (bet.type === "COMBINED") return <CombinedBetCard bet={bet} />;

  const { match } = bet;
  const home = match?.homeTeam.name ?? "Equipo local";
  const away = match?.awayTeam.name ?? "Equipo visitante";
  const potential = bet.stake * bet.odd;

  return (
    <Link
      href={`/bets/${bet.id}`}
      className="group block rounded-xl border border-border bg-card shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <span className="truncate text-xs font-medium text-muted-foreground">
          {match?.league.name ?? "Partido"}
        </span>
        <StatusBadge status={bet.status} />
      </div>

      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <TeamCrest short={match?.homeTeam.shortName ?? home} className="size-7 text-[10px]" />
            <span className="truncate text-sm font-semibold">{home}</span>
          </div>
          <div className="flex items-center gap-2">
            <TeamCrest short={match?.awayTeam.shortName ?? away} className="size-7 text-[10px]" />
            <span className="truncate text-sm font-semibold">{away}</span>
          </div>
        </div>

        {/* Selection chip */}
        <div className="flex flex-col items-center gap-1 rounded-lg bg-secondary px-3 py-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Selección
          </span>
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            {PICK_SLOT[bet.pick]}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm">
        <div className="flex gap-4">
          <Metric label="Cuota" value={bet.odd.toFixed(2)} />
          <Metric label="Apostado" value={formatMoney(bet.stake)} />
          <Metric
            label={bet.status === "WON" ? "Ganancia" : "Posible"}
            value={formatMoney(bet.status === "LOST" ? 0 : bet.return ?? potential)}
            highlight={bet.status === "WON"}
          />
        </div>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>

      <span className="block px-4 pb-2.5 text-[11px] text-muted-foreground">
        {pickLabel(bet.pick, home, away)} · {formatDateTime(bet.placedAt)}
      </span>
    </Link>
  );
}

function CombinedBetCard({ bet }: { bet: BetWithMatch }) {
  const legs = bet.legMatches ?? [];
  const potential = bet.stake * bet.odd;

  return (
    <Link
      href={`/bets/${bet.id}`}
      className="group block rounded-xl border border-border bg-card shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Layers className="size-3.5" />
          Combinada · {legs.length} selecciones
        </span>
        <StatusBadge status={bet.status} />
      </div>

      <ul className="divide-y divide-border px-4">
        {legs.map(({ leg, match }, i) => (
          <li key={i} className="flex items-center justify-between gap-2 py-2.5">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                {PICK_SLOT[leg.pick]}
              </span>
              <span className="truncate text-sm font-medium">
                {match
                  ? `${match.homeTeam.name} vs ${match.awayTeam.name}`
                  : "Partido"}
              </span>
            </span>
            <span className="text-sm font-bold tabular-nums text-muted-foreground">
              {leg.odd.toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm">
        <div className="flex gap-4">
          <Metric label="Cuota total" value={bet.odd.toFixed(2)} />
          <Metric label="Apostado" value={formatMoney(bet.stake)} />
          <Metric
            label={bet.status === "WON" ? "Ganancia" : "Posible"}
            value={formatMoney(bet.status === "LOST" ? 0 : bet.return ?? potential)}
            highlight={bet.status === "WON"}
          />
        </div>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>

      <span className="block px-4 pb-2.5 text-[11px] text-muted-foreground">
        Apuesta combinada · {formatDateTime(bet.placedAt)}
      </span>
    </Link>
  );
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="leading-tight">
      <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div
        className={`font-bold tabular-nums ${highlight ? "text-won" : "text-foreground"}`}
      >
        {value}
      </div>
    </div>
  );
}
