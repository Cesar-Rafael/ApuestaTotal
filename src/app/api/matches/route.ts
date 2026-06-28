import { NextResponse } from "next/server";

import { getMatchesPayload } from "@/lib/data";

// Timeline data is request-time (not statically cached) so newly placed bets
// stay consistent with the rest of the app during the demo.
export const dynamic = "force-dynamic";

export async function GET() {
  const payload = getMatchesPayload();
  return NextResponse.json(payload);
}
