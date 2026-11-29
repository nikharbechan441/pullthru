"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Plus,
  Ticket,
  Calculator,
  ShieldCheck,
  Flame,
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { useIsPlayApp } from "@/lib/playTwa";

export default function AppBottomNav() {
  const pathname = usePathname();
  const isPlayApp = useIsPlayApp();
  const [hasSavedActivity, setHasSavedActivity] = useState(false);
  const [passUrl, setPassUrl] = useState<string | null>(null);
  const [liveSquadUrl, setLiveSquadUrl] = useState("/e/dezemba-braai-year-end");
  const [isInputFocused, setIsInputFocused] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTextInputEl = (el: Element | null) => {
      if (!el) return false;
      const tag = el.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return true;
      if (tag === "INPUT") {
        const type = (el as HTMLInputElement).type;
        return !["range", "checkbox", "radio", "button", "submit"].includes(type);
      }
      return false;
    };
    const handleFocusIn = () => setIsInputFocused(isTextInputEl(document.activeElement));
    const handleFocusOut = () => {
      setTimeout(() => setIsInputFocused(isTextInputEl(document.activeElement)), 60);
    };
    window.addEventListener("focusin", handleFocusIn);
    window.addEventListener("focusout", handleFocusOut);
    return () => {
      window.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      let foundPassSlug: string | null = null;
      let foundPassRef: string | null = null;
      let foundPassRsvpId: string | null = null;
      let foundHostSlug: string | null = null;
      let foundHostToken: string | null = null;

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (!foundPassSlug && key.startsWith("pullthru_ref_")) {
          const s = key.replace("pullthru_ref_", "");
          const ref = localStorage.getItem(key);
          const rsvpId = localStorage.getItem(`pullthru_rsvpid_${s}`) || "";
          if (s && ref && ref !== "PT_SAMPLE_DEMO") {
            foundPassSlug = s;
            foundPassRef = ref;
            foundPassRsvpId = rsvpId;
          }
        }
        if (
          !foundHostSlug &&
          key.startsWith("pullthru_host_") &&
          key !== "pullthru_host_profile_v1" &&
          key !== "pullthru_host_token"
        ) {
          const s = key.replace("pullthru_host_", "");
          if (s.startsWith("saturday-champions-cup-spitbraai-kuier-")) {
            localStorage.removeItem(key);
            continue;
          }
          const token = localStorage.getItem(key);
          if (s && token) {
            foundHostSlug = s;
            foundHostToken = token;
          }
        }
      }

      if (foundPassSlug && foundPassRef) {
        setPassUrl(
          `/e/${foundPassSlug}/success?ref=${encodeURIComponent(foundPassRef)}${
            foundPassRsvpId ? `&rsvpId=${encodeURIComponent(foundPassRsvpId)}` : ""
          }`
        );
        setLiveSquadUrl(`/e/${foundPassSlug}`);
      } else {
        setPassUrl(null);
      }

      if (foundHostSlug && foundHostToken && !foundPassSlug) {
        setLiveSquadUrl(`/e/${foundHostSlug}?hostToken=${encodeURIComponent(foundHostToken)}`);
      }

      setHasSavedActivity(
        Boolean((foundPassSlug && foundPassRef) || (foundHostSlug && foundHostToken))
      );
    } catch {
      // ignore storage errors
    }
  }, [pathname]);

  if (
    isInputFocused ||
    (!isPlayApp && !hasSavedActivity) ||
    pathname === "/create" ||
    pathname === "/phone" ||
    pathname === "/playstore" ||
    pathname?.startsWith("/e/")
  ) {
    return null;
  }

  const isHome = pathname === "/" || pathname === "/feed" || pathname === "/app";
  const isEvent = pathname?.startsWith("/e/") && !pathname?.includes("/success");
  const isPasses = pathname?.includes("/success") || pathname === "/passes";
  const isSplit = pathname === "/split-bill" || pathname === "/braai-calculator";
  const isHelp = pathname === "/help";

  return (
    <nav
      aria-label="App Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-t border-[#E6E2D8] pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_30px_rgba(15,23,42,0.07)] print:hidden"
    >
      <div className="max-w-md mx-auto px-3 grid grid-cols-5 items-end">
        {/* Tab 1: Explore */}
        <Link
          href="/"
          onClick={() => triggerHaptic("selection")}
          className={`tap-tactile flex flex-col items-center gap-0.5 py-1 transition-all ${
            isHome ? "text-[#007749] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          }`}
        >
          <div
            className={`flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
              isHome ? "bg-[#007749]/12" : ""
            }`}
          >
            <Compass className={`h-5 w-5 ${isHome ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
          </div>
          <span className="text-[10px] tracking-tight">Explore</span>
        </Link>

        {/* Tab 2: Live */}
        <Link
          href={liveSquadUrl}
          onClick={() => triggerHaptic("selection")}
          className={`tap-tactile flex flex-col items-center gap-0.5 py-1 transition-all ${
            isEvent ? "text-[#007749] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          }`}
        >
          <div
            className={`relative flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
              isEvent ? "bg-[#007749]/12" : ""
            }`}
          >
            <Flame className={`h-5 w-5 ${isEvent ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
            <span className="absolute top-0.5 right-2.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#007749]" />
            </span>
          </div>
          <span className="text-[10px] tracking-tight">Live</span>
        </Link>

        {/* Tab 3: Center Elevated Emerald FAB (+ Host) */}
        <Link
          href="/create"
          onClick={() => triggerHaptic("medium")}
          className="tap-tactile -mt-5 flex flex-col items-center group"
          aria-label="Host New Event in 15 Seconds"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-[#007749] to-[#009A5B] text-white shadow-[0_8px_22px_rgba(0,119,73,0.38)] ring-4 ring-white group-hover:scale-105 active:scale-95 transition-all">
            <Plus className="h-6 w-6 stroke-[2.8]" />
          </div>
          <span className="text-[10px] font-extrabold text-[#007749] mt-0.5 tracking-tight">
            + Host
          </span>
        </Link>

        {/* Tab 4: My Pass (if booked) OR Split Bill Calculator */}
        {passUrl ? (
          <Link
            href={passUrl}
            onClick={() => triggerHaptic("selection")}
            className={`tap-tactile flex flex-col items-center gap-0.5 py-1 transition-all ${
              isPasses ? "text-[#007749] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <div
              className={`flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
                isPasses ? "bg-[#007749]/12" : ""
              }`}
            >
              <Ticket className={`h-5 w-5 ${isPasses ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
            </div>
            <span className="text-[10px] tracking-tight">My Pass</span>
          </Link>
        ) : (
          <Link
            href="/split-bill"
            onClick={() => triggerHaptic("selection")}
            className={`tap-tactile flex flex-col items-center gap-0.5 py-1 transition-all ${
              isSplit ? "text-[#007749] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <div
              className={`flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
                isSplit ? "bg-[#007749]/12" : ""
              }`}
            >
              <Calculator className={`h-5 w-5 ${isSplit ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
            </div>
            <span className="text-[10px] tracking-tight">Split</span>
          </Link>
        )}

        {/* Tab 5: Direct Pay */}
        <Link
          href="/help"
          onClick={() => triggerHaptic("selection")}
          className={`tap-tactile flex flex-col items-center gap-0.5 py-1 transition-all ${
            isHelp ? "text-[#007749] font-bold" : "text-[#64748B] hover:text-[#0F172A]"
          }`}
        >
          <div
            className={`flex items-center justify-center rounded-full px-3 py-1 transition-colors ${
              isHelp ? "bg-[#007749]/12" : ""
            }`}
          >
            <ShieldCheck className={`h-5 w-5 ${isHelp ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
          </div>
          <span className="text-[10px] tracking-tight">Direct Pay</span>
        </Link>
      </div>
    </nav>
  );
}
