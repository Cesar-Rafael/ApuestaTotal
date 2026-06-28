import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Coins,
  Layers,
  Receipt,
  TrendingUp,
} from "lucide-react";

import { auth } from "@/auth";
import { getBetById } from "@/lib/data";
import {
  PICK_SLOT,
  formatDateTime,
  formatMoney,
  pickLabel,
} from "@/lib/format";
import type { Pick } from "@/types";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/bet/status-badge";
import { TeamCrest } from "@/components/match/team-crest";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = { title: "Detalle de apuesta" };

const PICKS: Pick[] = ["HOME", "DRAW", "AWAY"];

export default async function BetDetailPage({
  params,
}: {
  params: Promise<{ betId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/profile");

  const { betId } = await params;
  const bet = getBetById(betId);
  if (!bet) notFound();

  const { match } = bet;
  const home = match?.homeTeam.name ?? "Equipo local";
  const away = match?.awayTeam.name ?? "Equipo visitante";
  const potential = bet.stake * bet.odd;
  const settledReturn = bet.return ?? 0;
  const isCombined = bet.type === "COMBINED";
  const legs = bet.legMatches ?? [];

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6">
      <Link
        href="/profile"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver a mi perfil
      </Link>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-ink px-5 py-3 text-ink-foreground">
          <div className="flex items-center gap-2 text-sm text-white/70">
            <Receipt className="size-4 text-primary" />
            <span className="font-mono">{bet.id}</span>
          </div>
          <StatusBadge status={bet.status} />
        </div>

        {isCombined ? (
          <>
            {/* Combined legs */}
            <div className="px-5 py-5">
              <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-primary">
                <Layers className="size-4" />
                Apuesta combinada · {legs.length} selecciones
              </p>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {legs.map(({ leg, match: m }, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 px-3 py-3"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
                        {PICK_SLOT[leg.pick]}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {m
                            ? `${m.homeTeam.name} vs ${m.awayTeam.name}`
                            : "Partido"}
                        </span>
                        {m && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {pickLabel(leg.pick, m.homeTeam.name, m.awayTeam.name)}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="shrink-0 text-base font-bold tabular-nums">
                      {leg.odd.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center justify-between rounded-lg bg-secondary px-3 py-2 text-sm">
                <span className="font-medium text-muted-foreground">
                  Cuota combinada
                </span>
                <span className="font-bold tabular-nums text-primary">
                  {bet.odd.toFixed(2)}
                </span>
              </p>
            </div>
          </>
        ) : (
          <>
        {/* Matchup */}
        <div className="px-5 py-6">
          <p className="text-center text-xs font-medium text-muted-foreground">
            {match?.league.name ?? "Partido"}
            {match ? ` · ${match.league.country}` : ""}
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 sm:gap-8">
            <div className="flex flex-1 flex-col items-center gap-2">
              <TeamCrest short={match?.homeTeam.shortName ?? home} className="size-14 text-base" />
              <span className="text-center text-sm font-semibold">{home}</span>
            </div>
            <span className="text-sm font-bold text-muted-foreground">VS</span>
            <div className="flex flex-1 flex-col items-center gap-2">
              <TeamCrest short={match?.awayTeam.shortName ?? away} className="size-14 text-base" />
              <span className="text-center text-sm font-semibold">{away}</span>
            </div>
          </div>

          {match && (
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="size-3.5" />
              {formatDateTime(match.startTime)}
            </p>
          )}
        </div>

        <Separator />

        {/* Selection — 1X2 with the pick highlighted */}
        <div className="px-5 py-5">
          <p className="mb-3 text-sm font-semibold">Tu selección (1X2)</p>
          <div className="grid grid-cols-3 gap-2">
            {PICKS.map((p) => {
              const active = bet.pick === p;
              const odd = match?.market.odds[
                p === "HOME" ? "home" : p === "DRAW" ? "draw" : "away"
              ];
              return (
                <div
                  key={p}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-lg border px-2 py-3",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground",
                  )}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                    {PICK_SLOT[p]}
                  </span>
                  <span className="text-base font-bold tabular-nums">
                    {odd ? odd.toFixed(2) : "—"}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Apostaste a{" "}
            <span className="font-semibold text-foreground">
              {pickLabel(bet.pick, home, away)}
            </span>
          </p>
        </div>
          </>
        )}

        <Separator />

        {/* Financials */}
        <dl className="grid grid-cols-2 gap-px bg-border">
          <Cell icon={Coins} label="Monto apostado" value={formatMoney(bet.stake)} />
          <Cell icon={TrendingUp} label="Cuota" value={bet.odd.toFixed(2)} />
          <Cell
            icon={Calendar}
            label="Fecha de apuesta"
            value={formatDateTime(bet.placedAt)}
          />
          <Cell
            icon={Receipt}
            label={bet.status === "PENDING" ? "Retorno posible" : "Retorno"}
            value={formatMoney(
              bet.status === "PENDING" ? potential : settledReturn,
            )}
            tone={
              bet.status === "WON"
                ? "won"
                : bet.status === "LOST"
                  ? "lost"
                  : undefined
            }
          />
        </dl>

        {/* Outcome banner */}
        <div
          className={cn(
            "px-5 py-4 text-center text-sm font-semibold",
            bet.status === "WON" && "bg-won-soft text-won",
            bet.status === "LOST" && "bg-lost-soft text-lost",
            bet.status === "PENDING" && "bg-pending-soft text-pending",
          )}
        >
          {bet.status === "WON" &&
            `¡Ganaste ${formatMoney(settledReturn)}! 🎉`}
          {bet.status === "LOST" && "Esta apuesta no resultó. ¡Suerte la próxima!"}
          {bet.status === "PENDING" &&
            "Apuesta pendiente — esperando el resultado del partido."}
        </div>
      </div>
    </main>
  );
}

function Cell({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Coins;
  label: string;
  value: string;
  tone?: "won" | "lost";
}) {
  return (
    <div className="bg-card px-5 py-4">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd
        className={cn(
          "mt-1 text-lg font-bold tabular-nums",
          tone === "won" && "text-won",
          tone === "lost" && "text-lost",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
