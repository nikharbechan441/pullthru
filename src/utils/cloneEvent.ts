export interface CloneableEventSource {
  title: string;
  venue: string;
  startDateIso?: string | null;
  priceZar: number;
  spotCap: number | null;
  enableFlakeCushion?: boolean;
  preset?: string;
  mode?: "fixed" | "pot" | "free" | "tiers";
  paymentDetails?: {
    hostName?: string;
    hostPhone?: string;
    bankName?: string;
    bankCode?: string;
    accountNumber?: string;
    payshapId?: string;
    capitecPayMeUrl?: string;
  };
  regularNames?: string[];
}

export interface CloneEventOptions {
  preloadRegulars?: boolean;
  now?: Date;
}

export interface ClonedGuestPlaceholder {
  name: string;
  status: "unpaid";
  source: "cloned_regular";
}

export interface ClonedEventDraft {
  title: string;
  venue: string;
  startDateIso: string;
  formattedDateLabel: string;
  shortButtonDateLabel: string;
  priceZar: number;
  spotCap: number | null;
  enableFlakeCushion: boolean;
  preset: string;
  mode: "fixed" | "pot" | "free" | "tiers";
  paymentDetails: CloneableEventSource["paymentDetails"];
  rsvps: ClonedGuestPlaceholder[];
}

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatNextWeekLabel(date: Date): string {
  const day = SHORT_DAYS[date.getDay()];
  const dayNum = date.getDate();
  const month = SHORT_MONTHS[date.getMonth()];
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${day}, ${dayNum} ${month} • ${hh}:${mm}`;
}

export function formatShortButtonDate(date: Date): string {
  const day = SHORT_DAYS[date.getDay()];
  const dayNum = date.getDate();
  const month = SHORT_MONTHS[date.getMonth()];
  return `${day} ${dayNum} ${month}`;
}

export function cloneEventForNextWeek(
  source: CloneableEventSource,
  options: CloneEventOptions = {}
): ClonedEventDraft {
  const now = options.now ? new Date(options.now.getTime()) : new Date();
  let baseDate: Date;

  if (source.startDateIso) {
    const parsed = new Date(source.startDateIso);
    baseDate = Number.isNaN(parsed.getTime()) ? new Date(now.getTime()) : parsed;
  } else {
    baseDate = new Date(now.getTime());
    baseDate.setHours(19, 0, 0, 0);
  }

  const nextDate = new Date(baseDate.getTime());
  // Always advance by at least 7 days and keep advancing +7 days until strictly in the future
  nextDate.setDate(nextDate.getDate() + 7);
  while (nextDate.getTime() <= now.getTime()) {
    nextDate.setDate(nextDate.getDate() + 7);
  }

  const rsvps: ClonedGuestPlaceholder[] =
    options.preloadRegulars && Array.isArray(source.regularNames)
      ? source.regularNames
          .map((n) => n.trim())
          .filter(Boolean)
          .map((name) => ({
            name,
            status: "unpaid" as const,
            source: "cloned_regular" as const,
          }))
      : [];

  return {
    title: source.title.trim(),
    venue: source.venue.trim(),
    startDateIso: nextDate.toISOString(),
    formattedDateLabel: formatNextWeekLabel(nextDate),
    shortButtonDateLabel: formatShortButtonDate(nextDate),
    priceZar: source.priceZar,
    spotCap: source.spotCap,
    enableFlakeCushion: Boolean(source.enableFlakeCushion),
    preset: source.preset || "fives",
    mode: source.mode || (source.priceZar > 0 ? "fixed" : "free"),
    paymentDetails: source.paymentDetails ? { ...source.paymentDetails } : undefined,
    rsvps,
  };
}
