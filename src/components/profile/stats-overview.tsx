import { Coins, Percent, TrendingDown, TrendingUp, Ticket } from "lucide-react";

import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Stats {
  count: number;
  won: number;
  lost: number;
  pending: number;
  totalStake: number;
  totalReturn: number;
  profit: number;
  winRate: number;
}

export function StatsOverview({ stats }: { stats: Stats }) {
  const profitPositive = stats.profit >= 0;

  const cards = [
    {
      icon: Ticket,
      label: "Apuestas",
      value: stats.count,
      sub: `${stats.pending} pendientes`,
    },
    {
      icon: Coins,
      label: "Total apostado",
      value: formatMoney(stats.totalStake),
      sub: `Retorno ${formatMoney(stats.totalReturn)}`,
    },
    {
      icon: profitPositive ? TrendingUp : TrendingDown,
      label: "Balance",
      value: `${profitPositive ? "+" : ""}${formatMoney(stats.profit)}`,
      sub: `${stats.won} ganadas · ${stats.lost} perdidas`,
      tone: profitPositive ? "won" : "lost",
    },
    {
      icon: Percent,
      label: "Efectividad",
      value: `${stats.winRate}%`,
      sub: "apuestas resueltas",
    },
  ] as const;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ icon: Icon, label, value, sub, ...rest }) => {
        const tone = "tone" in rest ? rest.tone : undefined;
        return (
          <div
            key={label}
            className="rounded-xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {label}
              </span>
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-lg",
                  tone === "won" && "bg-won-soft text-won",
                  tone === "lost" && "bg-lost-soft text-lost",
                  !tone && "bg-accent text-primary",
                )}
              >
                <Icon className="size-4" />
              </span>
            </div>
            <div
              className={cn(
                "mt-2 text-2xl font-bold tabular-nums",
                tone === "won" && "text-won",
                tone === "lost" && "text-lost",
              )}
            >
              {value}
            </div>
            <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>
          </div>
        );
      })}
    </div>
  );
}
