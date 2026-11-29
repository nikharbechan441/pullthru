"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useIsPlayApp } from "@/lib/playTwa";
import {
  buildVenueEmbedSnippet,
  clampVenuePrice,
  clampVenueSpots,
} from "@/lib/venueEmbed";
import {
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  Clock,
  Users,
  Zap,
} from "lucide-react";

const VENUE_PRESETS = [
  {
    label: "⚽ 5-a-Side / Padel Club",
    name: "Fives Futbol / Padel Court",
    price: 110,
    spots: 10,
  },
  {
    label: "🎬 Private Cinema / Screening",
    name: "Private Cinema Screening & Pizza",
    price: 150,
    spots: 24,
  },
  {
    label: "🥾 Hiking / Adventure Club",
    name: "Weekend Trail Hike & Permit Split",
    price: 65,
    spots: 20,
  },
  {
    label: "🏆 Social Tournament / Quiz Bash",
    name: "Team Tournament Entry Table",
    price: 180,
    spots: 10,
  },
  {
    label: "🏎️ Go-Karting / Paintball",
    name: "Grand Prix Karting",
    price: 380,
    spots: 12,
  },
  {
    label: "💆‍♀️ Day Spa / Bridal Pamper",
    name: "Group Spa Morning",
    price: 650,
    spots: 10,
  },
  {
    label: "👨‍🍳 Cooking Class / Wine Tour",
    name: "Group Culinary & Tasting Session",
    price: 550,
    spots: 14,
  },
  {
    label: "⛺ Group Glamping / Safari Lodge",
    name: "Weekend Group Getaway",
    price: 1200,
    spots: 10,
  },
];

