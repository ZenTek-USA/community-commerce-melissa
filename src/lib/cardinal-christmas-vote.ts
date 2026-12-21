export const CARDINAL_CHRISTMAS_VOTE_HREF = "/events/cardinal-christmas/vote";
export const CARDINAL_CHRISTMAS_ROUTE_MAP_HREF = "/events/cardinal-christmas-route-map.jpg";
export const CARDINAL_CHRISTMAS_CLUE_SHEET_HREF = "/events/cardinal-christmas-clue-sheet.jpg";
export const CARDINAL_CHRISTMAS_PRINTABLE_PDF_HREF = "/events/cardinal-christmas-2026.pdf";

export const CARDINAL_CHRISTMAS_VOTE_CONTESTANTS = [
  {
    id: "cardinal-carriers",
    name: "Cardinal Carriers",
    address: "3218 W. Fannin Road, Melissa, TX 75454",
    stop: 1,
  },
  {
    id: "ash-and-sage-sauna-spa",
    name: "Ash & Sage Sauna Spa",
    address: "2903 McKinney Street, Suite 300, Melissa, TX 75454",
    stop: 2,
  },
  {
    id: "hope-coffee",
    name: "HOPE Coffee",
    address: "2907 McKinney Street, Suite 100, Melissa, TX 75454",
    stop: 3,
  },
  {
    id: "smallcakes-cupcakery",
    name: "Smallcakes Cupcakery",
    address: "2916 Santa Fe Street, Melissa, TX 75454",
    stop: 4,
  },
  {
    id: "buffalo-joes-barber-lounge",
    name: "Buffalo Joe's Barber Lounge",
    address: "2803 Central Street, Melissa, TX 75454",
    stop: 5,
  },
  {
    id: "melissa-family-chiropractic",
    name: "Melissa Family Chiropractic",
    address: "2231 Sam Rayburn Highway, Suite 200, Melissa, TX 75454",
    stop: 6,
  },
  {
    id: "casa-bella-decor",
    name: "Casa Bella Decor",
    address: "3210 Milrany Lane, Suite 300, Melissa, TX 75454",
    stop: 7,
  },
] as const;

export const CARDINAL_CHRISTMAS_VOTE_CATEGORIES = [
  { key: "favoriteDisplay", label: "Favorite Display" },
  { key: "christmasHumorAward", label: "Christmas Humor Award" },
  { key: "bestIncorporationIntoBusiness", label: "Best Incorporation into Business" },
  { key: "bestChristmasTheme", label: "Best Christmas Theme" },
] as const;

export type CardinalChristmasVoteCategoryKey =
  (typeof CARDINAL_CHRISTMAS_VOTE_CATEGORIES)[number]["key"];

export type CardinalChristmasVoteContestantName =
  (typeof CARDINAL_CHRISTMAS_VOTE_CONTESTANTS)[number]["name"];

export type CardinalChristmasVoteInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  favoriteDisplay: CardinalChristmasVoteContestantName;
  christmasHumorAward: CardinalChristmasVoteContestantName;
  bestIncorporationIntoBusiness: CardinalChristmasVoteContestantName;
  bestChristmasTheme: CardinalChristmasVoteContestantName;
};

export type CardinalChristmasVoteRecord = CardinalChristmasVoteInput & {
  id: number;
  createdAt: string;
};

export type CardinalChristmasContestantTally = {
  contestant: CardinalChristmasVoteContestantName;
  votes: number;
};

export type CardinalChristmasVoteTotals = Record<
  CardinalChristmasVoteCategoryKey,
  CardinalChristmasContestantTally[]
>;

export function calculateCardinalChristmasVoteTotals(
  votes: Array<Pick<CardinalChristmasVoteRecord, CardinalChristmasVoteCategoryKey>>,
): CardinalChristmasVoteTotals {
  const totals = {} as CardinalChristmasVoteTotals;

  for (const category of CARDINAL_CHRISTMAS_VOTE_CATEGORIES) {
    const counts = new Map<CardinalChristmasVoteContestantName, number>(
      CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.map((contestant) => [contestant.name, 0]),
    );

    for (const vote of votes) {
      const choice = vote[category.key];
      if (counts.has(choice)) {
        counts.set(choice, (counts.get(choice) || 0) + 1);
      }
    }

    totals[category.key] = CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.map((contestant) => ({
      contestant: contestant.name,
      votes: counts.get(contestant.name) || 0,
    }));
  }

  return totals;
}

const CONTESTANT_NAMES = new Set<string>(
  CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.map((contestant) => contestant.name),
);

export function normalizeVoteEmail(email: unknown): string {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function isContestantName(value: string): value is CardinalChristmasVoteContestantName {
  return CONTESTANT_NAMES.has(value);
}

export function validateCardinalChristmasVote(
  raw: unknown,
): { ok: true; value: CardinalChristmasVoteInput } | { ok: false; error: string } {
  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const name = String(body.name ?? "").trim();
  const company = String(body.company ?? "").trim();
  const email = normalizeVoteEmail(body.email);
  const phone = String(body.phone ?? "").trim();

  if (!name) {
    return { ok: false, error: "Enter your name." };
  }
  if (name.length > 120) {
    return { ok: false, error: "Name is too long." };
  }
  if (company.length > 200) {
    return { ok: false, error: "Company name is too long." };
  }
  if (!email) {
    return { ok: false, error: "Enter your email address." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (phone.length > 50) {
    return { ok: false, error: "Phone number is too long." };
  }

  const votes = {} as Record<CardinalChristmasVoteCategoryKey, CardinalChristmasVoteContestantName>;
  for (const category of CARDINAL_CHRISTMAS_VOTE_CATEGORIES) {
    const choice = String(body[category.key] ?? "").trim();
    if (!choice) {
      return { ok: false, error: `Choose one contestant for ${category.label}.` };
    }
    if (!isContestantName(choice)) {
      return { ok: false, error: `Choose a listed contestant for ${category.label}.` };
    }
    votes[category.key] = choice;
  }

  return {
    ok: true,
    value: {
      name,
      company,
      email,
      phone,
      favoriteDisplay: votes.favoriteDisplay,
      christmasHumorAward: votes.christmasHumorAward,
      bestIncorporationIntoBusiness: votes.bestIncorporationIntoBusiness,
      bestChristmasTheme: votes.bestChristmasTheme,
    },
  };
}
