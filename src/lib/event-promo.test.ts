import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { privateEventPromoCodeMatches } from "./event-promo.ts";

describe("private event promo code", () => {
  afterEach(() => {
    delete process.env.NEW_YEAR_PROMO_CODE;
  });

  it("matches only the configured code, on its own event", () => {
    process.env.NEW_YEAR_PROMO_CODE = "TESTCODE";
    assert.equal(privateEventPromoCodeMatches("new-year-networking", " testcode "), true);
    assert.equal(privateEventPromoCodeMatches("new-year-networking", "WRONG"), false);
    assert.equal(privateEventPromoCodeMatches("new-year-networking", ""), false);
    assert.equal(privateEventPromoCodeMatches("christmas-networking", "TESTCODE"), false);
  });

  it("never matches when no code is configured", () => {
    assert.equal(privateEventPromoCodeMatches("new-year-networking", ""), false);
    assert.equal(privateEventPromoCodeMatches("new-year-networking", undefined), false);
  });
});
