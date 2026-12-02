"use client";

import { Clock } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter11ScheduleGuide() {
  const locale = useWorldSelector((s) => s.locale);
  const activeTab = useWorldSelector((s) => s.activeScheduleTab);
  const t = DICTIONARY[locale];

  const activeDay =
    INVITATION_CONFIG.scheduleProgram.find((d) => d.dayKey === activeTab) ??
    INVITATION_CONFIG.scheduleProgram[0];

  return (
    <SectionWrapper
      chapterIndex={10}
      className="flex min-h-[175dvh] flex-col justify-end px-3 pb-10 pt-24 sm:px-4 sm:pb-12"
    >
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-xl rounded-2xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/95 p-4 text-[#23251E] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="chapter-11-heading"
            className="font-serif text-xl font-semibold text-[#1E2019] sm:text-2xl"
          >
            {t.ch11.heading}
          </h2>
          <span className="rounded-full border border-[#8D8F7E]/50 bg-[#CFCAC3] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#43463A]">
            {t.ch11.lanternNote}
          </span>
        </div>

        <p className="mt-1 text-xs text-[#43463A] sm:text-sm">{t.ch11.subtitle}</p>
        <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#525447]">
          {locale === "ml" ? "തിരഞ്ഞെടുക്കാൻ ക്ലിക്ക് ചെയ്യുക" : "Click here to switch day"}
        </p>

        {/* Day 1 / Day 2 / Wayanad Guide Tabs */}
        <div
          role="tablist"
          aria-label="Schedule and travel guide"
          className="mt-1.5 flex flex-wrap gap-1.5 sm:gap-2"
        >
          {INVITATION_CONFIG.scheduleProgram.map((tab) => {
            const selected = tab.dayKey === activeTab;
            return (
              <button
                key={tab.dayKey}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => updateWorldState({ activeScheduleTab: tab.dayKey })}
                className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#252720] ${
                  selected
                    ? "border-[#5D5F50] bg-[#8D8F7E] text-[#181A14]"
                    : "border-[#8D8F7E]/55 bg-[#EBE7E2] text-[#3E4036] hover:border-[#252720]"
                }`}
              >
                {locale === "ml" ? tab.labelMl : tab.label}
              </button>
            );
          })}
        </div>

        {/* Compact Active Schedule Panel */}
        <div role="tabpanel" className="mt-3 rounded-xl border border-[#8D8F7E]/50 bg-[#CFCAC3] p-3 sm:rounded-2xl sm:p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#43463A]">
            {locale === "ml" ? activeDay.dateHeadingMl : activeDay.dateHeading}
          </p>

          <ul className="mt-2.5 space-y-2">
            {activeDay.items.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-2.5 rounded-xl border border-[#8D8F7E]/35 bg-[#DDD8D3] p-2.5"
              >
                <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-[#252720] px-2 py-0.5 text-[10px] font-semibold text-[#DDD8D3]">
                  <Clock className="h-3 w-3 text-[#8D8F7E]" />
                  <span>{item.time}</span>
                </span>
                <div className="min-w-0">
                  <p className="font-serif text-sm font-semibold text-[#1E2019] sm:text-base">
                    {locale === "ml" ? item.titleMl : item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#3E4036] sm:text-xs">
                    {locale === "ml" ? item.noteMl : item.note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionWrapper>
  );
}
