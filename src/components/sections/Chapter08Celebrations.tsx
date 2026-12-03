"use client";

import { useState, type MouseEvent } from "react";
import { RotateCw } from "lucide-react";
import { INVITATION_CONFIG, type EventRecord } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

function CelebrationCard({
  event,
  locale,
  reducedMotion,
  flipToDetailsLabel,
  flipToFrontLabel,
  swatchConfirmNote,
}: {
  event: EventRecord;
  locale: "en" | "ml";
  reducedMotion: boolean;
  flipToDetailsLabel: string;
  flipToFrontLabel: string;
  swatchConfirmNote: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const activateTint = () => {
    updateWorldState({ activeCelebrationTint: event.themeTint });
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || typeof window === "undefined" || window.innerWidth < 768) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <article
      onMouseEnter={activateTint}
      onFocus={activateTint}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: "transform 180ms ease-out",
            }
      }
      className="w-[84vw] max-w-md shrink-0 snap-center rounded-3xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/94 text-[#23251E] shadow-2xl backdrop-blur-lg md:w-full"
    >
      {!flipped ? (
        <div className="flex h-full flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-[#8D8F7E]/45 sm:h-44">
              <img
                src={event.cardImage}
                alt={event.cardImageAlt}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#525447]">
                {locale === "ml" ? event.meaningMl : event.meaning}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1E2019]">
                {locale === "ml" ? event.titleMl : event.title}
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#2E3027]">
                {event.dayLabel}, {event.dateLabel} · {event.timeLabel}
              </p>
              <p className="mt-0.5 text-xs text-[#5A5D50]">{event.timezone}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3E4036]">
                {event.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              activateTint();
              setFlipped(true);
            }}
            aria-expanded={false}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#5D5F50] bg-[#8D8F7E] px-4 py-2 text-xs font-semibold text-[#191B15] transition hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-[#252720]"
          >
            <RotateCw className="h-3.5 w-3.5 text-[#191B15]" />
            <span>{flipToDetailsLabel} · Click here</span>
          </button>
        </div>
      ) : (
        <div className="flex h-full min-h-[25rem] flex-col justify-between p-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#525447]">
                {locale === "ml" ? event.titleMl : event.title} — Details
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold text-[#1E2019]">
                {event.venueName}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#3E4036]">
                {event.venueAddress}
              </p>
            </div>

            <div className="rounded-2xl border border-[#8D8F7E]/45 bg-[#CFCAC3] p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4A4D40]">
                Dress Code
              </p>
              <p className="mt-1 text-sm text-[#23251E]">
                {locale === "ml" ? event.dressCodeMl : event.dressCode}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#525447]">
                {swatchConfirmNote}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {event.colorSwatches.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="flex items-center gap-2 rounded-xl border border-[#8D8F7E]/45 bg-[#CFCAC3] px-2.5 py-2"
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-black/25"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-[#23251E]">
                      {locale === "ml" ? swatch.nameMl : swatch.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              activateTint();
              setFlipped(false);
            }}
            aria-expanded={true}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#8D8F7E] bg-[#252720] px-4 py-2 text-xs font-semibold text-[#DDD8D3] transition hover:bg-[#35382F] focus-visible:outline-2 focus-visible:outline-[#252720]"
          >
            <RotateCw className="h-3.5 w-3.5 text-[#8D8F7E]" />
            <span>{flipToFrontLabel} · Click here</span>
          </button>
        </div>
      )}
    </article>
  );
}

export function Chapter08Celebrations() {
  const locale = useWorldSelector((s) => s.locale);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const t = DICTIONARY[locale];

  return (
    <SectionWrapper
      chapterIndex={7}
      className="flex min-h-[155dvh] flex-col justify-between px-3 pb-16 pt-24 sm:px-5"
    >
      {/* Event schedule header */}
      <div className="mx-auto mb-6 max-w-lg rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/88 px-5 py-3 text-center text-[#DDD8D3] shadow-xl backdrop-blur-md">
        <h2
          id="chapter-8-heading"
          className="font-serif text-2xl font-semibold text-[#DDD8D3] sm:text-3xl"
        >
          {t.ch8.heading}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#C9C7BF] sm:text-sm">
          {t.ch8.subtitle}
        </p>
      </div>

      {/* Data-driven flexible cards: horizontally scrollable on narrow phones, grid on md+ */}
      <div
        data-ui-interactive="true"
        onScroll={(e) => {
          const container = e.currentTarget;
          const centerX = container.scrollLeft + container.clientWidth * 0.5;
          const children = Array.from(container.children) as HTMLElement[];
          let closestIdx = 0;
          let minDist = Infinity;
          children.forEach((child, idx) => {
            const childCenter = child.offsetLeft + child.offsetWidth * 0.5;
            const dist = Math.abs(childCenter - centerX);
            if (dist < minDist) {
              minDist = dist;
              closestIdx = idx;
            }
          });
          const evt = INVITATION_CONFIG.events[closestIdx];
          if (evt) {
            updateWorldState({ activeCelebrationTint: evt.themeTint });
          }
        }}
        className="pointer-events-auto mx-auto flex w-full max-w-4xl snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4 md:grid md:grid-cols-2 md:overflow-visible"
      >
        {INVITATION_CONFIG.events.map((event) => (
          <CelebrationCard
            key={event.id}
            event={event}
            locale={locale}
            reducedMotion={reducedMotion}
            flipToDetailsLabel={t.ch8.flipToDetails}
            flipToFrontLabel={t.ch8.flipToFront}
            swatchConfirmNote={t.ch8.swatchConfirmNote}
          />
        ))}
      </div>
    </SectionWrapper>
  );
}
