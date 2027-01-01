import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CHRISTMAS_NETWORKING_PROMO_CODE,
  EVENT_REGISTRATION_CSV_HEADERS,
  NEW_YEAR_NETWORKING_PRICE_CENTS,
  OKTOBERFEST_PRICE_CENTS,
  OKTOBERFEST_PROMO_CODE,
  christmasNetworkingPromoCodeMatches,
  eventPaymentStatus,
  eventPricing,
  eventRegistrationFormType,
  guestMixerPromoCodeMatches,
  guestTicketPriceLabel,
  oktoberfestPromoCodeMatches,
  TENT_OR_TREAT_PROMO_CODE,
  TENT_SPACE_OPTIONS,
  allowedPathsForEvent,
  calculateEventRegistrationsSummary,
  chicagoCalendarDate,
  eventCheckinRosterCsvRows,
  eventCheckoutAmountCents,
  eventConfirmationCopy,
  eventRegistrationCsvRows,
  eventSignupKind,
  formatEventDateLabel,
  getNextUpcomingEvents,
  getSiteEvent,
  getUpcomingEvents,
  resolveSiteEventForItem,
  tentPromoCodeMatches,
  tentSpaceChargeLabel,
  tentSpaceOriginalPriceLabel,
  isEventRegistrationRequired,
  isPaidEventPath,
  isPastEvent,
  maxPartySize,
  partySizeOptions,
  siteEventsAsItems,
  validateEventRegistrationInput,
} from "./site-events.ts";
import {
  CARDINAL_CHRISTMAS_INFO_HREF,
  CARDINAL_PROGRAM_COMMITMENTS,
  formatCardinalChristmasEmailDetails,
} from "./cardinal-christmas.ts";

