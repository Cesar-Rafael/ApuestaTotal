"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import type { Match } from "@/types";
import { groupMatchesByHour } from "@/lib/timeline";
import { MatchCard } from "@/components/match/match-card";

function matchesQuery(match: Match, q: string): boolean {
  const haystack = [
    match.homeTeam.name,
    match.homeTeam.shortName,
    match.awayTeam.name,
    match.awayTeam.shortName,
    match.league.name,
    match.league.country,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export function MatchTimeline({ matches }: { matches: Match[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return matches;
    return matches.filter((m) => matchesQuery(m, q));
  }, [matches, query]);

  const groups = groupMatchesByHour(filtered);

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar equipo o liga..."
          aria-label="Buscar partidos"
          className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpiar búsqueda"
            className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
          <Search className="size-7 opacity-40" />
          <p>
            No hay partidos para{" "}
            <span className="font-semibold text-foreground">
              &ldquo;{query}&rdquo;
            </span>
            .
          </p>
        </div>
      ) : (
        <ol className="relative space-y-8">
          {/* Vertical rail (desktop) */}
          <span
            aria-hidden
            className="absolute left-[39px] top-2 bottom-2 hidden w-px bg-border sm:block"
          />

          {groups.map((group) => (
            <li key={group.hour} className="relative">
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
                {/* Hour marker */}
                <div className="flex items-center gap-3 sm:w-20 sm:flex-col sm:items-start sm:gap-0">
                  <div className="z-10 flex items-center gap-2">
                    <span className="hidden size-3 rounded-full border-2 border-primary bg-background sm:block" />
                    <span className="text-sm font-bold tabular-nums text-foreground">
                      {group.hour}
                    </span>
                  </div>
                  <span className="h-px flex-1 bg-border sm:hidden" />
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground sm:ml-5 sm:mt-1">
                    {group.matches.length}{" "}
                    {group.matches.length === 1 ? "evento" : "eventos"}
                  </span>
                </div>

                {/* Cards */}
                <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {group.matches.map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
