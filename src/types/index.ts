export type Pick = "HOME" | "DRAW" | "AWAY";
export type BetStatus = "PENDING" | "WON" | "LOST";
/** SINGLE = one match. COMBINED = parlay, odds multiplied across legs. */
export type BetType = "SINGLE" | "COMBINED";

export interface Team {
  id: string;
  name: string;
  shortName: string;
}

export interface League {
  id: string;
  name: string;
  country: string;
}

export interface Market {
  type: string;
  odds: {
    home: number;
    draw: number;
    away: number;
  };
}

export interface Match {
  id: string;
  startTime: string;
  league: League;
  homeTeam: Team;
  awayTeam: Team;
  market: Market;
}

export interface MatchesPayload {
  date: string;
  timezone: string;
  matches: Match[];
}

/** One leg of a combined (parlay) bet. */
export interface BetLeg {
  matchId: string;
  pick: Pick;
  odd: number;
}

export interface Bet {
  id: string;
  matchId: string;
  placedAt: string;
  pick: Pick;
  odd: number;
  stake: number;
  status: BetStatus;
  return: number | null;
  /** Defaults to "SINGLE" when absent (seed data). */
  type?: BetType;
  /** Present for COMBINED bets — odds are the product of every leg. */
  legs?: BetLeg[];
}

/** A bet enriched with its related match for display. */
export interface BetWithMatch extends Bet {
  match: Match | null;
  /** Legs enriched with their match, for COMBINED bets. */
  legMatches?: { leg: BetLeg; match: Match | null }[];
}
