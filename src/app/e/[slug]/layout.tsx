import type { Metadata } from "next";
import { getEventBySlug } from "@/lib/store";
import { formatZar } from "@/lib/fees";
import { formatSaEventDate } from "@/lib/dateFormat";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams?.slug || "";
  const data = slug ? await getEventBySlug(slug) : null;
  const event = data?.event;
  const rsvps = data?.rsvps || [];

  const confirmed = rsvps.filter(
    (r) =>
      r.status === "locked_paid" ||
      r.status === "cash_logged" ||
      r.status === "going_free"
  );
  const lockedSpots = confirmed.reduce((sum, r) => sum + (r.spots_locked || 1), 0);
  const totalRaisedZar = confirmed.reduce(
    (sum, r) => sum + (r.amount_contributed_zar || 0),
    0
  );

  const minTierPrice =
    event?.mode === "tiered" && Array.isArray(event.tiers) && event.tiers.length > 0
      ? Math.min(...event.tiers.map((t) => Number(t.price_zar) || 0))
      : event?.price_zar || 100;

  const baseTitle = event?.title || "PullThru — Group Event & Kitty";
  const priceTag =
    !event || event.mode === "free" || event.price_zar === 0
      ? "Free RSVP"
      : event.hide_amounts_on_wall
      ? "Dignity Pot"
      : event.mode === "pot"
      ? `From ${formatZar(event.min_pot_contribution_zar || 15)}`
      : event.mode === "tiered"
      ? `From ${formatZar(minTierPrice)}`
      : formatZar(event.price_zar);

  const lockedTag = event?.max_spots
    ? `${lockedSpots}/${event.max_spots} Locked`
    : `${lockedSpots} Locked`;

  const ogTitle = `🔥 ${lockedTag} • ${baseTitle} (${priceTag})`;
  const ogDescription =
    "Tap to claim your spot, see who's pulling through & Bring-'n-Bak list. R0 guest fees via PayShap.";

  return {
    title: `${baseTitle} — PullThru`,
    description: ogDescription,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: `https://pullthru.co.za/e/${slug}`,
      siteName: "PullThru",
      locale: "en_ZA",
      type: "website",
      images: [
        {
          url: "https://pullthru.co.za/og-card-1200x630.png",
          width: 1200,
          height: 630,
          type: "image/png",
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: ["https://pullthru.co.za/og-card-1200x630.png"],
    },
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
  };
}

export default function EventPrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
