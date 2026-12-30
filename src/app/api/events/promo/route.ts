import { NextResponse } from "next/server";
import { privateEventPromoCodeMatches } from "@/lib/event-promo";

export const dynamic = "force-dynamic";

/** Checks a private coupon code without exposing the code itself to the browser. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const valid = privateEventPromoCodeMatches(String(body?.eventId ?? ""), body?.promoCode);
  return NextResponse.json({ valid });
}
