import type { Match } from "@/types";
import { hourBucket } from "@/lib/format";

export interface HourGroup {
  hour: string; // "18:00"
  matches: Match[];
}

/** Group matches into ascending hourly buckets for the timeline rail. */
export function groupMatchesByHour(matches: Match[]): HourGroup[] {
  const map = new Map<string, Match[]>();

  for (const match of matches) {
    const key = hourBucket(match.startTime);
    const list = map.get(key);
    if (list) list.push(match);
    else map.set(key, [match]);
  }

  return [...map.entries()]
    .map(([hour, list]) => ({
      hour,
      matches: list.sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
      ),
    }))
    .sort((a, b) => a.hour.localeCompare(b.hour));
}

/** Distinct league names present in the dataset. */
export function leaguesOf(matches: Match[]): string[] {
  return [...new Set(matches.map((m) => m.league.name))];
}
