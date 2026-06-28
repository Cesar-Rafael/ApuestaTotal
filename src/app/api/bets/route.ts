import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { getBetsWithMatch, placeBet, placeCombinedBet } from "@/lib/data";
import type { Pick } from "@/types";

export const dynamic = "force-dynamic";

const VALID_PICKS: Pick[] = ["HOME", "DRAW", "AWAY"];

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  return NextResponse.json({ bets: getBetsWithMatch() });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const { matchId, pick, stake, legs } = (body ?? {}) as {
    matchId?: string;
    pick?: Pick;
    stake?: number;
    legs?: { matchId?: string; pick?: Pick }[];
  };

  const amount = Number(stake);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json(
      { error: "stake debe ser un número positivo" },
      { status: 400 },
    );
  }

  // Combined (parlay) bet when a legs array is provided.
  if (Array.isArray(legs)) {
    const invalid = legs.some(
      (l) => !l?.matchId || !l?.pick || !VALID_PICKS.includes(l.pick),
    );
    if (invalid || legs.length < 2) {
      return NextResponse.json(
        {
          error:
            "legs debe tener al menos 2 selecciones válidas (matchId + pick)",
        },
        { status: 400 },
      );
    }
    try {
      const bet = placeCombinedBet({
        legs: legs.map((l) => ({ matchId: l.matchId!, pick: l.pick! })),
        stake: amount,
      });
      revalidatePath("/profile");
      return NextResponse.json({ bet }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Error al apostar" },
        { status: 400 },
      );
    }
  }

  if (!matchId || !pick || !VALID_PICKS.includes(pick)) {
    return NextResponse.json(
      { error: "matchId y pick (HOME|DRAW|AWAY) son obligatorios" },
      { status: 400 },
    );
  }

  try {
    const bet = placeBet({ matchId, pick, stake: amount });
    revalidatePath("/profile");
    return NextResponse.json({ bet }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al apostar" },
      { status: 400 },
    );
  }
}
