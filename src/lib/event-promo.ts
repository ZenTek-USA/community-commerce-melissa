/**
 * Private event coupon codes. The code is read from the server environment and is
 * deliberately not written in this repository or sent to the browser.
 * Import this from API routes only.
 */
export function privateEventPromoCodeMatches(eventId: string, raw: unknown): boolean {
  if (eventId !== "new-year-networking") return false;
  const expected = String(process.env.NEW_YEAR_PROMO_CODE ?? "").trim().toLowerCase();
  return expected !== "" && String(raw ?? "").trim().toLowerCase() === expected;
}
