import { CalendarDays, Layers, Trophy } from "lucide-react";

import { getMatchesPayload } from "@/lib/data";
import { leaguesOf } from "@/lib/timeline";
import { MatchTimeline } from "@/components/timeline/match-timeline";

function formatDay(date: string): string {
  // Pin to midday to avoid timezone date-shift.
  const d = new Date(`${date}T12:00:00`);
  return new Intl.DateTimeFormat("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Trophy;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
      <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon className="size-5" />
      </span>
      <div className="leading-tight">
        <div className="text-lg font-bold tabular-nums">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export async function TimelineSection() {
  const { matches, date } = getMatchesPayload();
  const leagues = leaguesOf(matches);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="flex items-center gap-2 text-sm font-medium capitalize text-muted-foreground">
          <CalendarDays className="size-4 text-primary" />
          {formatDay(date)}
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:flex">
          <Stat icon={Trophy} value={matches.length} label="Partidos" />
          <Stat icon={Layers} value={leagues.length} label="Ligas" />
        </div>
      </div>

      <MatchTimeline matches={matches} />
    </div>
  );
}