export default function ForVenuesPage() {
  const [venueName, setVenueName] = useState("");
  const [defaultPrice, setDefaultPrice] = useState(250);
  const [defaultSpots, setDefaultSpots] = useState(10);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const isPlayApp = useIsPlayApp();
  const [venuePassTier, setVenuePassTier] = useState<"r299" | "r2990">("r299");
  const [venueCheckoutLoading, setVenueCheckoutLoading] = useState(false);
  const [venueCheckoutError, setVenueCheckoutError] = useState<string | null>(null);

  const handleStartVenueProCheckout = async () => {
    setVenueCheckoutLoading(true);
    setVenueCheckoutError(null);
    try {
      const res = await fetch("/api/yoco/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "host_pass",
          slug: "for-venues",
          tierId: venuePassTier,
          venueName: cleanVenue,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.redirectUrl) {
        throw new Error(data?.error || "Could not start Venue Pro checkout.");
      }
      window.location.href = data.redirectUrl;
    } catch (err) {
      setVenueCheckoutLoading(false);
      setVenueCheckoutError(
        err instanceof Error ? err.message : "Could not launch Yoco checkout."
      );
    }
  };

  const cleanVenue = venueName.trim() || "Your Venue";
  const clampedPrice = clampVenuePrice(defaultPrice || 100);
  const clampedSpots = clampVenueSpots(defaultSpots || 10);
  const prefilledUrl = `https://pullthru.co.za/create?venue=${encodeURIComponent(
    cleanVenue
  )}&price=${clampedPrice}&spots=${clampedSpots}`;

  const htmlBadgeSnippet = buildVenueEmbedSnippet(
    venueName,
    clampedPrice,
    clampedSpots
  );

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(htmlBadgeSnippet);
      setCopiedEmbed(true);
      setTimeout(() => setCopiedEmbed(false), 2500);
    } catch {
      // ignore
    }
  };

  const quoteSnippetText = `💡 Splitting this booking with your group? Instead of chasing everyone on WhatsApp for EFTs, use this free 15-second link to collect R${Math.max(
    15,
    defaultPrice || 100
  )} per person from your ${Math.max(
    2,
    defaultSpots || 10
  )} guests via Direct PayShap or Capitec PayMe (R0 fee) so you can confirm your deposit on time:\n${prefilledUrl}`;

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(quoteSnippetText);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(prefilledUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF8F5] text-[#0F172A]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Hero */}
        <section className="rounded-3xl border border-[#E6E2D8] bg-white p-6 sm:p-10 shadow-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#007749]/25 bg-[#007749]/10 px-3.5 py-1 text-xs font-extrabold text-[#007749]">
            <Building2 className="h-3.5 w-3.5" />
            <span>For South African Venues, Clubs, Spas, Tours &amp; Lodges</span>
          </div>

          <h1 className="font-display mt-4 text-3xl sm:text-5xl font-black tracking-tight text-[#0F172A] leading-[1.1]">
            Stop Losing Provisional Group Bookings While the Organiser Chases Friends on WhatsApp.
          </h1>

          <p className="mt-4 max-w-3xl text-base sm:text-lg text-[#475569] leading-relaxed">
            When a customer enquires for 10 to 20 people—whether it&apos;s a birthday table, bachelor karting race, bridal shower spa morning, cooking class, or 5-a-side league—they hesitate to pay your full deposit out of their own pocket while waiting days for their friends to EFT them back.{" "}
            <strong className="text-[#0F172A]">
              PullThru helps your customer collect their group&apos;s money on WhatsApp in one afternoon, so they pay your single lump-sum invoice on time.
            </strong>
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#007749]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>R0 Commission Forever</span>
              </div>
              <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                Zero percentage commission on your bookings. Standard 1–30 spot guest split links are R0 free forever for both venues and players.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#007749]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>You Still Get 1 Lump-Sum Payment</span>
              </div>
              <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                Your accounts desk never reconciles 15 separate EFTs. The group organiser collects from their friends into their own bank account and pays your invoice once.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#007749]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>Zero POS or IT Integration</span>
              </div>
              <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                Nothing to install. Just paste a 2-line helper link into your standard group quote email or WhatsApp reply.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Quote Snippet Generator */}
        <section className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#E6E2D8] bg-white p-6 sm:p-8 shadow-xs">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB81C]/20 border border-[#FFB81C]/40 px-3 py-1 text-xs font-extrabold text-[#0F172A]">
              <Sparkles className="h-3.5 w-3.5 text-[#007749]" />
              <span>10-Second Bookings Desk Tool</span>
            </div>
            <h2 className="font-display mt-3 text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Generate Your Custom Venue Quote Snippet
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#475569]">
              Pick your venue type or type your business name below. Your bookings team can paste the generated PS into any group quote email or WhatsApp message.
            </p>

            {/* Quick Presets */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {VENUE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setVenueName(preset.name);
                    setDefaultPrice(preset.price);
                    setDefaultSpots(preset.spots);
                  }}
                  className="rounded-full border border-[#E6E2D8] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:border-[#007749] hover:bg-white transition cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="venue-name-input"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#475569] mb-1"
                >
                  Your Venue or Business Name
                </label>
                <input
                  id="venue-name-input"
                  type="text"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="e.g. Life Day Spa / Fives Futbol / Stir Crazy Cooking"
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-4 py-2.5 text-sm font-bold text-[#0F172A] focus:border-[#007749] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="venue-price-input"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#475569] mb-1"
                  >
                    Per-Person Share (ZAR)
                  </label>
                  <input
                    id="venue-price-input"
                    type="number"
                    min={15}
                    value={defaultPrice}
                    onChange={(e) => setDefaultPrice(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-4 py-2.5 font-mono-num text-sm font-bold text-[#0F172A] focus:border-[#007749] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="venue-spots-input"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#475569] mb-1"
                  >
                    Typical Group Size
                  </label>
                  <input
                    id="venue-spots-input"
                    type="number"
                    min={2}
                    max={200}
                    value={defaultSpots}
                    onChange={(e) => setDefaultSpots(Number(e.target.value) || 2)}
                    className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F5] px-4 py-2.5 font-mono-num text-sm font-bold text-[#0F172A] focus:border-[#007749] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Copyable Quote PS & Live Preview */}
          <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#007749]/30 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#007749]">
                Ready-to-Paste Quote PS (Email or WhatsApp)
              </span>
              <span className="font-mono-num rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#007749]">
                Total Group Value: R
                {(Math.max(15, defaultPrice || 100) * Math.max(2, defaultSpots || 10)).toLocaleString(
                  "en-ZA"
                )}
              </span>
            </div>

            <div className="mt-3 rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 text-xs sm:text-sm text-[#0F172A] leading-relaxed whitespace-pre-wrap break-all sm:break-words font-medium">
              {quoteSnippetText}
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopySnippet}
                className="flex items-center justify-center gap-2 rounded-full bg-[#007749] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-[#005F3A] transition cursor-pointer"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="h-4 w-4 text-[#FFB81C]" />
                    <span>Copied Quote Snippet!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Quote PS for Bookings Desk</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-2 rounded-full border border-[#E6E2D8] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#0F172A] hover:border-[#007749] transition cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-[#007749]" />
                    <span>Copied Pre-Filled Link!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#007749]" />
                    <span>Copy Pre-Filled Link Only</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-[#E6E2D8] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#475569]">
                Want to see what your customer sees when they tap the link?
              </span>
              <Link
                href={`/create?venue=${encodeURIComponent(
                  cleanVenue
                )}&price=${Math.max(15, defaultPrice || 100)}&spots=${Math.max(
                  2,
                  defaultSpots || 10
                )}`}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#007749] hover:underline"
              >
                <span>Open Pre-Filled Organiser View</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* How Venues Use PullThru in 3 Steps */}
        <section className="mt-8 rounded-3xl border border-[#E6E2D8] bg-white p-6 sm:p-8 shadow-xs">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
            How South African Activity, Hospitality &amp; Sports Venues Use PullThru for Group Enquiries
          </h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#007749] text-white font-black text-xs">
                1
              </span>
              <h3 className="font-display mt-3 text-base font-extrabold text-[#0F172A]">
                Customer Enquires for a Group of 10–20
              </h3>
              <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                Your bookings desk sends your normal quote or provisional invoice, and includes your 1-line PullThru helper link at the bottom.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#007749] text-white font-black text-xs">
                2
              </span>
              <h3 className="font-display mt-3 text-base font-extrabold text-[#0F172A]">
                Organiser Collects on WhatsApp in Hours
              </h3>
              <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                The organiser drops their PullThru link into their WhatsApp group. Every friend locks in their spot directly via PayShap, Capitec PayMe, or Instant EFT with R0 fees.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#007749] text-white font-black text-xs">
                3
              </span>
              <h3 className="font-display mt-3 text-base font-extrabold text-[#0F172A]">
                Your Deposit is Paid in Full Before Deadline
              </h3>
              <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                With all guest shares collected upfront, the organiser settles your single venue deposit on time—eliminating last-minute drop-offs and empty slots.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#007749]/25 bg-[#007749]/[0.05] p-4 sm:p-5">
            <div>
              <p className="text-sm font-extrabold text-[#0F172A]">
                Need a custom branded link or have a question for your bookings team?
              </p>
              <p className="text-xs text-[#475569]">
                Email Nikhar directly at{" "}
                <a
                  href="mailto:support@pullthru.co.za"
                  className="font-bold text-[#007749] underline"
                >
                  support@pullthru.co.za
                </a>{" "}
                and we will set up a custom preset for your venue for free.
              </p>
            </div>
            <Link
              href="/e/thursday-fives-sandton"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 transition"
            >
              <Users className="h-3.5 w-3.5 text-[#FFB81C]" />
              <span>View Live Demo Group Wall →</span>
            </Link>
          </div>
        </section>

        {/* Website Group Bookings Page Badge & HTML Embed Generator */}
        <section className="mt-8 rounded-3xl border border-[#E6E2D8] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#007749]">
                🔗 For Your Website&apos;s &ldquo;Group Bookings / FAQ&rdquo; Page
              </span>
              <h2 className="font-display mt-1 text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Add a 1-Click Group Split Helper Box to Your Website
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#475569]">
                Paste this lightweight HTML callout on your Group Bookings, Birthday Packages, or FAQ page so organisers can split deposits before they even email your desk.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyEmbed}
              className="inline-flex items-center gap-2 rounded-full bg-[#007749] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#005F3A] transition cursor-pointer"
            >
              {copiedEmbed ? (
                <>
                  <Check className="h-4 w-4 text-[#FFB81C]" />
                  <span>Copied Website HTML Snippet!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Website HTML Badge</span>
                </>
              )}
            </button>
          </div>
          <pre className="mt-4 overflow-x-auto rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-4 font-mono text-[11px] text-[#0F172A]">
            {htmlBadgeSnippet}
          </pre>
        </section>

        {/* Venue Free vs Venue Pro B2B Plans */}
        <section className="mt-8 rounded-3xl border border-[#E6E2D8] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#007749]">
                🇿🇦 Pure SaaS Venue Licensing (0% Booking Commission)
              </span>
              <h2 className="font-display mt-1 text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Start Free for 1–30 Spots — Upgrade to Venue Pro for Multi-Court &amp; League Automation
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF8F5] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-[#0F172A]">Venue Free Helper</span>
                  <span className="font-mono-num rounded-full bg-white border border-[#E6E2D8] px-3 py-0.5 text-xs font-black text-[#007749]">
                    R0 / forever
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#475569] leading-relaxed">
                  Share pre-filled group split links on quotes and WhatsApp enquiries for up to 30 spots per event with R0 guest fees.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#0F172A]">
                  <li>✓ Pre-filled quote &amp; HTML snippet generator</li>
                  <li>✓ Up to 30 players/guests per booking link free</li>
                  <li>✓ Direct organiser-to-venue lump-sum settlement</li>
                </ul>
              </div>
              <a
                href="#venue-generator"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 380, behavior: "smooth" });
                }}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-[#0F172A] bg-white px-5 py-2.5 text-xs font-extrabold text-[#0F172A] hover:bg-slate-50 transition"
              >
                <span>Use Free Venue Generator Above ↑</span>
              </a>
            </div>

            <div className="rounded-2xl border-2 border-[#007749] bg-emerald-50/40 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-[#0F172A]">Venue Pro Hub</span>
                  {!isPlayApp && (
                    <div className="flex items-center gap-1 rounded-full bg-white border border-[#E6E2D8] p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setVenuePassTier("r299")}
                        className={`rounded-full px-2.5 py-0.5 transition ${
                          venuePassTier === "r299" ? "bg-[#007749] text-white" : "text-[#475569]"
                        }`}
                      >
                        R299/mo
                      </button>
                      <button
                        type="button"
                        onClick={() => setVenuePassTier("r2990")}
                        className={`rounded-full px-2.5 py-0.5 transition ${
                          venuePassTier === "r2990" ? "bg-[#007749] text-white" : "text-[#475569]"
                        }`}
                      >
                        R2,990/yr
                      </button>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs text-[#475569] leading-relaxed">
                  Built for South African Padel Clubs, 5-a-Side Arenas &amp; Group Booking Desks running weekly court bookings, leagues &amp; corporate group events.
                </p>
                <div className="mt-3 rounded-xl border border-[#007749]/25 bg-white px-3 py-2 text-[11px] font-bold text-[#007749]">
                  🎁 14-day free trial • Guarantee: Save 1 no-show booking (R800+) or pay R0
                </div>
                <ul className="mt-4 space-y-1.5 text-xs text-[#0F172A]">
                  <li>✓ Branded club hub (<code className="text-[11px] bg-white px-1 rounded">/v/club-slug</code>) &amp; ad-free booking walls</li>
                  <li>✓ Unlimited active booking links (any group size)</li>
                  <li>✓ Weekly recurring court &amp; league 1-tap cloning</li>
                  <li>✓ Automated deposit-deadline nudges before kickoff</li>
                  <li>✓ 1-Click CSV participant &amp; POP reconciliation exports</li>
                </ul>
              </div>

              <div className="mt-5 space-y-2">
                {venueCheckoutError && (
                  <p className="text-xs font-bold text-rose-700">{venueCheckoutError}</p>
                )}
                {isPlayApp ? (
                  <p className="rounded-2xl border border-[#E6E2D8] bg-white px-4 py-3 text-xs font-semibold text-[#475569] text-center">
                    Pro &amp; Venue plans are managed in your web browser.
                  </p>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={venueCheckoutLoading}
                      onClick={handleStartVenueProCheckout}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#007749] px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#005F3A] disabled:opacity-60 transition cursor-pointer"
                    >
                      <Zap className="h-3.5 w-3.5 text-[#FFB81C]" />
                      <span>
                        {venueCheckoutLoading
                          ? "Opening Yoco Checkout..."
                          : `Start 14-Day Trial — Venue Pro (${venuePassTier === "r299" ? "R299/mo" : "R2,990/yr"}) →`}
                      </span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(quoteSnippetText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#007749]/40 bg-white px-5 py-2.5 text-xs font-extrabold text-[#007749] hover:bg-emerald-50 transition"
                    >
                      <span>📲 Test on My WhatsApp</span>
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
