import { NextResponse } from "next/server";
import { calculateCardinalChristmasVoteTotals } from "@/lib/cardinal-christmas-vote";
import { listCardinalChristmasVotes } from "@/lib/db";
import { isInternalAuthorized } from "@/lib/internal-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isInternalAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { configured, votes } = await listCardinalChristmasVotes();
  if (!configured) {
    return NextResponse.json(
      {
        error: "Vote storage is not configured.",
        configured: false,
        votes: [],
        totals: calculateCardinalChristmasVoteTotals([]),
      },
      { status: 503 },
    );
  }

  return NextResponse.json({
    configured: true,
    votes,
    totals: calculateCardinalChristmasVoteTotals(votes),
  });
}
