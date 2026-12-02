"use client";

import { useEffect, useRef } from "react";
import { DICTIONARY } from "@/config/i18n";
import { getPerChapterProgress, subscribeScrollProgress } from "@/lib/scrollStore";
import { getWorldState, useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter04Threshold() {
  const locale = useWorldSelector((s) => s.locale);
  const girihManualReveal = useWorldSelector((s) => s.girihManualReveal);
  const t = DICTIONARY[locale];
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const scrollProg = getPerChapterProgress(3);
      const manual = getWorldState().girihManualReveal;
      const combined = Math.max(Math.min(1, scrollProg * 1.1), manual);
      const pct = Math.round(combined * 100);
      if (pctLabelRef.current) {
        pctLabelRef.current.textContent = `${pct}%`;
      }
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${combined.toFixed(4)})`;
      }
    };
    sync();
    return subscribeScrollProgress(sync);
  }, [girihManualReveal]);

  return (
    <SectionWrapper
      chapterIndex={3}
      ariaLabel="Threshold doorway guidance"
      className="flex min-h-[155dvh] flex-col justify-end px-4 pb-12 pt-24"
    >
      {/* Keep upper 3D girih floor, lanterns & doors unobstructed */}
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-lg rounded-3xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/92 p-5 text-center text-[#23251E] shadow-2xl backdrop-blur-lg"
      >
        <p className="text-xs leading-relaxed text-[#3E4036] sm:text-sm">
          {t.ch4.subtitle}
        </p>

        <div className="mt-3.5">
          <div className="mb-1 flex justify-between text-[11px] font-medium uppercase tracking-wider text-[#525447]">
            <span>{t.ch4.progressLabel}</span>
            <span ref={pctLabelRef}>0%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#B5B2A8]">
            <div
              ref={barFillRef}
              className="h-full w-full origin-left rounded-full bg-[#525447] will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
