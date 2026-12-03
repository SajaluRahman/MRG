"use client";

import { useState } from "react";
import { Check, Copy, Flower2 } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter12FamilyBlessings() {
  const locale = useWorldSelector((s) => s.locale);
  const poolPetalsDrifting = useWorldSelector((s) => s.poolPetalsDrifting);
  const t = DICTIONARY[locale];
  const [copied, setCopied] = useState(false);

  const handleDriftPetals = () => {
    ambientAudio.playQuietChime(1.3);
    updateWorldState((prev) => ({
      ...prev,
      poolPetalsDrifting: prev.poolPetalsDrifting + 6,
      localPetalBurstCounter: prev.localPetalBurstCounter + 1,
    }));
  };

  const handleCopyInviteLink = async () => {
    try {
      const url = window.location.origin + window.location.pathname;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <SectionWrapper
      chapterIndex={11}
      className="flex min-h-[195dvh] flex-col justify-between px-3 pb-12 pt-20 sm:px-4 sm:pt-24"
    >
      {/* Top compact Pool Interaction Bar leaving the reflecting water pool clearly visible below */}
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-lg rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/88 p-3.5 text-center text-[#DDD8D3] shadow-xl backdrop-blur-md"
      >
        <h2
          id="chapter-12-heading"
          className="font-serif text-xl font-semibold text-[#DDD8D3] sm:text-2xl"
        >
          {t.ch12.heading}
        </h2>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleDriftPetals}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DDD8D3]/45 bg-[#8D8F7E] px-3.5 py-1 text-xs font-semibold text-[#191B15] transition hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
          >
            <Flower2 className="h-3.5 w-3.5 text-[#191B15]" />
            <span>
              {t.ch12.scatterPetal} ·{" "}
              {locale === "ml" ? "ക്ലിക്ക് ചെയ്യുക" : "Click here"}
            </span>
          </button>

          <span
            aria-live="polite"
            className="rounded-full border border-[#8D8F7E]/50 bg-[#2F3229] px-3 py-1 text-[11px] font-semibold text-[#DDD8D3]"
          >
            {poolPetalsDrifting} {t.ch12.petalsSessionLabel}
          </span>
        </div>
      </div>

      {/* Lower Family Tribute & Keepsake Card spaced comfortably down scroll */}
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto mt-[52dvh] w-full max-w-xl rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/92 p-4 text-center text-[#DDD8D3] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-5"
      >
        <p className="text-[11px] text-[#C9C7BF] sm:text-xs">{t.ch12.subtitle}</p>

        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D8F7E]">
          {t.ch12.eldersTitle}
        </p>
        <p className="mt-1.5 font-serif text-base leading-relaxed text-[#DDD8D3] sm:text-lg">
          {locale === "ml"
            ? INVITATION_CONFIG.familyEldersNoteMl
            : INVITATION_CONFIG.familyEldersNote}
        </p>

        <div className="mt-3 grid gap-2 text-left sm:grid-cols-2">
          <div className="rounded-xl border border-[#8D8F7E]/40 bg-[#2E3128] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D8F7E]">
              Groom&apos;s Household
            </p>
            <p className="mt-0.5 text-xs leading-snug text-[#DDD8D3]">
              {INVITATION_CONFIG.couple.groomFullLine}
            </p>
          </div>
          <div className="rounded-xl border border-[#8D8F7E]/40 bg-[#2E3128] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D8F7E]">
              Bride&apos;s Household
            </p>
            <p className="mt-0.5 text-xs leading-snug text-[#DDD8D3]">
              {INVITATION_CONFIG.couple.brideFullLine}
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => void handleCopyInviteLink()}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#DDD8D3]/45 bg-[#8D8F7E] px-4 py-2 text-xs font-semibold text-[#191B15] transition hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#191B15]" />
            ) : (
              <Copy className="h-4 w-4 text-[#191B15]" />
            )}
            <span>
              {copied
                ? t.ch12.copiedInvite
                : `${t.ch12.copyInvite} · ${
                    locale === "ml" ? "ക്ലിക്ക് ചെയ്യുക" : "Click here"
                  }`}
            </span>
          </button>
        </div>
      </div>
    </SectionWrapper>
  );
}
