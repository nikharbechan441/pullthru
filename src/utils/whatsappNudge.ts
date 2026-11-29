export type NudgeTone = "sa_roast" | "direct" | "final_call";

export interface GroupNudgeParams {
  eventTitle: string;
  venue: string;
  priceZar: number;
  unpaidNames: string[];
  eventUrl: string;
  cutoffTime?: string;
}

export function buildGroupNudgeMessage(
  tone: NudgeTone,
  params: GroupNudgeParams
): string {
  const names = params.unpaidNames.filter(Boolean);
  const nameList = names.length > 0 ? names.join(", ") : "outstanding squad";
  const count = names.length;
  const priceLabel = `R${Math.round(params.priceZar)}`;
  const venueLabel = params.venue?.trim() || "the venue";

  if (tone === "sa_roast") {
    return (
      `Eish gents 😂 ${count} spot${count === 1 ? "" : "s"} still unpaid for ${params.eventTitle} at ${venueLabel}.\n` +
      `Waiting on: ${nameList} (${priceLabel} pp).\n` +
      `PayShap or EFT straight to me here before we open spots to subs 👉 ${params.eventUrl}`
    );
  }

  if (tone === "final_call") {
    const cutoff = params.cutoffTime?.trim() || "tonight";
    return (
      `Final call for ${params.eventTitle} (${venueLabel}) ⏰\n` +
      `Unpaid (${count}): ${nameList} — ${priceLabel} pp.\n` +
      `Please lock in via PayShap/EFT by ${cutoff} or we'll release the spot to standby: ${params.eventUrl}`
    );
  }

  // "direct"
  return (
    `Quick reminder for ${params.eventTitle} (${venueLabel}):\n` +
    `${count} unpaid (${nameList}) — ${priceLabel} pp.\n` +
    `Bank/PayShap details & roll-call link: ${params.eventUrl}`
  );
}

export function openWhatsAppShare(message: string, phoneE164?: string): void {
  if (typeof window === "undefined") return;
  const encoded = encodeURIComponent(message);
  const digits = phoneE164 ? phoneE164.replace(/\D/g, "") : "";
  const url = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
