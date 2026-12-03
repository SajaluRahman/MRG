"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter01Opening() {
  const locale = useWorldSelector((s) => s.locale);
  const previewArabic = useWorldSelector((s) => s.previewArabic);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const worldLoaded = useWorldSelector((s) => s.worldLoaded);
  const t = DICTIONARY[locale];
  const [readinessTimedOut, setReadinessTimedOut] = useState(false);

  // Short readiness timeout so the opening never waits indefinitely
  useEffect(() => {
    const timer = setTimeout(() => setReadinessTimedOut(true), 650);
    return () => clearTimeout(timer);
  }, []);

  const canEnter = worldLoaded || readinessTimedOut;
  const bismillah =
    INVITATION_CONFIG.openingBismillah ??
    (previewArabic ? INVITATION_CONFIG.previewArabicBismillah : null);

  return (
    <SectionWrapper
      chapterIndex={0}
      className="flex min-h-[115dvh] flex-col items-center justify-center px-4 pb-16 pt-20 text-center"
    >
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-xl rounded-3xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/90 px-5 py-8 text-[#23251E] shadow-2xl backdrop-blur-md sm:px-9 sm:py-11"
      >
        {bismillah && (
          <div className="mb-4">
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic text-xl leading-loose text-[#252720] sm:text-2xl"
            >
              {bismillah}
            </p>
            {!INVITATION_CONFIG.openingBismillah && (
              <p className="mt-1 text-[11px] uppercase tracking-wider text-[#525447]">
                Sample Arabic Preview (awaiting family-supplied Bismillah)
              </p>
            )}
          </div>
        )}

        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#525447] sm:text-sm">
          {INVITATION_CONFIG.welcomeLine}
        </p>

        <h1
          id="chapter-1-heading"
          className="font-serif text-4xl font-semibold leading-tight tracking-wide text-[#1E2019] sm:text-6xl"
        >
          {INVITATION_CONFIG.couple.shortTitle}
        </h1>

        <div className="mx-auto my-5 h-px w-28 bg-gradient-to-r from-transparent via-[#8D8F7E] to-transparent" />

        <div className="space-y-1.5 text-sm text-[#2E3027] sm:text-base">
          <p className="font-semibold text-[#1E2019]">
            {INVITATION_CONFIG.openingNikkahBadge}
          </p>
          <p className="text-[#4E5044]">{INVITATION_CONFIG.openingLocationLine}</p>
        </div>

        <div className="mt-7 flex flex-col items-center gap-2">
          <p
            aria-live="polite"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#8D8F7E]/55 bg-[#CFCAC3]/80 px-5 py-2.5 text-xs font-medium tracking-wide text-[#252720] sm:text-sm"
          >
            <span>{canEnter ? t.ch1.scrollPrompt : t.ch1.preparingWorld}</span>
            {canEnter && (
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 text-[#4E5044] ${
                  reducedMotion ? "" : "animate-bounce"
                }`}
              />
            )}
          </p>
        </div>
      </div>
    </SectionWrapper>
  );
}
