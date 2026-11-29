/**
 * Shared South African event date formatting utility.
 *
 * Strictly detects ISO-8601 strings (e.g. `2026-12-04T17:00:00+02:00` or
 * `2026-11-02T13:27:36.355Z`) and renders deterministic human-readable
 * Africa/Johannesburg strings (e.g. `Fri, 4 Dec • 17:00` or `Fri, 4 Dec • 17:00 SAST`),
 * while leaving human strings (e.g. `Friday, 30 Oct • 19:00 SAST`) intact.
 */
const ISO_DATETIME_REGEX =
  /^\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/i;

const SA_SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-ZA", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Africa/Johannesburg",
});

const SA_TIME_FORMATTER = new Intl.DateTimeFormat("en-ZA", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Johannesburg",
});

export function isIsoEventDateString(raw: string | null | undefined): boolean {
  if (!raw) return false;
  return ISO_DATETIME_REGEX.test(raw.trim());
}

/**
 * Computes the next upcoming date for a target weekday (0=Sun .. 6=Sat) in Africa/Johannesburg.
 * Ensures seeded & fallback showcase cards always display upcoming SAST dates rather than stale months.
 */
export function getUpcomingSaEventDate(
  targetDayOfWeek: number,
  time24: string,
  options?: { stripSast?: boolean }
): string {
  const now = new Date();
  const saParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(now);

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const currentDay =
    weekdayMap[saParts.find((p) => p.type === "weekday")?.value || ""] ??
    now.getUTCDay();
  const deltaDays = (targetDayOfWeek - currentDay + 7) % 7 || 7;
  const targetUtc = new Date(now.getTime() + deltaDays * 86_400_000);

  const formattedParts = SA_SHORT_DATE_FORMATTER.formatToParts(targetUtc);
  const w = formattedParts.find((p) => p.type === "weekday")?.value || "";
  const d = formattedParts.find((p) => p.type === "day")?.value || "";
  const m = formattedParts.find((p) => p.type === "month")?.value || "";
  const datePart = [w ? `${w},` : "", d, m].filter(Boolean).join(" ").trim();
  const sastSuffix = options?.stripSast ? "" : " SAST";
  return `${datePart} • ${time24}${sastSuffix}`.trim();
}

const SA_WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};
const SA_WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const SA_MONTH_LABELS = [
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
] as const;

export function getRollingRelativeSaDate(
  targetDayOfWeek: number,
  time24: string,
  options?: { nextWeek?: boolean; stripSast?: boolean }
): string {
  const now = new Date();
  const saParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Johannesburg",
    weekday: "short",
  }).formatToParts(now);
  const currentDay =
    SA_WEEKDAY_MAP[saParts.find((p) => p.type === "weekday")?.value || ""] ??
    now.getUTCDay();
  const deltaDays = (targetDayOfWeek - currentDay + 7) % 7 || 7;
  const dayLabel = SA_WEEKDAY_LABELS[((targetDayOfWeek % 7) + 7) % 7];
  const prefix = options?.nextWeek
    ? `Next ${dayLabel}`
    : deltaDays === 1
    ? `Tomorrow`
    : `This ${dayLabel}`;
  const sastSuffix = options?.stripSast === false ? " SAST" : "";
  return `${prefix} • ${time24}${sastSuffix}`;
}

export function getRollingMonthPairLabel(): string {
  const now = new Date();
  const saParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);
  const year = Number(saParts.find((p) => p.type === "year")?.value || now.getUTCFullYear());
  const monthIdx = Math.max(
    0,
    Math.min(11, Number(saParts.find((p) => p.type === "month")?.value || now.getUTCMonth() + 1) - 1)
  );
  const nextMonthIdx = (monthIdx + 1) % 12;
  const displayYear = nextMonthIdx === 0 ? year + 1 : year;
  return `${SA_MONTH_LABELS[monthIdx]}/${SA_MONTH_LABELS[nextMonthIdx]} ${displayYear}`;
}

export function getCurrentSaMonthYear(): string {
  return new Intl.DateTimeFormat("en-ZA", {
    month: "short",
    year: "numeric",
    timeZone: "Africa/Johannesburg",
  }).format(new Date());
}

export function formatSaEventDate(
  raw: string | null | undefined,
  options?: { stripSast?: boolean; fallback?: string }
): string {
  const fallback = options?.fallback ?? "This Weekend • SAST";
  const trimmed = String(raw || "").trim();
  if (!trimmed) {
    return options?.stripSast
      ? fallback.replace(/\s*•?\s*SAST$/i, "").trim()
      : fallback;
  }

  if (isIsoEventDateString(trimmed)) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      // Format deterministically in Africa/Johannesburg regardless of server/ICU commas
      const parts = SA_SHORT_DATE_FORMATTER.formatToParts(parsed);
      const weekday = parts.find((p) => p.type === "weekday")?.value || "";
      const day = parts.find((p) => p.type === "day")?.value || "";
      const month = parts.find((p) => p.type === "month")?.value || "";
      const timeStr = SA_TIME_FORMATTER.format(parsed).replace(".", ":");

      const dateLabel = [weekday ? `${weekday},` : "", day, month]
        .filter(Boolean)
        .join(" ")
        .trim();

      // Date-only ISO string (`YYYY-MM-DD`) omits dummy 02:00 UTC->SAST offset
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return dateLabel || trimmed;
      }

      const sastSuffix = options?.stripSast ? "" : " SAST";
      return `${dateLabel} • ${timeStr}${sastSuffix}`.trim();
    }
  }

  return options?.stripSast
    ? trimmed.replace(/\s*(?:•\s*)?SAST$/i, "").trim()
    : trimmed;
}