describe("site events catalog", () => {
  it("lists Lunch & Learn, Oktoberfest, Pack with Purpose, Christmas Networking Night, Melissa Cardinal Christmas, and Christmas Toy Drive, and excludes cancelled Tent or Treat", () => {
    const items = siteEventsAsItems();
    assert.equal(items.length, 7);
    assert.equal(getSiteEvent("tent-or-treat"), null);
    assert.equal(items.find((item) => item.id === "evt-tent-or-treat"), undefined);
    assert.equal(getSiteEvent("pack-with-purpose")?.title, "Pack with Purpose: A Give-Back Lunch & Learn");
    assert.equal(getSiteEvent("ccm-luncheon-nov-16")?.id, "pack-with-purpose");
    assert.equal(getSiteEvent("pack-with-purpose")?.image, "/events/ccm-luncheon-nov-16.jpg");
    assert.equal(getSiteEvent("pack-with-purpose")?.href, "/events/pack-with-purpose");
    assert.equal(getSiteEvent("christmas-networking")?.title, "Christmas Networking Night");
    assert.equal(getSiteEvent("christmas-networking-night")?.id, "christmas-networking");
    assert.equal(getSiteEvent("christmas-networking")?.image, "/events/christmas-networking-event.jpg");
    assert.equal(getSiteEvent("christmas-networking")?.href, "/events/christmas-networking");
    assert.equal(getSiteEvent("cardinal-christmas")?.title, "Melissa Cardinal Christmas");
    assert.equal(getSiteEvent("melissa-cardinal-christmas")?.id, "cardinal-christmas");
    assert.equal(getSiteEvent("cardinal-christmas-trail")?.id, "cardinal-christmas");
    assert.equal(getSiteEvent("cardinal-christmas")?.image, "/events/melissa-cardinal-christmas.png");
    assert.equal(getSiteEvent("cardinal-christmas")?.href, "/events/cardinal-christmas");
    assert.equal(getSiteEvent("cardinal-christmas")?.moreInfoHref, CARDINAL_CHRISTMAS_INFO_HREF);
    assert.equal(getSiteEvent("cardinal-christmas")?.endDate, "2026-12-31");
    assert.equal(isEventRegistrationRequired("cardinal-christmas"), true);
    assert.equal(getSiteEvent("christmas-toy-drive")?.title, "Christmas Toy Drive & Community Event");
    assert.equal(getSiteEvent("toy-drive")?.id, "christmas-toy-drive");
    assert.equal(getSiteEvent("toys-for-tots")?.id, "christmas-toy-drive");
    assert.equal(getSiteEvent("christmas-toy-drive")?.date, "2026-12-18");
    assert.equal(getSiteEvent("christmas-toy-drive")?.time, "5:30 PM - 7:30 PM");
    assert.equal(getSiteEvent("christmas-toy-drive")?.location, "Buffalo Joe's Barber Lounge");
    assert.equal(getSiteEvent("christmas-toy-drive")?.address, "2803 Central St., Melissa, TX 75454");
    assert.equal(getSiteEvent("christmas-toy-drive")?.image, "/events/christmas-toy-drive.jpg");
    assert.equal(getSiteEvent("christmas-toy-drive")?.href, "/events/christmas-toy-drive");
    assert.equal(getSiteEvent("christmas-toy-drive")?.registrationRequired, false);
    assert.equal(isEventRegistrationRequired("christmas-toy-drive"), false);
    assert.equal(isEventRegistrationRequired("christmas-networking"), true);
    assert.equal(getSiteEvent("lunch-and-learn")?.title, "Lunch & Learn: Building a Stronger Community");
    assert.equal(getSiteEvent("oktoberfest")?.title, "Oktoberfest Networking Night");
    assert.equal(getSiteEvent("lunch-and-learn")?.href, "/events/lunch-and-learn");
    assert.equal(items.find((item) => item.id === "evt-oktoberfest")?.registerHref, "/events/oktoberfest");
    assert.equal(items.find((item) => item.id === "evt-christmas-networking")?.registerHref, "/events/christmas-networking");
    const cardinalItem = items.find((item) => item.id === "evt-cardinal-christmas");
    assert.equal(cardinalItem?.registerHref, "/events/cardinal-christmas");
    assert.equal(cardinalItem?.moreInfoHref, "/events/cardinal-christmas/info");
    assert.equal(cardinalItem?.endDate, "2026-12-31");
    const toyDriveItem = items.find((item) => item.id === "evt-christmas-toy-drive");
    assert.equal(toyDriveItem?.registerHref, "/events/christmas-toy-drive");
    assert.equal(toyDriveItem?.registrationRequired, false);
  });

  it("marks Christmas Toy Drive as Registration Not Required and rejects sign-up submissions", () => {
    assert.deepEqual(allowedPathsForEvent("christmas-toy-drive"), []);
    const attempt = validateEventRegistrationInput({
      eventId: "christmas-toy-drive",
      path: "attendee",
      name: "Jordan Hale",
      email: "jordan@example.com",
    });
    assert.equal(attempt.ok, false);
    if (!attempt.ok) {
      assert.equal(attempt.error, "Registration is not required for this event.");
    }
  });

  it("makes Christmas Networking Night free for members and $20 for non-members, with VIPTIX coupon waiving guest fee", () => {
    assert.deepEqual(allowedPathsForEvent("christmas-networking"), ["member", "guest"]);
    assert.equal(isPaidEventPath("christmas-networking", "member"), false);
    assert.equal(isPaidEventPath("christmas-networking", "guest"), true);
    assert.equal(eventCheckoutAmountCents("christmas-networking", "member"), 0);
    assert.equal(eventCheckoutAmountCents("christmas-networking", "guest"), OKTOBERFEST_PRICE_CENTS);
    assert.equal(eventCheckoutAmountCents("christmas-networking", "guest", 3), OKTOBERFEST_PRICE_CENTS * 3);
    assert.deepEqual(partySizeOptions("christmas-networking", "member"), [1, 2]);
    assert.deepEqual(partySizeOptions("christmas-networking", "guest"), [1, 2, 3, 4]);
    assert.match(eventConfirmationCopy("christmas-networking", "member"), /Christmas Networking Night/);
    assert.match(eventConfirmationCopy("christmas-networking", "member"), /complimentary/);

    // VIPTIX coupon allows non-members to sign up for Nov 30th networking event at no cost ($0)
    assert.equal(CHRISTMAS_NETWORKING_PROMO_CODE, "VIPTIX");
    assert.equal(christmasNetworkingPromoCodeMatches("VIPTIX"), true);
    assert.equal(christmasNetworkingPromoCodeMatches("  viptix "), true);
    assert.equal(christmasNetworkingPromoCodeMatches(""), false);
    assert.equal(christmasNetworkingPromoCodeMatches("CCMOKT26"), false);
    assert.equal(guestMixerPromoCodeMatches("christmas-networking", "VIPTIX"), true);
    assert.equal(guestMixerPromoCodeMatches("christmas-networking", "CCMOKT26"), false);
    assert.equal(guestMixerPromoCodeMatches("oktoberfest", "CCMOKT26"), true);
    assert.equal(guestMixerPromoCodeMatches("oktoberfest", "VIPTIX"), false);

    assert.equal(isPaidEventPath("christmas-networking", "guest", ""), true);
    assert.equal(isPaidEventPath("christmas-networking", "guest", "WRONG"), true);
    assert.equal(isPaidEventPath("christmas-networking", "guest", "CCMOKT26"), true);
    assert.equal(isPaidEventPath("christmas-networking", "guest", "VIPTIX"), false);
    assert.equal(isPaidEventPath("christmas-networking", "guest", " viptix "), false);

    assert.equal(eventCheckoutAmountCents("christmas-networking", "guest", 2, undefined, ""), OKTOBERFEST_PRICE_CENTS * 2);
    assert.equal(eventCheckoutAmountCents("christmas-networking", "guest", 2, undefined, "VIPTIX"), 0);
    assert.equal(guestTicketPriceLabel(2, "VIPTIX"), "$0");
    assert.equal(eventPricing("christmas-networking", "guest", "VIPTIX"), "free");
    assert.equal(eventPaymentStatus("christmas-networking", "guest", "VIPTIX"), "complimentary");
    assert.match(eventRegistrationFormType("christmas-networking", "guest", "VIPTIX"), /VIPTIX/);
  });

  it("makes Oktoberfest free for members and $20 for guests", () => {
    assert.deepEqual(allowedPathsForEvent("oktoberfest"), ["member", "guest"]);
    assert.equal(isPaidEventPath("oktoberfest", "member"), false);
    assert.equal(isPaidEventPath("oktoberfest", "guest"), true);
    assert.equal(eventCheckoutAmountCents("oktoberfest", "member"), 0);
    assert.equal(eventCheckoutAmountCents("oktoberfest", "guest"), OKTOBERFEST_PRICE_CENTS);
    assert.equal(eventCheckoutAmountCents("oktoberfest", "guest", 3), OKTOBERFEST_PRICE_CENTS * 3);
    assert.equal(OKTOBERFEST_PRICE_CENTS, 2000);
    assert.deepEqual(partySizeOptions("oktoberfest", "member"), [1, 2]);
    assert.deepEqual(partySizeOptions("oktoberfest", "guest"), [1, 2, 3, 4]);
    assert.equal(maxPartySize("lunch-and-learn", "attendee"), 4);

    // CCMOKT26 coupon allows non-member guests to sign up at no cost ($0)
    assert.equal(OKTOBERFEST_PROMO_CODE, "CCMOKT26");
    assert.equal(oktoberfestPromoCodeMatches("CCMOKT26"), true);
    assert.equal(oktoberfestPromoCodeMatches("  ccmokt26 "), true);
    assert.equal(oktoberfestPromoCodeMatches(""), false);
    assert.equal(oktoberfestPromoCodeMatches("CCMTENT26"), false);

    assert.equal(isPaidEventPath("oktoberfest", "guest", ""), true);
    assert.equal(isPaidEventPath("oktoberfest", "guest", "WRONG"), true);
    assert.equal(isPaidEventPath("oktoberfest", "guest", "CCMOKT26"), false);
    assert.equal(isPaidEventPath("oktoberfest", "guest", " ccmokt26 "), false);

    assert.equal(eventCheckoutAmountCents("oktoberfest", "guest", 2, undefined, ""), OKTOBERFEST_PRICE_CENTS * 2);
    assert.equal(eventCheckoutAmountCents("oktoberfest", "guest", 2, undefined, "CCMOKT26"), 0);
    assert.equal(guestTicketPriceLabel(2, "CCMOKT26"), "$0");
    assert.equal(eventPricing("oktoberfest", "guest", "CCMOKT26"), "free");
    assert.equal(eventPaymentStatus("oktoberfest", "guest", "CCMOKT26"), "complimentary");
    assert.match(eventRegistrationFormType("oktoberfest", "guest", "CCMOKT26"), /CCMOKT26/);
  });

  it("makes Tent or Treat business tent spaces purchaseable at deal pricing ($50 / $75) with original prices ($150 / $250)", () => {
    assert.deepEqual(allowedPathsForEvent("tent-or-treat"), ["attendee", "sponsor"]);
    assert.equal(isPaidEventPath("tent-or-treat", "attendee"), false);
    assert.equal(isPaidEventPath("tent-or-treat", "sponsor"), true);
    // Standard space: $50 deal price, $150 original price
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor"), 5000);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "standard"), 5000);
    assert.equal(TENT_SPACE_OPTIONS.standard.priceCents, 5000);
    assert.equal(TENT_SPACE_OPTIONS.standard.priceLabel, "$50");
    assert.equal(TENT_SPACE_OPTIONS.standard.originalPriceCents, 15000);
    assert.equal(TENT_SPACE_OPTIONS.standard.originalPriceLabel, "$150");
    assert.equal(tentSpaceOriginalPriceLabel("standard"), "$150");
    // Larger space: $75 deal price, $250 original price
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "larger"), 7500);
    assert.equal(TENT_SPACE_OPTIONS.larger.priceCents, 7500);
    assert.equal(TENT_SPACE_OPTIONS.larger.priceLabel, "$75");
    assert.equal(TENT_SPACE_OPTIONS.larger.originalPriceCents, 25000);
    assert.equal(TENT_SPACE_OPTIONS.larger.originalPriceLabel, "$250");
    assert.equal(tentSpaceOriginalPriceLabel("larger"), "$250");
    // Food vendor / truck: $75 deal price, $250 original price
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "food-vendor"), 7500);
    assert.equal(TENT_SPACE_OPTIONS["food-vendor"].priceCents, 7500);
    assert.equal(TENT_SPACE_OPTIONS["food-vendor"].priceLabel, "$75");
    assert.equal(TENT_SPACE_OPTIONS["food-vendor"].originalPriceCents, 25000);
    assert.equal(TENT_SPACE_OPTIONS["food-vendor"].originalPriceLabel, "$250");
    assert.equal(tentSpaceOriginalPriceLabel("food-vendor"), "$250");
    // Confirmation copy mentions setup time and location
    assert.match(eventConfirmationCopy("tent-or-treat", "sponsor"), /tent space registration/i);
    assert.match(eventConfirmationCopy("tent-or-treat", "sponsor"), /12:30 PM to 2:00 PM/i);
  });

  it("grants complimentary ($0) Standard Space with CCMTENT26 and removes old CCMTOT26 code", () => {
    assert.equal(TENT_OR_TREAT_PROMO_CODE, "CCMTENT26");
    assert.equal(tentPromoCodeMatches("CCMTENT26"), true);
    assert.equal(tentPromoCodeMatches("  ccmtent26 "), true);
    assert.equal(tentPromoCodeMatches(""), false);
    assert.equal(tentPromoCodeMatches("CCMTOT26"), false);
    assert.equal(tentPromoCodeMatches("CCMTENT27"), false);
    assert.equal(tentPromoCodeMatches("CCMTENT26extra"), false);

    // Without code or with invalid/old code, deal prices ($50 / $75) apply
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "standard", ""), 5000);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "standard", "CCMTOT26"), 5000);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "larger", "CCMTOT26"), 7500);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "food-vendor"), 7500);

    // With CCMTENT26, Standard Space is complimentary ($0), while Larger / Food Vendor remain $75
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "standard", "CCMTENT26"), 0);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "standard", " ccmtent26 "), 0);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "larger", "CCMTENT26"), 7500);
    assert.equal(eventCheckoutAmountCents("tent-or-treat", "sponsor", 1, "food-vendor", "CCMTENT26"), 7500);

    assert.equal(isPaidEventPath("tent-or-treat", "sponsor", "", "standard"), true);
    assert.equal(isPaidEventPath("tent-or-treat", "sponsor", "CCMTOT26", "standard"), true);
    assert.equal(isPaidEventPath("tent-or-treat", "sponsor", "CCMTENT26", "standard"), false);
    assert.equal(isPaidEventPath("tent-or-treat", "sponsor", "CCMTENT26", "larger"), true);
    assert.equal(isPaidEventPath("tent-or-treat", "sponsor", "CCMTENT26", "food-vendor"), true);

    assert.equal(eventPricing("tent-or-treat", "sponsor", "CCMTENT26", "standard"), "free");
    assert.equal(eventPaymentStatus("tent-or-treat", "sponsor", "CCMTENT26", "standard"), "complimentary");
    assert.match(eventRegistrationFormType("tent-or-treat", "sponsor", "CCMTENT26", "standard"), /CCMTENT26/);

    assert.equal(tentSpaceChargeLabel("standard", ""), "$50");
    assert.equal(tentSpaceChargeLabel("larger", "wrong"), "$75");
    assert.equal(tentSpaceChargeLabel("food-vendor", "wrong"), "$75");
    assert.equal(tentSpaceChargeLabel("standard", "CCMTENT26"), "$0");
    assert.equal(tentSpaceChargeLabel("larger", "CCMTENT26"), "$75");
    assert.equal(tentSpaceChargeLabel("food-vendor", "CCMTENT26"), "$75");
    assert.equal(eventCheckoutAmountCents("oktoberfest", "guest", 1, undefined, "CCMTENT26"), OKTOBERFEST_PRICE_CENTS);
  });

  it("moves events to Past the Chicago calendar day after they end", () => {
    const event = { date: "2026-09-14" };
    assert.equal(isPastEvent(event, new Date("2026-09-14T22:00:00-05:00")), false);
    assert.equal(isPastEvent(event, new Date("2026-09-15T00:30:00-05:00")), true);
    assert.equal(isPastEvent({ date: "2026-09-21" }, new Date("2026-09-21T18:00:00-05:00")), false);
    assert.match(chicagoCalendarDate(new Date("2026-09-21T10:00:00-05:00")), /^\d{4}-\d{2}-\d{2}$/);
  });

  it("validates registration payloads and requires a business name on the tent interest path", () => {
    const guest = validateEventRegistrationInput({
      eventId: "oktoberfest",
      path: "guest",
      name: "Jordan Hale",
      email: "jordan@example.com",
    });
    assert.equal(guest.ok, true);

    const plusRejected = validateEventRegistrationInput({
      eventId: "lunch-and-learn",
      path: "attendee",
      name: "Jordan Hale",
      email: "jordan@example.com",
      guests: "4+",
    });
    assert.equal(plusRejected.ok, false);

    const memberTooMany = validateEventRegistrationInput({
      eventId: "oktoberfest",
      path: "member",
      name: "Jordan Hale",
      email: "jordan@example.com",
      guests: "3",
    });
    assert.equal(memberTooMany.ok, false);

    const missingCompanion = validateEventRegistrationInput({
      eventId: "oktoberfest",
      path: "guest",
      name: "Jordan Hale",
      email: "jordan@example.com",
      guests: "2",
    });
    assert.equal(missingCompanion.ok, false);

    const paidParty = validateEventRegistrationInput({
      eventId: "oktoberfest",
      path: "guest",
      name: "Jordan Hale",
      email: "jordan@example.com",
      guests: "2",
      additionalGuests: [{ name: "Sam Hale", email: "sam@example.com", phone: "555-0100" }],
    });
    assert.equal(paidParty.ok, true);
    if (paidParty.ok) {
      assert.equal(paidParty.value.guests, "2");
      assert.equal(paidParty.value.additionalGuests[0].email, "sam@example.com");
    }

    const cancelledTent = validateEventRegistrationInput({
      eventId: "tent-or-treat",
      path: "sponsor",
      name: "Jordan Hale",
      email: "jordan@example.com",
      company: "Melissa Demo Partners",
    });
    assert.equal(cancelledTent.ok, false);

    const christmasMember = validateEventRegistrationInput({
      eventId: "christmas-networking",
      path: "member",
      name: "Jordan Hale",
      email: "jordan@example.com",
      company: "Melissa Demo Partners",
    });
    assert.equal(christmasMember.ok, true);
    if (christmasMember.ok) assert.equal(christmasMember.value.path, "member");
  });

  it("keeps Lunch & Learn free and marks tent business forms as interest", () => {
    assert.deepEqual(allowedPathsForEvent("lunch-and-learn"), ["attendee"]);
    assert.equal(isPaidEventPath("lunch-and-learn", "attendee"), false);
    assert.equal(eventSignupKind("sponsor"), "business_interest");
    assert.equal(eventSignupKind("attendee"), "attendance");
    assert.match(eventConfirmationCopy("lunch-and-learn", "attendee"), /complimentary/i);
    const csv = eventRegistrationCsvRows([
      {
        id: 1,
        eventId: "oktoberfest",
        eventTitle: "Oktoberfest Networking Night",
        path: "guest",
        kind: "attendance",
        name: "Guest Tester",
        email: "guest@example.com",
        phone: "",
        company: "",
        guests: "1",
        additionalGuests: [],
        notes: "",
        membershipStatus: "non_member",
        pricing: "paid",
        amountCents: 2000,
        paymentStatus: "paid",
        stripeSessionId: "cs_test",
        createdAt: "2026-09-21T12:00:00.000Z",
      },
    ]);
    assert.equal(EVENT_REGISTRATION_CSV_HEADERS.includes("Stripe session"), true);
    assert.equal(csv[0][10], "20.00");
  });

  it("calculates live guest counts and creates individual check-in roster rows", () => {
    const sampleRows = [
      {
        id: 1,
        eventId: "oktoberfest",
        eventTitle: "Oktoberfest Networking Night",
        path: "member",
        kind: "attendance" as const,
        name: "Alice Member",
        email: "alice@example.com",
        phone: "555-1111",
        company: "Alice Corp",
        guests: "2",
        additionalGuests: [{ name: "Bob Guest", email: "bob@example.com", phone: "555-2222" }],
        notes: "Excited to come",
        membershipStatus: "member" as const,
        pricing: "free" as const,
        amountCents: 0,
        paymentStatus: "complimentary" as const,
        stripeSessionId: "",
        createdAt: "2026-10-01T12:00:00.000Z",
      },
      {
        id: 2,
        eventId: "oktoberfest",
        eventTitle: "Oktoberfest Networking Night",
        path: "guest",
        kind: "attendance" as const,
        name: "Charlie Nonmember",
        email: "charlie@example.com",
        phone: "555-3333",
        company: "Charlie LLC",
        guests: "3",
        additionalGuests: [
          { name: "Dave Guest", email: "dave@example.com", phone: "" },
          { name: "Eve Guest", email: "eve@example.com", phone: "" },
        ],
        notes: "",
        membershipStatus: "non_member" as const,
        pricing: "paid" as const,
        amountCents: 6000,
        paymentStatus: "paid" as const,
        stripeSessionId: "cs_123",
        createdAt: "2026-10-02T14:00:00.000Z",
      },
      {
        id: 3,
        eventId: "tent-or-treat",
        eventTitle: "Community Tent-or-Treat",
        path: "sponsor",
        kind: "business_interest" as const,
        name: "Fiona Vendor",
        email: "fiona@example.com",
        phone: "555-4444",
        company: "Fiona Treats",
        guests: "1",
        additionalGuests: [],
        notes: "Want a double tent",
        membershipStatus: "non_member" as const,
        pricing: "free" as const,
        amountCents: 0,
        paymentStatus: "complimentary" as const,
        stripeSessionId: "",
        createdAt: "2026-10-03T09:00:00.000Z",
      },
    ];

    const stats = calculateEventRegistrationsSummary(sampleRows);
    assert.equal(stats.totalSignups, 3);
    // 2 (Alice party) + 3 (Charlie party) + 1 (Fiona) = 6 total headcount
    assert.equal(stats.totalGuests, 6);
    assert.equal(stats.memberSignups, 1);
    assert.equal(stats.memberGuests, 2);
    assert.equal(stats.nonMemberSignups, 2);
    assert.equal(stats.nonMemberGuests, 4);
    assert.equal(stats.paidSignups, 1);
    assert.equal(stats.paidGuests, 3);
    assert.equal(stats.businessInterestSignups, 1);
    assert.equal(stats.totalAmountCents, 6000);

    const roster = eventCheckinRosterCsvRows(sampleRows);
    // Row 1 primary + 1 companion + Row 2 primary + 2 companions + Row 3 primary = 6 rows
    assert.equal(roster.length, 6);
    assert.equal(roster[0][2], "Alice Member");
    assert.equal(roster[0][5], "Primary Registrant");
    assert.equal(roster[1][2], "Bob Guest");
    assert.equal(roster[1][5], "Companion (Guest 2)");
    assert.equal(roster[2][2], "Charlie Nonmember");
    assert.equal(roster[3][2], "Dave Guest");
    assert.equal(roster[4][2], "Eve Guest");
    assert.equal(roster[5][2], "Fiona Vendor");
  });

  it("prices New Year Networking Night at $5 per non-member, with a member and one guest free", () => {
    const id = "new-year-networking";
    assert.equal(getSiteEvent("new-year-networking-night")?.id, id);
    assert.equal(getSiteEvent(id)?.date, "2027-01-11");
    assert.deepEqual(allowedPathsForEvent(id), ["member", "guest"]);
    assert.deepEqual(partySizeOptions(id, "member"), [1, 2]);
    assert.deepEqual(partySizeOptions(id, "guest"), [1, 2, 3, 4]);
    assert.equal(NEW_YEAR_NETWORKING_PRICE_CENTS, 500);
    assert.equal(eventCheckoutAmountCents(id, "guest", 1), 500);
    assert.equal(eventCheckoutAmountCents(id, "guest", 4), 2000);
    assert.equal(guestTicketPriceLabel(3, undefined, id), "$15");
    assert.equal(eventCheckoutAmountCents(id, "member", 1), 0);
    assert.equal(eventCheckoutAmountCents(id, "member", 2), 0);
    // Coupons from earlier events do not apply.
    assert.equal(isPaidEventPath(id, "guest", "VIPTIX"), true);

    const five = validateEventRegistrationInput({
      eventId: id, path: "guest", name: "A", email: "a@example.com", guests: "5",
    });
    assert.equal(five.ok, false);
  });

  it("labels member sign-ups that are not on the member list in exports", () => {
    const row = {
      id: 1, eventId: "new-year-networking", eventTitle: "New Year", path: "member", kind: "attendance" as const,
      name: "A", email: "a@example.com", phone: "", company: "", guests: "1", additionalGuests: [], notes: "",
      membershipStatus: "member" as const, memberUnverified: true, pricing: "free" as const, amountCents: 0,
      paymentStatus: "complimentary" as const, stripeSessionId: "", createdAt: "",
    };
    assert.ok(eventRegistrationCsvRows([row])[0].includes("member (not on member list)"));
    assert.ok(eventCheckinRosterCsvRows([row])[0].includes("Member (not on member list)"));
    assert.ok(eventRegistrationCsvRows([{ ...row, memberUnverified: false }])[0].includes("member"));
  });

  it("filters out past events and returns at most the next 3 upcoming events chronologically", () => {
    const items = siteEventsAsItems();
    // On Oct 20, 2026, Oct 12 Lunch & Learn is past; the next 3 are Oct 26 Oktoberfest, Nov 16 Pack with Purpose, and Nov 27 Cardinal Christmas
    const oct20 = new Date("2026-10-20T12:00:00-05:00");
    const nextOnOct20 = getNextUpcomingEvents(items, 3, oct20);
    assert.deepEqual(
      nextOnOct20.map((e) => e.id),
      ["evt-oktoberfest", "evt-pack-with-purpose", "evt-cardinal-christmas"],
    );

    // After Oct 26 passes (e.g. Oct 28), the next 3 are Nov 16 Pack with Purpose, Nov 27 Cardinal Christmas, and Nov 30 Christmas Networking Night
    const oct28 = new Date("2026-10-28T12:00:00-05:00");
    assert.deepEqual(
      getNextUpcomingEvents(items, 3, oct28).map((e) => e.id),
      ["evt-pack-with-purpose", "evt-cardinal-christmas", "evt-christmas-networking"],
    );

    // On Nov 29, 2026 (during Cardinal Christmas), Cardinal Christmas stays upcoming via endDate 2026-12-31 alongside Nov 30 Christmas Networking Night and Dec 18 Christmas Toy Drive
    const nov29 = new Date("2026-11-29T12:00:00-06:00");
    assert.deepEqual(
      getNextUpcomingEvents(items, 3, nov29).map((e) => e.id),
      ["evt-cardinal-christmas", "evt-christmas-networking", "evt-christmas-toy-drive"],
    );

    // On Dec 25, 2026, Cardinal Christmas is still upcoming until Dec 31, 2026, then moves to past on Jan 1, 2027
    const dec25 = new Date("2026-12-25T12:00:00-06:00");
    assert.deepEqual(
      getNextUpcomingEvents(items, 3, dec25).map((e) => e.id),
      ["evt-cardinal-christmas", "evt-new-year-networking"],
    );
    const jan01 = new Date("2027-01-01T12:00:00-06:00");
    assert.deepEqual(
      getNextUpcomingEvents(items, 3, jan01).map((e) => e.id),
      ["evt-new-year-networking"],
    );
    const jan12 = new Date("2027-01-12T12:00:00-06:00");
    assert.deepEqual(getNextUpcomingEvents(items, 3, jan12), []);

    // When additional upcoming events exist, only the next 3 in chronological order are returned
    const withMore = [
      ...items,
      { ...items[0], id: "evt-dec", date: "2026-12-10", title: "December Mixer" },
      { ...items[0], id: "evt-nov-early", date: "2026-11-05", title: "Early November Mixer" },
    ];
    const nextThree = getNextUpcomingEvents(withMore, 3, oct20);
    assert.deepEqual(
      nextThree.map((e) => e.id),
      ["evt-oktoberfest", "evt-nov-early", "evt-pack-with-purpose"],
    );
    assert.equal(getUpcomingEvents(withMore, oct20).length, 8);
    assert.equal(resolveSiteEventForItem(nextOnOct20[0])?.id, "oktoberfest");
    assert.equal(resolveSiteEventForItem(nextOnOct20[1])?.id, "pack-with-purpose");
    assert.equal(resolveSiteEventForItem(nextOnOct20[2])?.id, "cardinal-christmas");
    assert.equal(formatEventDateLabel("2026-10-26"), "Monday, October 26, 2026");
    assert.equal(formatEventDateLabel("2026-12-18"), "Friday, December 18, 2026");
  });

  it("validates the full Melissa Cardinal Christmas long registration form and formats email/CSV details", () => {
    assert.deepEqual(allowedPathsForEvent("cardinal-christmas"), ["participant", "attendee"]);
    assert.equal(isPaidEventPath("cardinal-christmas", "participant"), false);

    // Rejects when required program commitments are incomplete
    const incomplete = validateEventRegistrationInput({
      eventId: "cardinal-christmas",
      path: "participant",
      cardinalChristmas: {
        organizationName: "Melissa Mercantile",
        contactPerson: "Sarah Jenkins",
        displayAddress: "1200 Central St, Melissa, TX 75454",
        phone: "(972) 555-0144",
        email: "sarah@melissamercantile.com",
        participantTypes: ["Retail Business"],
        displayTypes: ["Storefront Window Display"],
        programCommitments: [CARDINAL_PROGRAM_COMMITMENTS[0]],
        authorizedName: "Sarah Jenkins",
        signature: "Sarah Jenkins",
        signatureDate: "2026-11-29",
      },
    });
    assert.equal(incomplete.ok, false);
    if (!incomplete.ok) {
      assert.match(incomplete.error, /8 Program Commitment/i);
    }

    // Accepts complete Cardinal Christmas submission
    const valid = validateEventRegistrationInput({
      eventId: "cardinal-christmas",
      path: "participant",
      cardinalChristmas: {
        organizationName: "Melissa Mercantile",
        contactPerson: "Sarah Jenkins",
        displayAddress: "1200 Central St, Melissa, TX 75454",
        phone: "(972) 555-0144",
        email: "Sarah@MelissaMercantile.com",
        websiteOrSocial: "@melissamercantile",
        participantTypes: ["Retail Business"],
        cardinalName: "Charlie Cardinal",
        cardinalTheme: "Hometown Candy Shoppe",
        cardinalDescription: "Charlie is perched beside vintage peppermint jars.",
        displayTypes: ["Storefront Window Display", "Christmas Light Display"],
        cardinalAttributes: ["Easy to spot", "Incorporated into our business theme"],
        scavengerQuestion: "What is Charlie Cardinal holding?",
        scavengerAnswer: "Candy Cane",
        storeHours: {
          monday: "10am - 6pm",
          tuesday: "10am - 6pm",
          wednesday: "10am - 6pm",
          thursday: "10am - 6pm",
          friday: "10am - 8pm",
          saturday: "10am - 8pm",
          sunday: "Closed",
        },
        viewableAfterHours: true,
        competitionCategories: [
          "Cardinal’s Choice Award – Best Overall Display",
          "Best Business Theme – Best Integration of Business/Product",
        ],
        programCommitments: [...CARDINAL_PROGRAM_COMMITMENTS],
        optionalParticipation: ["Being a Presenting Sponsor - $2,500", "Hosting a special Cardinal Christmas activity"],
        prizeOrSponsorshipDonation: "$50 gift basket",
        authorizedName: "Sarah Jenkins",
        signature: "Sarah Jenkins",
        signatureDate: "2026-11-29",
      },
    });
    assert.equal(valid.ok, true);
    if (valid.ok) {
      assert.equal(valid.value.eventId, "cardinal-christmas");
      assert.equal(valid.value.name, "Sarah Jenkins");
      assert.equal(valid.value.company, "Melissa Mercantile");
      assert.equal(valid.value.email, "sarah@melissamercantile.com");
      assert.equal(valid.value.cardinalChristmas?.cardinalName, "Charlie Cardinal");
      assert.match(valid.value.notes, /Charlie Cardinal/);
      assert.match(valid.value.notes, /Candy Cane/);
      assert.match(
        eventRegistrationFormType(
          "cardinal-christmas",
          "participant",
          undefined,
          undefined,
          valid.value.cardinalChristmas,
        ),
        /Presenting Sponsor Interest/,
      );
      const emailDetails = formatCardinalChristmasEmailDetails(valid.value.cardinalChristmas!);
      assert.equal(emailDetails["Name of Your Cardinal"], "Charlie Cardinal");
      assert.equal(emailDetails["Scavenger Hunt Answer"], "Candy Cane");
      assert.equal(emailDetails["Viewable Outside After Hours"], "Yes");
    }
  });
});
