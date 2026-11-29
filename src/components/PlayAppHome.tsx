"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  Crown,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { formatZar } from "@/lib/fees";
import { getRollingMonthPairLabel } from "@/lib/dateFormat";

export interface PlayAppShowcaseEvent {
  slug: string;
  mode: string;
  modeLabel: string;
  category: string;
  title: string;
  hostName: string;
  eventDate: string;
  locationName: string;
  priceZar: number;
  spotsLocked: number;
  maxSpots: number | null;
}

interface PlayAppHomeProps {
  events: PlayAppShowcaseEvent[];
  quickTitle: string;
  setQuickTitle: (val: string) => void;
  quickSpots: number;
  setQuickSpots: (val: number) => void;
  quickPriceZar: number;
  setQuickPriceZar: (val: number) => void;
  quickHostName: string;
  setQuickHostName: (val: string) => void;
  quickHostPhone: string;
  setQuickHostPhone: (val: string) => void;
  quickWhenWhere: string;
  setQuickWhenWhere: (val: string) => void;
  quickPublishing: boolean;
  quickError: string | null;
  setQuickError: (val: string | null) => void;
  onQuickCreate: (e: React.FormEvent) => void;
}

interface SavedLocalEvent {
  slug: string;
  title: string;
  role: "host" | "guest";
}

