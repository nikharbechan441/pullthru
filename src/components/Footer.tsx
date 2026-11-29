"use client";

import React from "react";
import Link from "next/link";
import { useIsPlayApp } from "@/lib/playTwa";
import { IS_PLAY_STORE_LIVE, PLAY_STORE_URL } from "@/lib/playStoreConfig";

export default function Footer() {
  const isPlayApp = useIsPlayApp();
  if (isPlayApp) return null;

  return (
    <footer
      aria-label="PullThru Site Footer"
      className="border-t border-[#E6E2D8] bg-white text-[#475569] print:hidden"
    >
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <p className="font-display text-base font-black text-[#0F172A]">
              PullThru.co.za
            </p>
            <p className="text-xs leading-relaxed">
              South Africa&apos;s 15-second WhatsApp Event RSVP, Bill Splitter &amp; Chip-In Kitty. Guests pay hosts directly via PayShap or Capitec PayMe with R0.00 guest fees — zero money custody.
            </p>
            <p className="text-[11px] text-[#64748B]">
              PullThru Technologies (Pty) Ltd •{" "}
              <a
                href="mailto:support@pullthru.co.za"
                className="font-semibold text-[#007749] hover:underline"
              >
                support@pullthru.co.za
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              Free SA Calculators
            </h2>
            <ul className="space-y-1.5 text-xs font-medium">
              <li>
                <Link href="/split-bill" className="hover:text-[#007749] transition-colors">
                  Bill, Tip &amp; Weekend Trip Splitter
                </Link>
              </li>
              <li>
                <Link href="/braai-calculator" className="hover:text-[#007749] transition-colors">
                  SA Braai Meat, Ice &amp; Kitty Calculator
                </Link>
              </li>
              <li>
                <Link href="/5-a-side-and-padel" className="hover:text-[#007749] transition-colors">
                  5-a-Side Soccer &amp; Padel Court Splitter
                </Link>
              </li>
              <li>
                <Link href="/group-gift-pot" className="hover:text-[#007749] transition-colors">
                  Baby Shower &amp; Group Gift Pot
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              Platform &amp; Alternatives
            </h2>
            <ul className="space-y-1.5 text-xs font-medium">
              <li>
                <Link href="/create" className="hover:text-[#007749] transition-colors">
                  Create a 15-Second Split Link
                </Link>
              </li>
              <li>
                <Link href="/for-venues" className="hover:text-[#007749] transition-colors">
                  For Venues, Padel Clubs &amp; Arenas
                </Link>
              </li>
              <li>
                <Link href="/partiful-south-africa" className="hover:text-[#007749] transition-colors">
                  Partiful &amp; Luma Alternative SA
                </Link>
              </li>
              <li>
                <Link href="/quicket-alternative" className="hover:text-[#007749] transition-colors">
                  Zero-Fee Quicket Alternative
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              Trust, Support &amp; Legal
            </h2>
            <ul className="space-y-1.5 text-xs font-medium">
              <li>
                <Link href="/help" className="hover:text-[#007749] transition-colors">
                  Direct-to-Host Pay &amp; Help Centre
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#007749] transition-colors">
                  Privacy Policy &amp; POPIA Data Deletion
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#007749] transition-colors">
                  Terms of Service &amp; ECTA s43
                </Link>
              </li>
              <li>
                <Link href="/llms.txt" className="hover:text-[#007749] transition-colors">
                  AI / LLMs.txt
                </Link>
              </li>
              {IS_PLAY_STORE_LIVE && (
                <li className="pt-1">
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#E6E2D8] bg-[#FAF8F5] px-3 py-1 text-[11px] font-bold text-[#0F172A] hover:border-[#007749] transition"
                  >
                    <span>▶ Get it on Google Play</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E6E2D8] pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-[#64748B]">
          <span>
            Pure SaaS Event &amp; RSVP Tracker (Zero third-party fund aggregation — guests pay hosts directly via PayShap / Capitec PayMe) • POPIA Compliant.
          </span>
          <span className="font-mono-num shrink-0">© {new Date().getFullYear()} PullThru South Africa</span>
        </div>
      </div>
    </footer>
  );
}
