"use client";

import { Flame, RotateCcw } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { scrollToChapter } from "@/lib/scrollStore";
import { triggerLanternWave, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter13Finale() {
  const locale = useWorldSelector((s) => s.locale);
  const previewArabic = useWorldSelector((s) => s.previewArabic);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const finaleLit = useWorldSelector((s) => s.finaleLit);
  const finaleProgress = useWorldSelector((s) => s.finaleProgress);
  const t = DICTIONARY[locale];

  const handleIgnite = () => {
    if (!finaleLit) {
      ambientAudio.playQuietChime(1.26);
    }
    triggerLanternWave();
  };

  const waveComplete = finaleProgress >= 1;
  const closingDua =
    INVITATION_CONFIG.closingDua ??
    (previewArabic ? INVITATION_CONFIG.previewClosingDua : null);

  return (
    <SectionWrapper
      chapterIndex={12}
      ariaLabel="Wedding finale and regards"
      className="flex min-h-[180dvh] flex-col justify-end px-3 pb-12 pt-24 sm:px-4"
    >
      {/* Unified Finale Tribute & Lantern Wave Card leaving night sky unobstructed */}
      <div
        data-ui-interactive="true"
        className={`pointer-events-auto mx-auto w-full max-w-xl rounded-3xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/94 p-6 text-center text-[#23251E] shadow-2xl backdrop-blur-lg transition-opacity duration-700 ${
          waveComplete ? "opacity-100" : "opacity-94"
        }`}
      >
        <p className="mb-4 text-xs leading-relaxed text-[#3E4036] sm:text-sm">
          {t.ch13.subtitle}
        </p>

        <div className="mb-4 flex justify-center">
          <button
            type="button"
            onClick={handleIgnite}
            disabled={finaleLit}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#5D5F50] bg-[#8D8F7E] px-6 py-2.5 text-xs font-semibold text-[#191B15] shadow-md transition hover:bg-[#9E9F8F] disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-[#252720]"
          >
            <Flame className="h-4 w-4 text-[#191B15]" />
            <span>
              {finaleLit
                ? `${t.ch13.lanternsLitLabel}: ${Math.round(finaleProgress * 100)}%`
                : `${t.ch13.lightFirstLantern} · ${
                    locale === "ml" ? "ക്ലിക്ക് ചെയ്യുക" : "Click here"
                  }`}
            </span>
          </button>
        </div>

        <h3 className="font-serif text-3xl font-semibold tracking-wide text-[#1E2019] sm:text-4xl">
          {INVITATION_CONFIG.couple.shortTitle}
        </h3>

        <div className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-[#8D8F7E] to-transparent" />

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#525447]">
          {t.ch13.withRegardsPrefix}
        </p>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#2E3027]">
          {INVITATION_CONFIG.withRegards}
        </p>

        {closingDua && (
          <div className="mt-5 rounded-2xl border border-[#8D8F7E]/50 bg-[#CFCAC3] p-4">
            {closingDua.arabic && (
              <p
                lang="ar"
                dir="rtl"
                className="font-arabic text-lg leading-loose text-[#1E2019]"
              >
                {closingDua.arabic}
              </p>
            )}
            <p className="mt-1 text-xs leading-relaxed text-[#3E4036]">
              {locale === "ml" && closingDua.malayalam
                ? closingDua.malayalam
                : closingDua.english}
            </p>
            {!INVITATION_CONFIG.closingDua && (
              <p className="mt-1 text-[10px] uppercase tracking-wider text-[#525447]">
                Sample closing dua preview (awaiting family approval)
              </p>
            )}
          </div>
        )}

        <p className="mt-5 text-xs text-[#525447]">{t.ch13.credits}</p>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => scrollToChapter(1, reducedMotion)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#8D8F7E] bg-[#252720] px-6 py-2.5 text-xs font-semibold text-[#DDD8D3] transition hover:bg-[#35382F] focus-visible:outline-2 focus-visible:outline-[#252720]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#8D8F7E]" />
            <span>
              {t.ch13.returnToMosque} ·{" "}
              {locale === "ml" ? "ക്ലിക്ക് ചെയ്യുക" : "Click here"}
            </span>
          </button>
        </div>
      </div>
    </SectionWrapper>
  );
}
