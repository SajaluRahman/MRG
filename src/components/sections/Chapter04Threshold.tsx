"use client";

import { useEffect, useState } from "react";
import { DICTIONARY } from "@/config/i18n";
import { getPerChapterProgress } from "@/lib/scrollStore";
import { useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter04Threshold() {
  const locale = useWorldSelector((s) => s.locale);
  const girihManualReveal = useWorldSelector((s) => s.girihManualReveal);
  const t = DICTIONARY[locale];
  const [scrollProg, setScrollProg] = useState(0);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      setScrollProg(getPerChapterProgress(3));
      raf = requestAnimationFrame(sync);
    };
    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, []);

  const combinedProgress = Math.max(Math.min(1, scrollProg * 1.1), girihManualReveal);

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
            <span>{Math.round(combinedProgress * 100)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#B5B2A8]">
            <div
              className="h-full rounded-full bg-[#525447] transition-[width] duration-150"
              style={{ width: `${Math.round(combinedProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