function formatSlugLabel(slug: string): string {
  return slug
    .replace(/-[a-f0-9]{6}$/i, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function PlayAppHome({
  events,
  quickTitle,
  setQuickTitle,
  quickSpots,
  setQuickSpots,
  quickPriceZar,
  setQuickPriceZar,
  quickHostName,
  setQuickHostName,
  quickHostPhone,
  setQuickHostPhone,
  quickWhenWhere,
  setQuickWhenWhere,
  quickPublishing,
  quickError,
  setQuickError,
  onQuickCreate,
}: PlayAppHomeProps) {
  const [savedEvents, setSavedEvents] = useState<SavedLocalEvent[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const items: SavedLocalEvent[] = [];
      const seen = new Set<string>();
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (
          key.startsWith("pullthru_host_") &&
          key !== "pullthru_host_profile_v1" &&
          key !== "pullthru_host_token"
        ) {
          const s = key.replace("pullthru_host_", "").trim();
          if (s && !seen.has(s) && !s.startsWith("saturday-champions-cup-spitbraai-kuier-")) {
            seen.add(s);
            items.push({ slug: s, title: formatSlugLabel(s), role: "host" });
          }
        }
      }
      const rawUnlocked = localStorage.getItem("pullthru_unlocked_events");
      if (rawUnlocked) {
        const parsed = JSON.parse(rawUnlocked);
        if (Array.isArray(parsed)) {
          for (const rawSlug of parsed) {
            const s = String(rawSlug).trim();
            if (s && !seen.has(s) && !s.startsWith("saturday-champions-cup-spitbraai-kuier-")) {
              seen.add(s);
              items.push({ slug: s, title: formatSlugLabel(s), role: "guest" });
            }
          }
        }
      }
      setSavedEvents(items.slice(0, 6));
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-3.5 pt-3 pb-24 space-y-3.5 overflow-x-clip">
      {/* 1. Compact Native App Greeting Header (Fits instantly, zero web billboard bloat) */}
      <section className="flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
            PullThru Squad Hub
          </h1>
          <p className="text-[11px] font-medium text-[#475569] truncate">
            15-Second WhatsApp splits • R0 guest fees via PayShap
          </p>
        </div>
        <Link
          href="/create"
          onClick={() => triggerHaptic("light")}
          className="tap-tactile shrink-0 inline-flex items-center gap-1 rounded-full bg-[#007749]/10 border border-[#007749]/25 px-2.5 py-1 text-[11px] font-bold text-[#007749]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Full Setup</span>
        </Link>
      </section>

      {/* 2. Native Compact 15-Second Roll-Call Builder */}
      <form
        onSubmit={onQuickCreate}
        className="rounded-2xl border border-[#007749]/35 bg-white p-3.5 shadow-sm space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#007749] text-white text-[10px]">
              ⚡
            </span>
            <span>15-Second WhatsApp Roll-Call Builder</span>
          </span>
          <span className="text-[10px] font-bold text-[#007749] bg-[#007749]/10 px-2 py-0.5 rounded-full shrink-0">
            1–30 Free
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] p-0.5 text-[11px] font-extrabold">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("selection");
              setQuickPriceZar(0);
            }}
            className={`rounded-lg py-1.5 px-2 transition ${
              quickPriceZar === 0
                ? "bg-[#007749] text-white shadow-2xs"
                : "text-[#475569]"
            }`}
          >
            🎉 Free RSVP
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic("selection");
              setQuickPriceZar(quickPriceZar === 0 ? 100 : quickPriceZar);
            }}
            className={`rounded-lg py-1.5 px-2 transition ${
              quickPriceZar > 0
                ? "bg-[#007749] text-white shadow-2xs"
                : "text-[#475569]"
            }`}
          >
            💸 Paid Split (R15+)
          </button>
        </div>

        {/* Event Title */}
        <div>
          <input
            id="hero-quick-title"
            type="text"
            value={quickTitle}
            onChange={(e) => {
              setQuickTitle(e.target.value);
              if (quickError) setQuickError(null);
            }}
            placeholder="e.g. Dezemba Braai, Thursday Fives..."
            className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-3 py-2 text-sm font-semibold text-[#0F172A] placeholder-[#64748B] focus:border-[#007749] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Spots + Price Row */}
        <div className="grid grid-cols-12 gap-2 items-center">
          <div className="col-span-7 flex items-center gap-1">
            {[4, 10, 15, 30].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => {
                  triggerHaptic("selection");
                  setQuickSpots(cnt);
                }}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-extrabold transition ${
                  quickSpots === cnt
                    ? "border-[#007749] bg-[#007749] text-white"
                    : "border-[#E6E2D8] bg-[#FAF8F5] text-[#0F172A]"
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>

          <div className="col-span-5 relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-[#007749]">
              R
            </span>
            <input
              id="hero-quick-price"
              type="number"
              inputMode="numeric"
              min={0}
              max={5000}
              step={5}
              value={quickPriceZar}
              onChange={(e) => setQuickPriceZar(Math.max(0, Number(e.target.value)))}
              aria-label="Price per spot in Rand"
              className="w-full rounded-lg border border-[#E6E2D8] bg-[#FAF8F5] pl-6 pr-2 py-1.5 text-sm font-extrabold font-mono-num text-[#0F172A] focus:border-[#007749] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Host Name + Optional Phone / When */}
        <div className="grid grid-cols-2 gap-2">
          <input
            id="hero-quick-host"
            type="text"
            value={quickHostName}
            onChange={(e) => setQuickHostName(e.target.value)}
            placeholder="Your Name"
            aria-label="Your Name (Host)"
            className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#0F172A] placeholder-[#64748B] focus:border-[#007749] focus:bg-white focus:outline-none"
          />
          {quickPriceZar === 0 ? (
            <input
              id="hero-quick-whenwhere"
              type="text"
              value={quickWhenWhere}
              onChange={(e) => setQuickWhenWhere(e.target.value)}
              placeholder="Sat 14:00 • Venue"
              aria-label="When and Where"
              className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#0F172A] placeholder-[#64748B] focus:border-[#007749] focus:bg-white focus:outline-none"
            />
          ) : (
            <input
              id="hero-quick-phone"
              type="tel"
              inputMode="tel"
              value={quickHostPhone}
              onChange={(e) => setQuickHostPhone(e.target.value)}
              placeholder="PayShap # (Optional)"
              aria-label="PayShap / Cell Number (Optional)"
              className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-2.5 py-2 text-xs font-mono-num font-semibold text-[#0F172A] placeholder-[#64748B] focus:border-[#007749] focus:bg-white focus:outline-none"
            />
          )}
        </div>

        {quickError && (
          <p className="text-[11px] font-bold text-rose-600">{quickError}</p>
        )}

        <button
          type="submit"
          disabled={quickPublishing}
          onClick={() => triggerHaptic("medium")}
          className="tap-tactile w-full inline-flex items-center justify-center gap-1.5 bg-[#007749] text-white px-4 py-2.5 rounded-xl text-xs font-extrabold hover:bg-[#005F3A] transition shadow-xs disabled:opacity-50"
        >
          <span>
            {quickPublishing ? "Creating Link..." : "Create & Share Link (15s)"}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* 3. Returning User Saved Squads (only when saved events exist on device) */}
      {savedEvents.length > 0 && (
        <section className="space-y-1.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#475569] px-0.5 flex items-center gap-1.5">
            <Crown className="h-3.5 w-3.5 text-[#007749]" />
            <span>Your Active Squads</span>
          </h2>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {savedEvents.map((item) => (
              <Link
                key={item.slug}
                href={`/e/${item.slug}`}
                onClick={() => triggerHaptic("selection")}
                className="tap-tactile shrink-0 rounded-xl border border-[#007749]/30 bg-white px-3 py-2 flex items-center gap-2 shadow-2xs max-w-[220px]"
              >
                <span className="text-[10px] font-bold uppercase text-[#007749] bg-[#007749]/10 px-1.5 py-0.5 rounded">
                  {item.role === "host" ? "Host" : "Pass"}
                </span>
                <span className="text-xs font-bold text-[#0F172A] truncate">
                  {item.title}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Compact 2x2 SA Tools Grid */}
      <section className="grid grid-cols-2 gap-2">
        <Link
          href="/braai-calculator"
          onClick={() => triggerHaptic("selection")}
          className="tap-tactile rounded-xl border border-[#E6E2D8] bg-white p-2.5 flex items-center gap-2.5 shadow-2xs"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <Utensils className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#0F172A] truncate">Braai Calc</p>
            <p className="text-[10px] text-[#475569] truncate">Meat, ice &amp; split</p>
          </div>
        </Link>
        <Link
          href="/split-bill"
          onClick={() => triggerHaptic("selection")}
          className="tap-tactile rounded-xl border border-[#E6E2D8] bg-white p-2.5 flex items-center gap-2.5 shadow-2xs"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#007749]">
            <Calculator className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#0F172A] truncate">Split Bill</p>
            <p className="text-[10px] text-[#475569] truncate">Table, tip &amp; trips</p>
          </div>
        </Link>
        <Link
          href="/5-a-side-and-padel"
          onClick={() => triggerHaptic("selection")}
          className="tap-tactile rounded-xl border border-[#E6E2D8] bg-white p-2.5 flex items-center gap-2.5 shadow-2xs"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Flame className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#0F172A] truncate">5-a-Side / Padel</p>
            <p className="text-[10px] text-[#475569] truncate">Weekly court splits</p>
          </div>
        </Link>
        <Link
          href="/help"
          onClick={() => triggerHaptic("selection")}
          className="tap-tactile rounded-xl border border-[#E6E2D8] bg-white p-2.5 flex items-center gap-2.5 shadow-2xs"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#007749]/10 text-[#007749]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#0F172A] truncate">Direct Pay FAQ</p>
            <p className="text-[10px] text-[#475569] truncate">Zero middleman</p>
          </div>
        </Link>
      </section>

      {/* 5. Compact Live SA Squads List (Fits within 3–4 seconds total scroll!) */}
      <section id="live-events" className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#475569] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#007749]" />
            <span>Live Interactive Demos</span>
          </h2>
          <span className="text-[10px] font-bold text-[#007749]">{getRollingMonthPairLabel()}</span>
        </div>

        <div className="rounded-2xl border border-[#E6E2D8] bg-white divide-y divide-[#E6E2D8] overflow-hidden shadow-2xs">
          {events.map((ev) => (
            <Link
              key={ev.slug}
              href={`/e/${ev.slug}`}
              onClick={() => triggerHaptic("selection")}
              className="tap-tactile flex items-center justify-between gap-2.5 px-3.5 py-2.5 hover:bg-[#FAF8F5] transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#007749] bg-[#007749]/10 px-1.5 py-0.5 rounded shrink-0">
                    {ev.category}
                  </span>
                  <span className="text-[10px] font-medium text-[#64748B] truncate">
                    {ev.eventDate}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] font-bold text-[#0F172A] truncate">
                  {ev.title}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <div className="text-right">
                  <span className="block font-mono-num text-xs font-extrabold text-[#0F172A]">
                    {ev.priceZar === 0 ? "Free" : formatZar(ev.priceZar)}
                  </span>
                  <span className="block font-mono-num text-[10px] font-bold text-[#007749]">
                    {ev.maxSpots ? `${ev.spotsLocked}/${ev.maxSpots} Locked` : `${ev.spotsLocked} Locked`}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Minimal App Trust Footer */}
      <footer className="pt-1 pb-2 text-center space-y-1.5">
        <p className="text-[11px] font-semibold text-[#475569] flex items-center justify-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-[#007749] shrink-0" />
          <span>Zero-Middleman Direct Pay • PayShap &amp; Capitec PayMe</span>
        </p>
        <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-[#64748B]">
          <Link href="/for-venues" className="hover:text-[#0F172A]">
            For Venues
          </Link>
          <Link href="/privacy" className="hover:text-[#0F172A]">
            Privacy (POPIA)
          </Link>
          <Link href="/terms" className="hover:text-[#0F172A]">
            Terms
          </Link>
        </div>
      </footer>
    </main>
  );
}
