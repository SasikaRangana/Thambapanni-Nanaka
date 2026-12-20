"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { X, Sparkles, ArrowRight } from "lucide-react";
import {
  NEW_YEAR_LAUNCH_CONFIG,
  isNewYearLaunchActive,
} from "@/config/newYearLaunch";

interface NewYearLaunchModalProps {
  onExplore?: () => void;
}

function CornerFiligree({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className={`pointer-events-none w-7 h-7 sm:w-8 sm:h-8 text-[#d4af37]/65 ${className}`}
    >
      <path
        d="M2 22V6C2 3.79086 3.79086 2 6 2H22"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M6.5 16V8.5C6.5 7.39543 7.39543 6.5 8.5 6.5H16"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function NewYearLaunchModal({ onExplore }: NewYearLaunchModalProps) {
  const [open, setOpen] = useState(false);

  const handleClose = useCallback(
    (scrollToCatalog = false) => {
      try {
        localStorage.setItem(NEW_YEAR_LAUNCH_CONFIG.storageKey, "1");
      } catch {}

      setOpen(false);

      if (scrollToCatalog) {
        if (onExplore) {
          onExplore();
        } else if (typeof window !== "undefined") {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          document
            .getElementById("collection")
            ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        }
      }
    },
    [onExplore]
  );

  // Decide on mount whether to show the greeting modal
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const isPreview = params.get(NEW_YEAR_LAUNCH_CONFIG.previewQueryParam) === "1";

    if (isPreview) {
      setOpen(true);
      return;
    }

    // Avoid colliding with ?item= deep-link modal
    if (params.has("item")) return;

    if (!isNewYearLaunchActive()) return;

    let alreadySeen = false;
    try {
      alreadySeen = localStorage.getItem(NEW_YEAR_LAUNCH_CONFIG.storageKey) === "1";
    } catch {}

    if (alreadySeen) return;

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 350);

    return () => window.clearTimeout(timer);
  }, []);

  // Lock body scroll & handle Escape key while open
  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ny-launch-heading"
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-black/82 backdrop-blur-md animate-in fade-in duration-300 motion-reduce:animate-none"
      onClick={() => handleClose(false)}
    >
      <div
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto overflow-x-hidden rounded-3xl bg-gradient-to-b from-[#1a140e] via-[#130f0b] to-[#0d0a07] border border-[#d4af37]/55 shadow-[0_32px_90px_rgba(0,0,0,0.85)] text-center animate-in zoom-in-95 duration-300 motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient champagne-gold top glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-56 rounded-full bg-[#d4af37]/14 blur-3xl"
        />

        {/* Subtle banknote guilloché wave lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 420"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07] text-[#d4af37]"
        >
          <path
            d="M0 70 Q 150 30, 300 70 T 600 70 M0 110 Q 150 150, 300 110 T 600 110 M0 150 Q 150 110, 300 150 T 600 150 M0 270 Q 150 230, 300 270 T 600 270 M0 310 Q 150 350, 300 310 T 600 310 M0 350 Q 150 310, 300 350 T 600 350"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="300" cy="210" r="115" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" />
          <circle cx="300" cy="210" r="132" fill="none" stroke="currentColor" strokeWidth="0.6" />
        </svg>

        {/* Inner engraved banknote border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-2xl border border-[#d4af37]/25"
        />

        {/* 4 corner filigree ornaments */}
        <CornerFiligree className="absolute top-2.5 left-2.5" />
        <CornerFiligree className="absolute top-2.5 right-2.5 rotate-90" />
        <CornerFiligree className="absolute bottom-2.5 right-2.5 rotate-180" />
        <CornerFiligree className="absolute bottom-2.5 left-2.5 -rotate-90" />

        {/* Close button (44x44 touch target) */}
        <button
          type="button"
          onClick={() => handleClose(false)}
          aria-label="Close launch greeting"
          className="absolute top-4 right-4 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#201912]/90 border border-[#d4af37]/30 text-[#f3e5ab] hover:bg-[#d4af37] hover:text-[#0c0a08] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#130f0b] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Content */}
        <div className="relative z-10 px-6 sm:px-10 pt-10 pb-8 sm:pt-12 sm:pb-10 space-y-5">
          {/* Official Brand Seal */}
          <div className="mx-auto relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-1 border border-[#d4af37]/40 bg-[#0c0a08]/60 shadow-[0_0_28px_rgba(212,175,55,0.22)]">
            <div className="relative w-full h-full rounded-full overflow-hidden border border-[#d4af37]/75">
              <Image
                src="/images/logo.jpg"
                alt="Thambapanni Nanaka Official Seal"
                fill
                sizes="72px"
                className="object-cover"
                priority
              />
            </div>
          </div>

          {/* Launch Edition Badge */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#d4af37]/12 border border-[#d4af37]/40 text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#f3e5ab] tabular-nums">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
            <span>{NEW_YEAR_LAUNCH_CONFIG.badge}</span>
          </div>

          {/* Bilingual Greetings */}
          <div className="space-y-1.5">
            <h2
              id="ny-launch-heading"
              className="font-serif text-2xl sm:text-3xl font-bold leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#e5c158]"
            >
              {NEW_YEAR_LAUNCH_CONFIG.sinhalaGreeting}
            </h2>
            <p className="font-serif text-lg sm:text-xl font-semibold text-[#f8f6f0] tracking-wide">
              {NEW_YEAR_LAUNCH_CONFIG.englishGreeting}
            </p>
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#d4af37]/90 pt-0.5">
              {NEW_YEAR_LAUNCH_CONFIG.subtitle}
            </p>
          </div>

          {/* Ornamental Hairline Divider */}
          <div
            aria-hidden="true"
            className="mx-auto flex items-center justify-center gap-3 w-40"
          >
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#d4af37]/65" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#d4af37]/80" />
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#d4af37]/65" />
          </div>

          {/* Official Launch Message */}
          <p className="text-sm text-[#cfc7b8] leading-relaxed max-w-md mx-auto">
            {NEW_YEAR_LAUNCH_CONFIG.message}
          </p>

          {/* Actions */}
          <div className="pt-2 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleClose(true)}
              className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-7 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5c158] to-[#c9a227] text-[#0c0a08] font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#d4af37]/20 hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3e5ab] focus-visible:ring-offset-2 focus-visible:ring-offset-[#130f0b] transition-all cursor-pointer"
            >
              <span>{NEW_YEAR_LAUNCH_CONFIG.ctaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => handleClose(false)}
              className="min-h-[44px] px-4 text-xs font-mono text-[#a69d8d] hover:text-[#f3e5ab] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] rounded-lg transition-colors cursor-pointer"
            >
              Continue Browsing
            </button>
          </div>

          {/* Banknote micro-serial metadata strip */}
          <p className="pt-2 border-t border-[#d4af37]/15 text-[10px] font-mono tracking-[0.2em] text-[#a69d8d] uppercase tabular-nums">
            {NEW_YEAR_LAUNCH_CONFIG.serialLine}
          </p>
        </div>
      </div>
    </div>
  );
}
