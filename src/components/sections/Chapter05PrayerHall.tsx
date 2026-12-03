"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

const SCROLL_MODAL_CARDS = {
  left: {
    src: "/images/WhatsApp%20Image%202026-12-01%20at%2023.53.45.jpeg",
    title: "Jasalu & Rinsa — Keepsake Card",
    titleMl: "ജസാലു & റിൻസ — ഓർമ്മ കാർഡ്",
    alt: "Couple keepsake invitation card for Jasalu & Rinsa — Sunday, 27 December 2026",
  },
  right: {
    src: "/images/WhatsApp%20Image%202026-12-01%20at%2023.57.27.jpeg",
    title: "Jasalu & Rinsa — Formal Wedding Invitation",
    titleMl: "ജസാലു & റിൻസ — ഔദ്യോഗിക ക്ഷണക്കത്ത്",
    alt: "Formal emerald and gold marble invitation card for Jasalu Rahman & Rinsa Illiyas",
  },
} as const;

export function Chapter05PrayerHall() {
  const locale = useWorldSelector((s) => s.locale);
  const activePrayerScrollModal = useWorldSelector((s) => s.activePrayerScrollModal);
  const t = DICTIONARY[locale];
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!activePrayerScrollModal) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        updateWorldState({ activePrayerScrollModal: null });
      } else if (e.key === "ArrowLeft") {
        updateWorldState({ activePrayerScrollModal: "left" });
      } else if (e.key === "ArrowRight") {
        updateWorldState({ activePrayerScrollModal: "right" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePrayerScrollModal]);

  const closeModal = () => {
    updateWorldState({ activePrayerScrollModal: null });
  };

  const activeCard = activePrayerScrollModal
    ? SCROLL_MODAL_CARDS[activePrayerScrollModal]
    : null;

  return (
    <SectionWrapper
      chapterIndex={4}
      ariaLabel="Family lineages and scrolls"
      className="flex min-h-[190dvh] flex-col justify-between px-4 pb-16 pt-24"
    >
      {/* Guidance text without destination hall title */}
      <div className="mx-auto max-w-lg rounded-2xl border border-[#8D8F7E]/65 bg-[#252720]/86 px-5 py-3 text-center text-[#DDD8D3] shadow-xl backdrop-blur-md">
        <p className="text-xs leading-relaxed text-[#D8D4CC] sm:text-sm">
          {t.ch5.subtitle}
        </p>
      </div>

      {/* Complete family names & 3D scroll modal */}
      <div
        data-ui-interactive="true"
        className="pointer-events-auto mx-auto w-full max-w-3xl"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/95 p-5 text-[#23251E] shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#525447]">
              {t.ch5.groomScrollHeading}
            </p>
            <p className="mt-2 font-serif text-lg font-semibold leading-relaxed text-[#1A1C15] sm:text-xl">
              {INVITATION_CONFIG.couple.groomFullLine}
            </p>
          </article>

          <article className="rounded-2xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/95 p-5 text-[#23251E] shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#525447]">
              {t.ch5.brideScrollHeading}
            </p>
            <p className="mt-2 font-serif text-lg font-semibold leading-relaxed text-[#1A1C15] sm:text-xl">
              {INVITATION_CONFIG.couple.brideFullLine}
            </p>
          </article>
        </div>
      </div>

      {/* Lightbox Modal opened directly by tapping Left or Right 3D Scroll */}
      {activePrayerScrollModal && activeCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="prayer-scroll-modal-title"
          data-ui-interactive="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#8D8F7E]/65 bg-[#252720] p-4 text-[#DDD8D3] shadow-2xl sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3
                id="prayer-scroll-modal-title"
                className="font-serif text-lg font-semibold text-[#DDD8D3] sm:text-xl"
              >
                {locale === "ml" ? activeCard.titleMl : activeCard.title}
              </h3>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#8D8F7E]/60 px-3.5 py-1.5 text-xs font-semibold text-[#DDD8D3] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
              >
                <X className="h-4 w-4" />
                <span>{t.ch6.closeGallery}</span>
              </button>
            </div>

            <div className="flex max-h-[70dvh] items-center justify-center overflow-hidden rounded-2xl border border-[#8D8F7E]/40 bg-[#1B1D17]">
              <img
                src={activeCard.src}
                alt={activeCard.alt}
                className="max-h-[68dvh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#8D8F7E]/25 pt-3">
              <button
                type="button"
                onClick={() => updateWorldState({ activePrayerScrollModal: "left" })}
                className={`min-h-10 flex-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#DDD8D3] ${
                  activePrayerScrollModal === "left"
                    ? "border-[#DDD8D3] bg-[#8D8F7E] text-[#191B15]"
                    : "border-[#8D8F7E]/50 text-[#DDD8D3] hover:bg-white/10"
                }`}
              >
                {locale === "ml" ? "ഇടത് ചുരുൾ" : "Left Scroll"}
              </button>
              <button
                type="button"
                onClick={() => updateWorldState({ activePrayerScrollModal: "right" })}
                className={`min-h-10 flex-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#DDD8D3] ${
                  activePrayerScrollModal === "right"
                    ? "border-[#DDD8D3] bg-[#8D8F7E] text-[#191B15]"
                    : "border-[#8D8F7E]/50 text-[#DDD8D3] hover:bg-white/10"
                }`}
              >
                {locale === "ml" ? "വലത് ചുരുൾ" : "Right Scroll"}
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionWrapper>
  );
}
