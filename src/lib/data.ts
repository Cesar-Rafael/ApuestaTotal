import fs from "fs";
import path from "path";
import matchesData from "@/data/matches.json";
import betsSeed from "@/data/bets.json";
import type {
  Bet,
  BetLeg,
  BetWithMatch,
  Match,
  MatchesPayload,
  Pick,
} from "@/types";

const BETS_FILE = path.join(process.cwd(), "src", "data", "bets.json");

function persistBets(bets: Bet[]): void {
  // Vercel filesystem is read-only; skip persist in production
  try {
    fs.writeFileSync(BETS_FILE, JSON.stringify({ bets }, null, 2), "utf-8");
  } catch {
    // no-op
  }
}

const payload = matchesData as MatchesPayload;

/**
 * In-memory bet store. Seeded from the provided dataset and mutated by the
 * "place bet" action. A module-level array is enough for this simulation —
 * in production this would be a database call.
 */
const betStore: Bet[] = [...(betsSeed.bets as Bet[])];

export function getMatchesPayload(): MatchesPayload {
  return payload;
}

export function getMatches(): Match[] {
  return payload.matches;
}

export function getMatchById(id: string): Match | undefined {
  return payload.matches.find((m) => m.id === id);
}

export function getBets(): Bet[] {
  // Newest first.
  return [...betStore].sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime(),
  );
}

function enrich(bet: Bet): BetWithMatch {
  return {
    ...bet,
    match: getMatchById(bet.matchId) ?? null,
    legMatches: bet.legs?.map((leg) => ({
      leg,
      match: getMatchById(leg.matchId) ?? null,
    })),
  };
}

export function getBetById(id: string): BetWithMatch | undefined {
  const bet = betStore.find((b) => b.id === id);
  if (!bet) return undefined;
  return enrich(bet);
}

export function getBetsWithMatch(): BetWithMatch[] {
  return getBets().map(enrich);
}

const ODD_KEY: Record<Pick, "home" | "draw" | "away"> = {
  HOME: "home",
  DRAW: "draw",
  AWAY: "away",
};

export interface PlaceBetInput {
  matchId: string;
  pick: Pick;
  stake: number;
}

function nextBetId(): string {
  return `bet_${String(betStore.length + 1).padStart(3, "0")}_${Date.now()}`;
}

export function placeBet({ matchId, pick, stake }: PlaceBetInput): Bet {
  const match = getMatchById(matchId);
  if (!match) throw new Error(`Match not found: ${matchId}`);

  const odd = match.market.odds[ODD_KEY[pick]];
  const bet: Bet = {
    id: nextBetId(),
    matchId,
    placedAt: new Date().toISOString(),
    pick,
    odd,
    stake,
    status: "PENDING",
    return: null,
    type: "SINGLE",
  };
  betStore.unshift(bet);
  persistBets(betStore);
  return bet;
}

export interface PlaceCombinedInput {
  legs: { matchId: string; pick: Pick }[];
  stake: number;
}

/** Place a combined (parlay) bet — odds are multiplied across every leg. */
export function placeCombinedBet({ legs, stake }: PlaceCombinedInput): Bet {
  if (legs.length < 2) {
    throw new Error("Una apuesta combinada necesita al menos 2 selecciones");
  }

  const seen = new Set<string>();
  const resolved: BetLeg[] = legs.map(({ matchId, pick }) => {
    if (seen.has(matchId)) {
      throw new Error("No puedes combinar dos selecciones del mismo partido");
    }
    seen.add(matchId);
    const match = getMatchById(matchId);
    if (!match) throw new Error(`Match not found: ${matchId}`);
    return { matchId, pick, odd: match.market.odds[ODD_KEY[pick]] };
  });

  const combinedOdd = resolved.reduce((acc, leg) => acc * leg.odd, 1);
  const bet: Bet = {
    id: nextBetId(),
    matchId: resolved[0].matchId,
    placedAt: new Date().toISOString(),
    pick: resolved[0].pick,
    odd: Math.round(combinedOdd * 100) / 100,
    stake,
    status: "PENDING",
    return: null,
    type: "COMBINED",
    legs: resolved,
  };
  betStore.unshift(bet);
  persistBets(betStore);
  return bet;
}

/** Aggregate stats for the profile header. */
export function getBetStats(bets: Bet[]) {
  const totalStake = bets.reduce((sum, b) => sum + b.stake, 0);
  const totalReturn = bets.reduce((sum, b) => sum + (b.return ?? 0), 0);
  const won = bets.filter((b) => b.status === "WON").length;
  const lost = bets.filter((b) => b.status === "LOST").length;
  const pending = bets.filter((b) => b.status === "PENDING").length;
  const settled = won + lost;
  return {
    count: bets.length,
    totalStake,
    totalReturn,
    won,
    lost,
    pending,
    profit: totalReturn - totalStake,
    winRate: settled ? Math.round((won / settled) * 100) : 0,
  };
}
