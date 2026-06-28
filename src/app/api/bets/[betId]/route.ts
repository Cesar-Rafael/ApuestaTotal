import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getBetById } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ betId: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { betId } = await params;
  const bet = getBetById(betId);
  if (!bet) {
    return NextResponse.json({ error: "Apuesta no encontrada" }, { status: 404 });
  }
  return NextResponse.json({ bet });
}
