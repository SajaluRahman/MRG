"use client";

import { ArrowDown } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter02MosqueArrival() {
  const locale = useWorldSelector((s) => s.locale);
  const t = DICTIONARY[locale];

  return (
    <SectionWrapper
      chapterIndex={1}
      ariaLabel="Wedding welcome invitation"
      className="flex min-h-[145dvh] flex-col justify-end px-4 pb-12 pt-24"
    >
      {/* Keep upper view open for mosque & minaret; show invitation welcome text only (no destination label) */}
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-xl rounded-3xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/92 px-6 py-5 text-center text-[#23251E] shadow-2xl backdrop-blur-lg"
      >
        <p className="font-serif text-xl font-medium leading-relaxed text-[#1E2019] sm:text-2xl">
          {INVITATION_CONFIG.welcomeLine}
        </p>
        <p className="mt-2 font-serif text-base font-semibold tracking-wide text-[#4E5044]">
          {INVITATION_CONFIG.couple.shortTitle}
        </p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#8D8F7E]/50 bg-[#CFCAC3] px-3.5 py-1 text-xs font-medium text-[#3E4036]">
          <ArrowDown className="h-3.5 w-3.5 text-[#525447]" />
          <span>{t.ch2.scrollCue}</span>
        </div>
      </div>
    </SectionWrapper>
  );
}
