"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { getPerChapterProgress, subscribeScrollProgress } from "@/lib/scrollStore";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

function StandInArtwork({
  motif,
  altText,
  standInLabel,
}: {
  motif: "hills" | "lantern" | "arch" | "jasmine" | "crescent";
  altText: string;
  standInLabel: string;
}) {
  return (
    <div
      role="img"
      aria-label={altText}
      className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-[#8D8F7E]/55 bg-gradient-to-b from-[#555748] to-[#2C2E26] p-4 text-center"
    >
      <svg
        viewBox="0 0 120 72"
        className="h-16 w-28 text-[#DDD8D3]"
        aria-hidden="true"
      >
        {motif === "hills" && (
          <>
            <path d="M8 62 Q40 16 70 46 Q92 22 112 62 Z" fill="currentColor" opacity="0.32" />
            <circle cx="60" cy="22" r="9" fill="currentColor" opacity="0.65" />
          </>
        )}
        {motif === "lantern" && (
          <path
            d="M60 10 L76 26 L72 54 L60 64 L48 54 L44 26 Z"
            fill="currentColor"
            opacity="0.35"
            stroke="currentColor"
            strokeWidth="2"
          />
        )}
        {motif === "arch" && (
          <path
            d="M34 64 L34 32 Q34 12 60 8 Q86 12 86 32 L86 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
        )}
        {motif === "jasmine" && (
          <>
            {[0, 45, 90, 135].map((deg) => (
              <ellipse
                key={deg}
                cx="60"
                cy="36"
                rx="7"
                ry="20"
                fill="currentColor"
                opacity="0.6"
                transform={`rotate(${deg} 60 36)`}
              />
            ))}
          </>
        )}
        {motif === "crescent" && (
          <path
            d="M68 14 A22 22 0 1 0 68 58 A17 17 0 1 1 68 14 Z"
            fill="currentColor"
            opacity="0.78"
          />
        )}
      </svg>
      <span className="mt-2 text-[11px] font-medium uppercase tracking-wider text-[#DDD8D3]/90">
        {standInLabel}
      </span>
    </div>
  );
}

export function Chapter06Story() {
  const locale = useWorldSelector((s) => s.locale);
  const activeStoryIndex = useWorldSelector((s) => s.activeStoryIndex);
  const galleryOpen = useWorldSelector((s) => s.galleryOpen);
  const galleryStartIndex = useWorldSelector((s) => s.galleryStartIndex);
  const t = DICTIONARY[locale];
  const moments = INVITATION_CONFIG.storyMoments;

  const [modalIndex, setModalIndex] = useState(0);
  const vinePathRef = useRef<SVGPathElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setModalIndex(galleryStartIndex);
  }, [galleryStartIndex]);

  // Animate the flowing arabesque vine beneath the active story moment without React re-renders
  useEffect(() => {
    const syncVine = () => {
      if (vinePathRef.current) {
        const p = getPerChapterProgress(5);
        vinePathRef.current.style.strokeDashoffset = `${Math.round((1 - p) * 420)}`;
      }
    };
    syncVine();
    return subscribeScrollProgress(syncVine);
  }, []);

  // Return focus cleanly to the gallery trigger on Escape or Close
  useEffect(() => {
    if (!galleryOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        updateWorldState({ galleryOpen: false });
        setTimeout(() => triggerBtnRef.current?.focus(), 0);
      } else if (e.key === "ArrowLeft") {
        setModalIndex((i) => (i - 1 + moments.length) % moments.length);
      } else if (e.key === "ArrowRight") {
        setModalIndex((i) => (i + 1) % moments.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryOpen, moments.length]);

  const currentMoment = moments[activeStoryIndex] ?? moments[0];
  const modalMoment = moments[modalIndex] ?? moments[0];

  const handleCloseGallery = () => {
    updateWorldState({ galleryOpen: false });
    setTimeout(() => triggerBtnRef.current?.focus(), 0);
  };

  return (
    <SectionWrapper
      chapterIndex={5}
      className="min-h-[165dvh] px-3 py-8 sm:px-4 sm:py-12"
    >
      {/* Compact top header & bottom bar leaving the middle clear for both hanging 3D portrait frames */}
      <div className="sticky top-14 flex min-h-[calc(100dvh-4.25rem)] flex-col justify-between py-2 sm:top-16 sm:min-h-[82dvh] sm:py-4">
        <div className="mx-auto max-w-md rounded-2xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/90 px-4 py-2 text-center text-[#23251E] shadow-lg backdrop-blur-md">
          <h2
            id="chapter-6-heading"
            className="font-serif text-xl font-semibold text-[#1E2019] sm:text-2xl"
          >
            {t.ch6.heading}
          </h2>
          <p className="mt-0.5 text-[11px] leading-snug text-[#3E4036] sm:text-xs">
            {t.ch6.subtitle}
          </p>
        </div>

        {/* Ultra-compact Story Card so the 3D courtyard frames remain visible above */}
        <div
          data-ui-interactive="true"
          className="pointer-events-auto mx-auto mt-auto w-full max-w-lg rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/90 p-3.5 text-[#DDD8D3] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-4"
        >
          <div className="mb-2 flex items-center justify-between gap-2 text-[10px] text-[#8D8F7E] sm:text-xs">
            <span className="font-semibold uppercase tracking-widest text-[#C9C7BA]">
              {currentMoment.chapterLabel} · {currentMoment.dateOrSeason}
            </span>
            <span>
              {activeStoryIndex + 1} / {moments.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-[#8D8F7E]/45 sm:h-20 sm:w-16">
              {currentMoment.imageUrl ? (
                <img
                  src={currentMoment.imageUrl}
                  alt={currentMoment.altText}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <StandInArtwork
                  motif={currentMoment.placeholderMotif}
                  altText={currentMoment.altText}
                  standInLabel={t.ch6.standInLabel}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-serif text-base font-semibold text-[#DDD8D3] sm:text-xl">
                {locale === "ml" ? currentMoment.titleMl : currentMoment.title}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#C9C7BF] sm:text-sm">
                {locale === "ml" ? currentMoment.captionMl : currentMoment.caption}
              </p>
            </div>
          </div>

          {/* Flowing arabesque vine hairline */}
          <svg
            viewBox="0 0 420 20"
            className="my-2 h-3.5 w-full text-[#8D8F7E]"
            aria-hidden="true"
          >
            <path
              ref={vinePathRef}
              d="M4 10 Q 55 2, 105 10 T 210 10 T 315 10 T 416 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="420"
              strokeDashoffset={420}
            />
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {moments.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateWorldState({ activeStoryIndex: idx })}
                  aria-label={`Select ${m.title}`}
                  aria-current={idx === activeStoryIndex ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-[#DDD8D3] ${
                    idx === activeStoryIndex
                      ? "w-7 bg-[#DDD8D3]"
                      : "w-2.5 bg-[#8D8F7E]/50 hover:bg-[#8D8F7E]"
                  }`}
                />
              ))}
            </div>

            <button
              ref={triggerBtnRef}
              type="button"
              onClick={() =>
                updateWorldState({
                  galleryOpen: true,
                  galleryStartIndex: activeStoryIndex,
                })
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DDD8D3]/45 bg-[#8D8F7E] px-3.5 py-1.5 text-xs font-semibold text-[#191B15] transition hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDD8D3]"
            >
              <Images className="h-3.5 w-3.5 text-[#191B15]" />
              <span>{t.ch6.openGallery} · Click here</span>
            </button>
          </div>
        </div>
      </div>

      {/* Accessible Story Gallery Modal */}
      {galleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-gallery-title"
          data-ui-interactive="true"
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-xl rounded-3xl border border-[#8D8F7E]/65 bg-[#252720] p-5 text-[#DDD8D3] shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#8D8F7E]">
                  {modalMoment.chapterLabel} · {modalIndex + 1} / {moments.length}
                </p>
                <h3
                  id="story-gallery-title"
                  className="font-serif text-2xl font-semibold text-[#DDD8D3]"
                >
                  {locale === "ml" ? modalMoment.titleMl : modalMoment.title}
                </h3>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleCloseGallery}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#8D8F7E]/60 px-3.5 py-1.5 text-xs font-semibold text-[#DDD8D3] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
              >
                <X className="h-4 w-4" />
                <span>{t.ch6.closeGallery}</span>
              </button>
            </div>

            <div className="flex max-h-[66dvh] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#8D8F7E]/40 bg-[#1B1D17]">
              {modalMoment.imageUrl ? (
                <img
                  src={modalMoment.imageUrl}
                  alt={modalMoment.altText}
                  className="max-h-[64dvh] w-auto max-w-full object-contain"
                />
              ) : (
                <StandInArtwork
                  motif={modalMoment.placeholderMotif}
                  altText={modalMoment.altText}
                  standInLabel={t.ch6.standInLabel}
                />
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#C9C7BF]">
              {locale === "ml" ? modalMoment.captionMl : modalMoment.caption}
            </p>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#8D8F7E]/25 pt-4">
              <button
                type="button"
                onClick={() =>
                  setModalIndex((i) => (i - 1 + moments.length) % moments.length)
                }
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#8D8F7E]/60 px-4 py-2 text-xs font-semibold text-[#DDD8D3] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
              >
                <ChevronLeft className="h-4 w-4 text-[#8D8F7E]" />
                <span>{t.ch6.prevMoment}</span>
              </button>

              <button
                type="button"
                onClick={() => setModalIndex((i) => (i + 1) % moments.length)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#8D8F7E]/60 px-4 py-2 text-xs font-semibold text-[#DDD8D3] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
              >
                <span>{t.ch6.nextMoment}</span>
                <ChevronRight className="h-4 w-4 text-[#8D8F7E]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionWrapper>
  );
}
