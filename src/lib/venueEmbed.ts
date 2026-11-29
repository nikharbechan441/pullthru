/**
 * Safe HTML-escaped venue embed snippet builder for /for-venues.
 * Prevents HTML injection / comment breakout (`-->`) and clamps numeric inputs.
 */

export function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeHtmlComment(raw: string): string {
  return String(raw)
    .replace(/<!--/g, "")
    .replace(/-->/g, "")
    .replace(/--/g, "-")
    .replace(/[<>]/g, "")
    .trim();
}

export function clampVenuePrice(price: number): number {
  if (!Number.isFinite(price)) return 100;
  return Math.min(100_000, Math.max(0, Math.round(price)));
}

export function clampVenueSpots(spots: number): number {
  if (!Number.isFinite(spots)) return 10;
  return Math.min(500, Math.max(2, Math.round(spots)));
}

export function buildVenueEmbedSnippet(
  venueName: string,
  price: number,
  spots: number
): string {
  const trimmed = String(venueName || "").trim();
  const isDefaultPlaceholder = !trimmed || /^your venue$/i.test(trimmed);
  const safePrice = clampVenuePrice(price);
  const safeSpots = clampVenueSpots(spots);
  const urlVenue = isDefaultPlaceholder ? "Your Venue" : trimmed;

  const commentVenue = isDefaultPlaceholder
    ? "Your Venue"
    : sanitizeHtmlComment(trimmed) || "Your Venue";

  const headingPhrase = isDefaultPlaceholder
    ? "Splitting your group booking?"
    : `Splitting your ${escapeHtml(trimmed)} booking with a group?`;

  const prefilledUrl = `https://pullthru.co.za/create?venue=${encodeURIComponent(
    urlVenue
  )}&price=${safePrice}&spots=${safeSpots}`;

  return `<!-- PullThru Group Deposit Split Helper for ${commentVenue} -->
<div style="margin:16px 0;padding:14px 18px;border:1px solid #007749;border-radius:12px;background:#FAF8F5;font-family:system-ui,-apple-system,sans-serif;font-size:14px;color:#0F172A;">
  <strong>${headingPhrase}</strong> Collect everyone's R${safePrice} share on WhatsApp in 15 seconds via Direct PayShap, Capitec PayMe, or EFT (R0 Guest Fee) using <a href="${escapeHtml(prefilledUrl)}" target="_blank" rel="noopener noreferrer" style="color:#007749;font-weight:700;text-decoration:underline;">PullThru South Africa (Free WhatsApp Group Kitty Link)</a>.
</div>`;
}
