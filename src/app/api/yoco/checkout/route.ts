import { NextRequest, NextResponse } from "next/server";
import { createYocoCheckout } from "@/lib/yoco";
import { getEventBySlug } from "@/lib/store";
import {
  enforceRateLimit,
  enforceSameOrigin,
  sanitizeErrorMessage,
} from "@/lib/security";

const APP_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://pullthru.co.za";

const HOST_PASS_TIERS: Record<
  string,
  { amountCents: number; passType: string; passLabel: string }
> = {
  r29: {
    amountCents: 2900,
    passType: "event",
    passLabel: "R29 Pro Event Pass (31–200+ Spots + CSV + Ad-Free)",
  },
  r79: {
    amountCents: 7900,
    passType: "club",
    passLabel: "R79/mo Organiser Club Pass (Unlimited Events + Weekly Clone)",
  },
  r790: {
    amountCents: 79000,
    passType: "club_annual",
    passLabel: "R790/yr Annual Organiser Club Pass",
  },
  r299: {
    amountCents: 29900,
    passType: "venue",
    passLabel: "R299/mo Venue Pro Pass (Automated Deposit & Multi-Court Hub)",
  },
  r2990: {
    amountCents: 299000,
    passType: "venue_annual",
    passLabel: "R2,990/yr Annual Venue Pro Pass",
  },
};

export async function POST(req: NextRequest) {
  try {
    const originErr = enforceSameOrigin(req);
    if (originErr) return originErr;

    const rateErr = enforceRateLimit(req, "yoco:checkout", 20, 60_000);
    if (rateErr) return rateErr;

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const {
      type = "rsvp", // Zero-Custody Pure SaaS: only "host_pass" is active
      slug,
      tierId, // "r29" | "r79" | "r790" | "r299" | "r2990"
      venueName,
    } = body;

    if (type !== "host_pass") {
      return NextResponse.json(
        {
          error:
            "Custodial guest card checkout is retired. Guests pay hosts directly via PayShap, Capitec PayMe, or Cash with R0.00 PullThru fees.",
          code: "CUSTODIAL_GUEST_CHECKOUT_RETIRED",
        },
        { status: 410 }
      );
    }

    const resolvedTierId = String(tierId || "r29").trim().toLowerCase();
    const tierConfig = HOST_PASS_TIERS[resolvedTierId];
    if (!tierConfig) {
      return NextResponse.json(
        { error: "Invalid pass tier selected." },
        { status: 400 }
      );
    }

    const cleanSlug = String(slug || "").trim();
    if (!cleanSlug) {
      return NextResponse.json(
        { error: "Event slug is required." },
        { status: 400 }
      );
    }

    const isVenueSignup = cleanSlug === "for-venues";
    if (!isVenueSignup) {
      const eventResult = await getEventBySlug(cleanSlug);
      if (!eventResult || !eventResult.event) {
        return NextResponse.json(
          { error: "Event not found." },
          { status: 404 }
        );
      }

      const event = eventResult.event;
      if (event.is_cancelled || !event.is_active) {
        return NextResponse.json(
          { error: "This event has been cancelled or closed by the host." },
          { status: 400 }
        );
      }
    }

    const baseRedirectPath = isVenueSignup
      ? "/for-venues"
      : `/e/${encodeURIComponent(cleanSlug)}`;
    const checkout = await createYocoCheckout({
      amountCents: tierConfig.amountCents,
      currency: "ZAR",
      cancelUrl: `${APP_BASE_URL}${baseRedirectPath}`,
      successUrl: `${APP_BASE_URL}${baseRedirectPath}?pass_unlocked=${encodeURIComponent(resolvedTierId)}&yoco_success=true`,
      failureUrl: `${APP_BASE_URL}${baseRedirectPath}?pass_error=payment_cancelled`,
      metadata: {
        type: "host_pass",
        slug: cleanSlug,
        tierId: resolvedTierId,
        passType: tierConfig.passType,
        passLabel: tierConfig.passLabel,
        ...(isVenueSignup && venueName
          ? { venueName: String(venueName).trim().slice(0, 80) }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      redirectUrl: checkout.redirectUrl,
      checkoutId: checkout.id,
      tierId: resolvedTierId,
      isMock: checkout.isMock,
    });
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, "Checkout error.") },
      { status: 500 }
    );
  }
}
