import { NextResponse } from "next/server";
import { findExistingEventRegistration, isActiveDirectoryMemberEmail } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { getCheckoutOrigin, truncateMeta } from "@/lib/site";
import { isValidEmail } from "@/lib/html";
import {
  TENT_OR_TREAT_PROMO_CODE,
  chargesEachNonMember,
  countNonMembers,
  getSiteEvent,
  getTentSpaceOption,
  isPaidEventPath,
  mixerTicketPriceCents,
  mixerTicketPriceLabel,
  tentPromoCodeMatches,
  tentSpaceChargeCents,
  tentSpaceChargeLabel,
  validateEventRegistrationInput,
} from "@/lib/site-events";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const parsed = validateEventRegistrationInput({ ...body, path: body.path || "guest" });
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const { eventId, name, email, phone, company, guests, additionalGuests, notes, spaceOption } = parsed.value;
    let path = parsed.value.path;
    let ticketCount = Number(guests) || 1;
    const rawPromo = body.promoCode ?? body.couponCode;
    const perPerson = chargesEachNonMember(eventId);
    if (!perPerson && !isPaidEventPath(eventId, path, rawPromo, spaceOption)) {
      return NextResponse.json({ error: "This registration path does not use checkout." }, { status: 400 });
    }

    const event = getSiteEvent(eventId);
    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    if (perPerson) {
      const primaryIsMember = await isActiveDirectoryMemberEmail(email);
      if (path === "member" && !primaryIsMember) {
        return NextResponse.json(
          {
            error: `We could not match that email to an active membership. Use the email on your membership, or continue as a non-member (${mixerTicketPriceLabel(eventId)}).`,
            needsPayment: true,
          },
          { status: 403 }
        );
      }
      path = primaryIsMember ? "member" : "guest";

      if (await findExistingEventRegistration(eventId, email)) {
        return NextResponse.json(
          {
            error: `This email (${email}) is already registered for ${event.title}! If you need to update your registration, please contact us at info@communitycommercemelissa.org.`,
            alreadyRegistered: true,
          },
          { status: 409 }
        );
      }

      ticketCount = await countNonMembers(
        [email, ...additionalGuests.map((guest) => guest.email)],
        isActiveDirectoryMemberEmail,
      );
      if (ticketCount === 0) {
        // Everyone is a member, so the client registers without checkout.
        return NextResponse.json({ free: true });
      }
    }

    let stripe;
    try {
      stripe = getStripe();
    } catch {
      return NextResponse.json(
        { error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to continue." },
        { status: 500 }
      );
    }

    const origin = getCheckoutOrigin(request);
    const isTentSpace = eventId === "tent-or-treat" && path === "sponsor";
    const selectedTentSpace = isTentSpace ? getTentSpaceOption(spaceOption) : undefined;
    const promoApplied = isTentSpace && tentPromoCodeMatches(rawPromo);
    const tentChargeCents = selectedTentSpace
      ? tentSpaceChargeCents(selectedTentSpace.id, rawPromo)
      : 0;

    const lineItems = isTentSpace && selectedTentSpace
      ? [
          {
            price_data: {
              currency: "usd",
              unit_amount: tentChargeCents,
              product_data: {
                name: `${event.title} — ${selectedTentSpace.name}`,
                description: `${selectedTentSpace.description} Setup: Saturday, Oct 31, 2026, 12:30 PM - 2:00 PM at Melissa Lake Park.`,
                images: [`${origin}/events/community-tent-or-treat.png`],
              },
            },
            quantity: 1,
          },
        ]
      : [
          {
            price_data: {
              currency: "usd",
              unit_amount: mixerTicketPriceCents(eventId),
              product_data: {
                name: `${event.title} — ${perPerson ? "non-member" : "guest"} ticket`,
                description: perPerson
                  ? `New Year's special: ${mixerTicketPriceLabel(eventId)} per non-member (regularly $20). Members are free with a matching membership email.`
                  : "Non-member admission, $20 per guest including yourself. Members register free with a matching membership email.",
                images: [`${origin}/ccm-logo-transparent.png`],
              },
            },
            quantity: ticketCount,
          },
        ];

    const sessionMetadata: Record<string, string> = {
      type: "event",
      eventId,
      path,
      name: truncateMeta(name, 200),
      email: truncateMeta(email, 200),
      phone: truncateMeta(phone, 50),
      company: truncateMeta(company, 200),
      guests: truncateMeta(guests, 20),
      notes: truncateMeta(notes, 450),
    };

    if (isTentSpace && selectedTentSpace) {
      sessionMetadata.spaceOption = selectedTentSpace.id;
      sessionMetadata.spaceName = truncateMeta(selectedTentSpace.name, 100);
      sessionMetadata.listPrice = selectedTentSpace.originalPriceLabel;
      sessionMetadata.spacePrice = tentSpaceChargeLabel(selectedTentSpace.id, rawPromo);
      if (promoApplied) sessionMetadata.promoCode = TENT_OR_TREAT_PROMO_CODE;
    } else {
      sessionMetadata.guest2Name = truncateMeta(additionalGuests[0]?.name, 120);
      sessionMetadata.guest2Email = truncateMeta(additionalGuests[0]?.email, 200);
      sessionMetadata.guest2Phone = truncateMeta(additionalGuests[0]?.phone, 40);
      sessionMetadata.guest3Name = truncateMeta(additionalGuests[1]?.name, 120);
      sessionMetadata.guest3Email = truncateMeta(additionalGuests[1]?.email, 200);
      sessionMetadata.guest3Phone = truncateMeta(additionalGuests[1]?.phone, 40);
      sessionMetadata.guest4Name = truncateMeta(additionalGuests[2]?.name, 120);
      sessionMetadata.guest4Email = truncateMeta(additionalGuests[2]?.email, 200);
      sessionMetadata.guest4Phone = truncateMeta(additionalGuests[2]?.phone, 40);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: isValidEmail(email) ? email : undefined,
      line_items: lineItems,
      metadata: sessionMetadata,
      success_url: `${origin}${event.href}?registered=paid&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${event.href}?canceled=true`,
    });

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    console.error("Event checkout error:", error);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}
