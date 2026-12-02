"use client";

import { useEffect, useState } from "react";
import { Calendar, Download, Flame } from "lucide-react";
import { DICTIONARY } from "@/config/i18n";
import {
  buildGoogleCalendarUrl,
  getCountdownToIso,
  getWeddingEvent,
  triggerIcsDownload,
} from "@/lib/events";
import {
  countNikkahLit,
  getWorldState,
  lightNikkahPanel,
  useWorldSelector,
} from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter07Nikkah() {
  const locale = useWorldSelector((s) => s.locale);
  const nikkahLitMask = useWorldSelector((s) => s.nikkahLitMask);
  const t = DICTIONARY[locale];

  const nikkahEvent = getWeddingEvent("nikkah");
  const weddingEvent = getWeddingEvent("wedding");
  const litCount = countNikkahLit(nikkahLitMask);
  const allLit = litCount === 5;

  const [countdown, setCountdown] = useState(() =>
    getCountdownToIso(nikkahEvent.startIso)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdownToIso(nikkahEvent.startIso));
    }, 1000);
    return () => clearInterval(interval);
  }, [nikkahEvent.startIso]);

  const medallions = [
    { key: "day", label: "Day", value: nikkahEvent.dayLabel },
    { key: "date", label: "Date", value: nikkahEvent.dateLabel },
    { key: "time", label: "Time", value: `${nikkahEvent.timeLabel} IST` },
    { key: "venue", label: "Venue", value: nikkahEvent.venueName },
    { key: "occasion", label: "Occasion", value: nikkahEvent.title },
  ];

  const handleTapMedallion = (idx: number) => {
    if (!getWorldState().nikkahLitMask[idx]) {
      ambientAudio.playQuietChime(1.0 + idx * 0.08);
    }
    lightNikkahPanel(idx);
  };

  return (
    <SectionWrapper
      chapterIndex={6}
      className="flex min-h-[210dvh] flex-col justify-between px-3 pb-14 pt-20 sm:px-4 sm:pt-24"
    >
      {/* Compact top ceremony banner leaving the central 5-pane 3D lantern open */}
      <div className="mx-auto max-w-md rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/86 px-4 py-2.5 text-center text-[#DDD8D3] shadow-xl backdrop-blur-md">
        <h2
          id="chapter-7-heading"
          className="font-serif text-xl font-semibold text-[#DDD8D3] sm:text-2xl"
        >
          {t.ch7.heading}
        </h2>
        <p className="mt-0.5 text-[11px] leading-snug text-[#C9C7BF] sm:text-xs">
          {t.ch7.subtitle}
        </p>
      </div>

      {/* Scroll-separated lower stages so cards never smother the glowing 3D lantern */}
      <div className="mt-[48dvh] space-y-12">
        {/* Stage A: Slim horizontal-swipe 5-medallion bar on phones (5 columns on desktop) */}
        <div
          data-ui-interactive="true"
          className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/90 p-3.5 text-[#DDD8D3] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-5"
        >
          <p className="mb-2.5 text-center text-[11px] font-medium text-[#C9C7BF] sm:text-xs">
            {litCount} / 5 Illuminated · {t.ch7.tapHint}
          </p>
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0">
            {medallions.map((m, idx) => {
              const isLit = nikkahLitMask[idx];
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => handleTapMedallion(idx)}
                  aria-pressed={isLit}
                  className={`flex min-h-18 w-32 shrink-0 snap-center flex-col items-center justify-center rounded-xl border p-2 text-center transition focus-visible:outline-2 focus-visible:outline-[#DDD8D3] sm:w-auto sm:rounded-2xl sm:p-2.5 ${
                    isLit
                      ? "border-[#DDD8D3] bg-[#8D8F7E] text-[#181A14] shadow-[0_0_16px_rgba(221,216,211,0.2)]"
                      : "border-[#8D8F7E]/45 bg-[#2F3229] text-[#A8AA9B] hover:border-[#8D8F7E]"
                  }`}
                >
                  <Flame
                    className={`mb-1 h-3.5 w-3.5 ${
                      isLit ? "text-[#181A14]" : "text-[#8D8F7E]"
                    }`}
                  />
                  <span
                    className={`text-[9px] uppercase tracking-widest ${
                      isLit ? "text-[#2A2C23]" : "text-[#8D8F7E]"
                    }`}
                  >
                    {m.label}
                  </span>
                  <span className="mt-0.5 text-[11px] font-semibold leading-tight sm:text-xs">
                    {isLit
                      ? m.value
                      : locale === "ml"
                      ? "ക്ലിക്ക് ചെയ്യുക"
                      : "Click here"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage B: Compact Countdown & Calendar Card spaced comfortably below */}
        {allLit && (
          <div
            data-ui-interactive="true"
            className="pointer-events-auto mx-auto w-full max-w-2xl space-y-3.5 rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/92 p-4 text-[#DDD8D3] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-5"
          >
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D8F7E]">
                {t.ch7.countdownTitle}
              </p>
              {countdown.isReached ? (
                <p className="mt-1.5 font-serif text-lg font-semibold text-[#DDD8D3]">
                  {t.ch7.celebrationArrived}
                </p>
              ) : (
                <div
                  className="mt-2 grid grid-cols-4 gap-1.5 text-center sm:gap-2"
                  aria-live="off"
                >
                  {[
                    { label: "Days", val: countdown.days },
                    { label: "Hours", val: countdown.hours },
                    { label: "Minutes", val: countdown.minutes },
                    { label: "Seconds", val: countdown.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-xl border border-[#8D8F7E]/45 bg-[#2F3229] px-1.5 py-2"
                    >
                      <div className="font-serif text-lg font-bold text-[#DDD8D3] sm:text-2xl">
                        {String(unit.val).padStart(2, "0")}
                      </div>
                      <div className="text-[9px] uppercase tracking-wider text-[#8D8F7E] sm:text-[10px]">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="text-center text-[10px] font-semibold uppercase tracking-wider text-[#8D8F7E]">
              {locale === "ml"
                ? "കലണ്ടറിൽ ചേർക്കാൻ ക്ലിക്ക് ചെയ്യുക"
                : "Click here to save event"}
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[nikkahEvent, weddingEvent].map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-xl border border-[#8D8F7E]/40 bg-[#2E3128] p-3"
                >
                  <p className="font-serif text-sm font-semibold text-[#DDD8D3] sm:text-base">
                    {evt.title} · {evt.dayLabel}
                  </p>
                  <p className="text-[11px] text-[#C6C3BC] sm:text-xs">
                    {evt.dateLabel}, {evt.timeLabel} ({evt.timezone})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <a
                      href={buildGoogleCalendarUrl(evt)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#DDD8D3]/45 bg-[#8D8F7E] px-2.5 py-1 text-[11px] font-semibold text-[#191B15] hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
                    >
                      <Calendar className="h-3 w-3 text-[#191B15]" />
                      <span>{t.ch7.addGoogle}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => triggerIcsDownload(evt)}
                      className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#8D8F7E]/60 bg-transparent px-2.5 py-1 text-[11px] font-semibold text-[#DDD8D3] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
                    >
                      <Download className="h-3 w-3 text-[#8D8F7E]" />
                      <span>{t.ch7.downloadIcs}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
