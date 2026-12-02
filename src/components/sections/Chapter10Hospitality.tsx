"use client";

import { Flame, Sparkles } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { getWorldState, updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter10Hospitality() {
  const locale = useWorldSelector((s) => s.locale);
  const lampsLit = useWorldSelector((s) => s.hospitalityLampsLit);
  const t = DICTIONARY[locale];

  const handleToggleLamp = () => {
    const cur = getWorldState().hospitalityLampsLit;
    const next = cur >= 3 ? 1 : cur + 1;
    ambientAudio.playQuietChime(1.08 + next * 0.08);
    updateWorldState({ hospitalityLampsLit: next });
  };

  return (
    <SectionWrapper
      chapterIndex={9}
      className="flex min-h-[165dvh] flex-col justify-end px-3 pb-10 pt-24 sm:px-4 sm:pb-12"
    >
      {/* Compact bottom card using horizontal swipe strip on phones so pavilion table stays visible */}
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/94 p-4 text-[#23251E] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#8D8F7E]/30 pb-2.5">
          <div className="min-w-0 flex-1">
            <h2
              id="chapter-10-heading"
              className="font-serif text-xl font-semibold text-[#1E2019] sm:text-2xl"
            >
              {t.ch10.heading}
            </h2>
            <p className="mt-0.5 text-[11px] leading-snug text-[#43463A] sm:text-xs">
              {t.ch10.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525447]">
              <Sparkles className="h-3.5 w-3.5 text-[#525447]" />
              <span>
                {t.ch10.lampsLitLabel}: {lampsLit} / 3
              </span>
            </span>

            <button
              type="button"
              onClick={handleToggleLamp}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#5D5F50] bg-[#8D8F7E] px-3.5 py-1.5 text-xs font-semibold text-[#191B15] transition hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-[#252720]"
            >
              <Flame className="h-3.5 w-3.5 text-[#191B15]" />
              <span>
                {t.ch10.lightLamps} ·{" "}
                {locale === "ml" ? "ക്ലിക്ക് ചെയ്യുക" : "Click here"}
              </span>
            </button>
          </div>
        </div>

        <div className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
          {INVITATION_CONFIG.hospitalityHighlights.map((item) => (
            <div
              key={item.id}
              className="w-[74vw] max-w-[260px] shrink-0 snap-center rounded-xl border border-[#8D8F7E]/45 bg-[#CFCAC3] p-3.5 sm:w-auto sm:max-w-none sm:rounded-2xl"
            >
              <h3 className="font-serif text-base font-semibold text-[#1E2019] sm:text-lg">
                {locale === "ml" ? item.titleMl : item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#3E4036]">
                {locale === "ml" ? item.detailMl : item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
