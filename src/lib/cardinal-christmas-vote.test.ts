import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CARDINAL_CHRISTMAS_PRINTABLE_PDF_HREF,
  CARDINAL_CHRISTMAS_VOTE_CATEGORIES,
  CARDINAL_CHRISTMAS_VOTE_CONTESTANTS,
  CARDINAL_CHRISTMAS_VOTE_HREF,
  calculateCardinalChristmasVoteTotals,
  normalizeVoteEmail,
  validateCardinalChristmasVote,
} from "./cardinal-christmas-vote.ts";

const validVote = {
  name: "  Jane Voter  ",
  company: "  Melissa Shop  ",
  email: "  Jane@Example.COM  ",
  phone: "  (972) 555-0100  ",
  favoriteDisplay: "HOPE Coffee",
  christmasHumorAward: "Buffalo Joe's Barber Lounge",
  bestIncorporationIntoBusiness: "Smallcakes Cupcakery",
  bestChristmasTheme: "Casa Bella Decor",
};

describe("printable PDF href", () => {
  it("points the vote page at the static hunt PDF", () => {
    assert.equal(CARDINAL_CHRISTMAS_VOTE_HREF, "/events/cardinal-christmas/vote");
    assert.equal(CARDINAL_CHRISTMAS_PRINTABLE_PDF_HREF, "/events/cardinal-christmas-2026.pdf");
  });
});

describe("normalizeVoteEmail", () => {
  it("trims and lowercases so duplicate emails cannot slip through", () => {
    assert.equal(normalizeVoteEmail("  Jane@Example.COM  "), "jane@example.com");
  });
});

describe("validateCardinalChristmasVote", () => {
  it("lists the seven hunt contestants in map order", () => {
    assert.deepEqual(
      CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.map((contestant) => contestant.name),
      [
        "Cardinal Carriers",
        "Ash & Sage Sauna Spa",
        "HOPE Coffee",
        "Smallcakes Cupcakery",
        "Buffalo Joe's Barber Lounge",
        "Melissa Family Chiropractic",
        "Casa Bella Decor",
      ],
    );
    assert.deepEqual(
      CARDINAL_CHRISTMAS_VOTE_CATEGORIES.map((category) => category.label),
      [
        "Favorite Display",
        "Christmas Humor Award",
        "Best Incorporation into Business",
        "Best Christmas Theme",
      ],
    );
  });

  it("accepts a complete vote and normalizes stored fields", () => {
    const parsed = validateCardinalChristmasVote(validVote);
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.equal(parsed.value.name, "Jane Voter");
    assert.equal(parsed.value.company, "Melissa Shop");
    assert.equal(parsed.value.email, "jane@example.com");
    assert.equal(parsed.value.phone, "(972) 555-0100");
    assert.equal(parsed.value.favoriteDisplay, "HOPE Coffee");
  });

  it("allows optional company and phone to be omitted", () => {
    const parsed = validateCardinalChristmasVote({
      ...validVote,
      company: "",
      phone: "",
    });
    assert.equal(parsed.ok, true);
    if (!parsed.ok) return;
    assert.equal(parsed.value.company, "");
    assert.equal(parsed.value.phone, "");
  });

  it("requires name, email, and one contestant in every category", () => {
    assert.equal(validateCardinalChristmasVote({ ...validVote, name: "  " }).ok, false);
    assert.equal(validateCardinalChristmasVote({ ...validVote, email: "" }).ok, false);
    assert.equal(validateCardinalChristmasVote({ ...validVote, email: "not-an-email" }).ok, false);
    assert.equal(
      validateCardinalChristmasVote({ ...validVote, favoriteDisplay: "" }).ok,
      false,
    );
    assert.equal(
      validateCardinalChristmasVote({
        ...validVote,
        christmasHumorAward: "Unknown Shop",
      }).ok,
      false,
    );
  });
});

describe("calculateCardinalChristmasVoteTotals", () => {
  it("counts each contestant in every category and keeps zero-vote businesses", () => {
    const totals = calculateCardinalChristmasVoteTotals([
      {
        favoriteDisplay: "HOPE Coffee",
        christmasHumorAward: "Buffalo Joe's Barber Lounge",
        bestIncorporationIntoBusiness: "Smallcakes Cupcakery",
        bestChristmasTheme: "Casa Bella Decor",
      },
      {
        favoriteDisplay: "HOPE Coffee",
        christmasHumorAward: "HOPE Coffee",
        bestIncorporationIntoBusiness: "Casa Bella Decor",
        bestChristmasTheme: "Casa Bella Decor",
      },
    ]);

    assert.equal(totals.favoriteDisplay.find((row) => row.contestant === "HOPE Coffee")?.votes, 2);
    assert.equal(totals.favoriteDisplay.find((row) => row.contestant === "Cardinal Carriers")?.votes, 0);
    assert.equal(
      totals.christmasHumorAward.find((row) => row.contestant === "Buffalo Joe's Barber Lounge")?.votes,
      1,
    );
    assert.equal(
      totals.bestIncorporationIntoBusiness.find((row) => row.contestant === "Smallcakes Cupcakery")
        ?.votes,
      1,
    );
    assert.equal(totals.bestChristmasTheme.find((row) => row.contestant === "Casa Bella Decor")?.votes, 2);
    assert.equal(totals.favoriteDisplay.length, CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.length);
  });
});
