import { NextResponse } from "next/server";
import { validateCardinalChristmasVote } from "@/lib/cardinal-christmas-vote";
import { findCardinalChristmasVoteByEmail, saveCardinalChristmasVote } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const parsed = validateCardinalChristmasVote(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const existing = await findCardinalChristmasVoteByEmail(parsed.value.email);
    if (existing) {
      return NextResponse.json(
        {
          error: "A vote from this email has already been recorded. Each email may vote once.",
          alreadyVoted: true,
        },
        { status: 409 },
      );
    }

    const saved = await saveCardinalChristmasVote(parsed.value);
    if (saved === "duplicate") {
      return NextResponse.json(
        {
          error: "A vote from this email has already been recorded. Each email may vote once.",
          alreadyVoted: true,
        },
        { status: 409 },
      );
    }
    if (!saved) {
      return NextResponse.json(
        { error: "Could not save your vote. Try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      status: "voted",
      message: "Thank you! Your Cardinal Christmas votes have been recorded.",
    });
  } catch (error) {
    console.error("Cardinal Christmas vote error:", error);
    return NextResponse.json({ error: "Could not submit your vote. Try again." }, { status: 500 });
  }
}
