import { NextResponse } from "next/server";
import {
  findExistingEventRegistration,
  isActiveDirectoryMemberEmail,
  saveContactToDb,
  saveEventRegistration,
} from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/html";
import { resolvePortalAuth } from "@/lib/member-portal-session";
import {
  formatCardinalChristmasEmailDetails,
  type CardinalChristmasFormDetails,
} from "@/lib/cardinal-christmas";
import {
  CHRISTMAS_NETWORKING_PROMO_CODE,
  OKTOBERFEST_PROMO_CODE,
  TENT_OR_TREAT_PROMO_CODE,
  chargesEachNonMember,
  christmasNetworkingPromoCodeMatches,
  countNonMembers,
  eventCheckoutAmountCents,
  eventConfirmationCopy,
  eventMembershipStatus,
  eventPaymentStatus,
  eventPricing,
  eventRegistrationFormType,
  getSiteEvent,
  getTentSpaceOption,
  isMemberGuestMixerEvent,
  isPaidEventPath,
  mixerTicketPriceLabel,
  oktoberfestPromoCodeMatches,
  tentPromoCodeMatches,
  validateEventRegistrationInput,
} from "@/lib/site-events";

export const dynamic = "force-dynamic";

async function notifyStaffAndGuest({
  eventTitle,
  pathLabel,
  formType,
  name,
  email,
  phone,
  company,
  guests,
  additionalGuests,
  notes,
  confirmation,
  cardinalChristmas,
}: {
  eventTitle: string;
  pathLabel: string;
  formType: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  guests: string;
  additionalGuests?: { name: string; email: string; phone: string }[];
  notes: string;
  confirmation: string;
  cardinalChristmas?: CardinalChristmasFormDetails;
}) {
  const details: Record<string, string> = cardinalChristmas
    ? {
        Event: eventTitle,
        Path: pathLabel,
        ...formatCardinalChristmasEmailDetails(cardinalChristmas),
      }
    : {
        Event: eventTitle,
        Path: pathLabel,
        Name: name,
        Email: email,
        Phone: phone || "N/A",
        "Business / Company": company || "N/A",
        Guests: guests,
        "Additional guests": additionalGuests?.length
          ? additionalGuests
              .map(
                (guest, index) =>
                  `Guest ${index + 2}: ${guest.name} <${guest.email}>${guest.phone ? ` ${guest.phone}` : ""}`,
              )
              .join("; ")
          : "None",
        Notes: notes || "None",
      };

  await saveContactToDb({
    email,
    formType,
    source: "In-house Event Registration",
    details,
  });

  const formatted = Object.entries(details)
    .map(
      ([key, val]) =>
        `<tr><td style="padding:6px 12px;font-weight:bold;border-bottom:1px solid #e2e8f0;vertical-align:top">${escapeHtml(key)}</td><td style="padding:6px 12px;border-bottom:1px solid #e2e8f0">${escapeHtml(val)}</td></tr>`,
    )
    .join("");

  const cardinalSummaryHtml = cardinalChristmas
    ? `
      <p><strong>Organization:</strong> ${escapeHtml(cardinalChristmas.organizationName)}<br/>
      <strong>Display Location:</strong> ${escapeHtml(cardinalChristmas.displayAddress)}${
        cardinalChristmas.cardinalName
          ? `<br/><strong>Cardinal Name:</strong> ${escapeHtml(cardinalChristmas.cardinalName)}`
          : ""
      }</p>
      <p>Program Guide &amp; Trail Details: <a href="https://communitycommercemelissa.org/events/cardinal-christmas/info">communitycommercemelissa.org/events/cardinal-christmas/info</a></p>
    `
    : "";

  await Promise.allSettled([
    sendEmail({
      to: "info@communitycommercemelissa.org",
      replyTo: email,
      subject: `${formType}: ${company || name}`,
      html: `<h2>${escapeHtml(formType)}</h2><table style="border-collapse:collapse;font-family:sans-serif;font-size:14px">${formatted}</table>`,
    }),
    sendEmail({
      to: email,
      replyTo: "info@communitycommercemelissa.org",
      subject: `You're registered — ${eventTitle}`,
      html: `
        <p>Hello ${escapeHtml(name)},</p>
        <p>${escapeHtml(confirmation)}</p>
        <p><strong>${escapeHtml(eventTitle)}</strong></p>
        ${cardinalSummaryHtml}
        <p>Questions? Reply to this email or write info@communitycommercemelissa.org.</p>
      `,
      text: `${confirmation} ${eventTitle}`,
    }),
  ]);
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const parsed = validateEventRegistrationInput(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const {
      eventId,
      path: requestedPath,
      name,
      email,
      phone,
      company,
      guests,
      additionalGuests,
      notes,
      spaceOption,
      cardinalChristmas,
    } = parsed.value;
    const event = getSiteEvent(eventId);
    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const perPerson = chargesEachNonMember(eventId);
    // On per-person events a member is free even if they picked the non-member option.
    const path =
      perPerson && requestedPath === "guest" && (await isActiveDirectoryMemberEmail(email))
        ? "member"
        : requestedPath;

    const rawPromo = body.promoCode ?? body.couponCode;
    if (isPaidEventPath(eventId, path, rawPromo, spaceOption)) {
      const checkoutMsg =
        eventId === "tent-or-treat"
          ? "Tent spaces are paid registrations ($50 - $75). Please continue through checkout."
          : `Non-member tickets for ${event.title} are ${mixerTicketPriceLabel(eventId)}. Continue through checkout.`;
      return NextResponse.json(
        { error: checkoutMsg },
        { status: 402 }
      );
    }

    const auth = await resolvePortalAuth(request);
    const signedInMatch = auth.status === "ok" && auth.member.email === email;
    const emailIsMember = signedInMatch || (await isActiveDirectoryMemberEmail(email));

    if (isMemberGuestMixerEvent(eventId) && path === "member" && !emailIsMember) {
      return NextResponse.json(
        {
          error:
            `We could not match that email to an active membership. Use the non-member ${mixerTicketPriceLabel(eventId)} checkout, or sign in to the member portal.`,
          needsPayment: true,
        },
        { status: 403 }
      );
    }

    if (perPerson) {
      const emails = [email, ...additionalGuests.map((guest) => guest.email)];
      if ((await countNonMembers(emails, isActiveDirectoryMemberEmail)) > 0) {
        return NextResponse.json(
          {
            error: `Non-member guests are ${mixerTicketPriceLabel(eventId)} each. Please continue through checkout.`,
          },
          { status: 402 }
        );
      }
    }

    const formType = eventRegistrationFormType(
      eventId,
      path,
      rawPromo,
      spaceOption,
      cardinalChristmas,
    );
    const confirmation = eventConfirmationCopy(eventId, path);
    const isComplimentaryTentStandard =
      eventId === "tent-or-treat" &&
      path === "sponsor" &&
      getTentSpaceOption(spaceOption).id === "standard" &&
      tentPromoCodeMatches(rawPromo);
    const isComplimentaryChristmasGuest =
      eventId === "christmas-networking" &&
      path === "guest" &&
      christmasNetworkingPromoCodeMatches(rawPromo);
    const isComplimentaryOktoberfestGuest =
      eventId === "oktoberfest" &&
      path === "guest" &&
      oktoberfestPromoCodeMatches(rawPromo);
    const pathLabel =
      eventId === "cardinal-christmas"
        ? "Cardinal Christmas Trail Location & Storefront Display"
        : path === "member"
          ? "Member (complimentary)"
          : path === "guest"
            ? isComplimentaryOktoberfestGuest
              ? `Guest (Complimentary — Coupon ${OKTOBERFEST_PROMO_CODE})`
              : isComplimentaryChristmasGuest
                ? `Guest (Complimentary — Coupon ${CHRISTMAS_NETWORKING_PROMO_CODE})`
                : "Guest ($20)"
            : path === "sponsor"
              ? isComplimentaryTentStandard
                ? `${getTentSpaceOption(spaceOption).name} (Complimentary — Code ${TENT_OR_TREAT_PROMO_CODE})`
                : "Business tent / sponsorship interest"
              : "General attendance";

    // Prevent duplicate registrations for free/complimentary events
    const existing = await findExistingEventRegistration(eventId, email);
    if (existing) {
      return NextResponse.json(
        {
          error: `This email (${email}) is already registered for ${event.title}! If you need to update ${
            eventId === "cardinal-christmas" ? "your display details or scavenger hunt question" : "your registration"
          }, please contact us at info@communitycommercemelissa.org.`,
          alreadyRegistered: true,
        },
        { status: 409 }
      );
    }

    await saveEventRegistration({
      eventId,
      path,
      email,
      name,
      phone,
      company,
      guests,
      notes,
      membershipStatus: eventMembershipStatus(path, emailIsMember),
      pricing: eventPricing(eventId, path, rawPromo, spaceOption),
      // Per-person events only get here when everyone in the party is a member.
      amountCents: perPerson
        ? 0
        : eventCheckoutAmountCents(eventId, path, Number(guests), spaceOption, rawPromo),
      paymentStatus: eventPaymentStatus(eventId, path, rawPromo, spaceOption),
      details: {
        phone,
        company,
        guests,
        additionalGuests,
        notes,
        pathLabel,
        ...(cardinalChristmas ? { cardinalChristmas } : {}),
        ...(spaceOption ? { spaceOption, spaceName: getTentSpaceOption(spaceOption).name } : {}),
        ...(isComplimentaryOktoberfestGuest ? { promoCode: OKTOBERFEST_PROMO_CODE } : {}),
        ...(isComplimentaryChristmasGuest ? { promoCode: CHRISTMAS_NETWORKING_PROMO_CODE } : {}),
        ...(isComplimentaryTentStandard ? { promoCode: TENT_OR_TREAT_PROMO_CODE } : {}),
      },
    });

    await notifyStaffAndGuest({
      eventTitle: event.title,
      pathLabel,
      formType,
      name,
      email,
      phone,
      company,
      guests,
      additionalGuests,
      notes,
      confirmation,
      cardinalChristmas,
    });

    return NextResponse.json({
      status: "registered",
      message: confirmation,
      eventId,
      path,
    });
  } catch (error) {
    console.error("Event registration error:", error);
    return NextResponse.json({ error: "Could not complete registration. Try again." }, { status: 500 });
  }
}
