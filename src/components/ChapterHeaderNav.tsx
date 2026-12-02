"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Languages,
  Menu,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CHAPTERS } from "@/config/chapters";
import { DICTIONARY } from "@/config/i18n";
import {
  scrollRuntime,
  scrollToChapter,
  subscribeScrollProgress,
  useScrollDiscrete,
} from "@/lib/scrollStore";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";

export function ChapterHeaderNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const { activeChapterIndex } = useScrollDiscrete();
  const locale = useWorldSelector((s) => s.locale);
  const audioEnabled = useWorldSelector((s) => s.audioEnabled);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const previewArabic = useWorldSelector((s) => s.previewArabic);
  const t = DICTIONARY[locale];

  // Zero-layout scroll progress bar update triggered only on scroll events
  useEffect(() => {
    const syncBar = () => {
      if (progressBarRef.current) {
        const scale = Math.min(1, Math.max(0, scrollRuntime.normalizedProgress));
        progressBarRef.current.style.transform = `scaleX(${scale.toFixed(4)})`;
      }
    };
    syncBar();
    return subscribeScrollProgress(syncBar);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const toggleAudio = () => {
    const next = ambientAudio.toggle();
    updateWorldState({ audioEnabled: next });
    if (next) {
      ambientAudio.updateMoodMix(CHAPTERS[activeChapterIndex]?.mood ?? "dawn");
      ambientAudio.playQuietChime(1.0);
    }
  };

  const toggleReducedMotion = () => {
    updateWorldState((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  };

  const toggleLocale = () => {
    updateWorldState((prev) => ({
      ...prev,
      locale: prev.locale === "en" ? "ml" : "en",
    }));
  };

  const toggleArabicPreview = () => {
    updateWorldState((prev) => ({ ...prev, previewArabic: !prev.previewArabic }));
  };

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-40"
      data-ui-interactive="true"
    >
      {/* Top journey progress hairline */}
      <div className="h-[3px] w-full bg-black/25">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#8D8F7E] via-[#DDD8D3] to-[#8D8F7E] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-5 sm:py-2.5">
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="chapter-drawer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#8D8F7E]/70 bg-[#252720]/88 px-3 py-1.5 text-xs font-medium tracking-wide text-[#DDD8D3] shadow-lg backdrop-blur-md transition hover:border-[#DDD8D3] hover:bg-[#35382f] sm:min-h-10 sm:gap-2 sm:px-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDD8D3]"
          >
            {menuOpen ? <X className="h-4 w-4 text-[#DDD8D3]" /> : <Menu className="h-4 w-4 text-[#DDD8D3]" />}
            <span>{t.nav.chapters}</span>
            <span className="hidden text-[#8D8F7E] sm:inline">
              · {activeChapterIndex + 1}/{CHAPTERS.length}
            </span>
          </button>
        </div>

        <nav
          aria-label="Experience controls"
          className="pointer-events-auto flex flex-nowrap items-center justify-end gap-1 sm:gap-2"
        >
          <button
            type="button"
            onClick={toggleAudio}
            aria-pressed={audioEnabled}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#8D8F7E]/65 bg-[#252720]/88 px-2.5 py-1.5 text-xs font-medium text-[#DDD8D3] shadow-md backdrop-blur-md transition hover:border-[#DDD8D3] sm:min-h-10 sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDD8D3]"
            title={audioEnabled ? t.nav.soundOn : t.nav.soundOff}
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4 text-[#DDD8D3]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#8D8F7E]" />
            )}
            <span className="hidden sm:inline">
              {audioEnabled ? t.nav.soundOn : t.nav.soundOff}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#8D8F7E]/65 bg-[#252720]/88 px-2.5 py-1.5 text-xs font-medium text-[#DDD8D3] shadow-md backdrop-blur-md transition hover:border-[#DDD8D3] sm:min-h-10 sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDD8D3]"
            title={reducedMotion ? t.nav.reducedMotionOn : t.nav.reducedMotionOff}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#8D8F7E]" />
            <span className="hidden md:inline">
              {reducedMotion ? t.nav.reducedMotionOn : t.nav.reducedMotionOff}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#8D8F7E]/65 bg-[#252720]/88 px-2.5 py-1.5 text-[11px] font-medium text-[#DDD8D3] shadow-md backdrop-blur-md transition hover:border-[#DDD8D3] sm:min-h-10 sm:gap-1.5 sm:px-3 sm:text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDD8D3]"
            title={t.nav.languageLabel}
          >
            <Languages className="h-3.5 w-3.5 text-[#8D8F7E]" />
            <span className="sm:hidden">{locale === "en" ? "ML" : "EN"}</span>
            <span className="hidden sm:inline">{t.nav.languageLabel}</span>
          </button>

          <button
            type="button"
            onClick={toggleArabicPreview}
            aria-pressed={previewArabic}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#8D8F7E]/65 bg-[#252720]/88 px-2.5 py-1.5 text-xs font-medium text-[#DDD8D3] shadow-md backdrop-blur-md transition hover:border-[#DDD8D3] sm:min-h-10 sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDD8D3]"
            title={previewArabic ? t.nav.arabicPreviewOn : t.nav.arabicPreviewOff}
          >
            <BookOpen className="h-3.5 w-3.5 text-[#8D8F7E]" />
            <span className="hidden lg:inline">
              {previewArabic ? t.nav.arabicPreviewOn : t.nav.arabicPreviewOff}
            </span>
          </button>
        </nav>
      </div>

      {/* Accessible Chapter Menu Drawer */}
      {menuOpen && (
        <div
          id="chapter-drawer"
          role="dialog"
          aria-label="Chapters navigation"
          className="pointer-events-auto mx-3 mt-1 max-h-[75dvh] max-w-sm overflow-y-auto rounded-2xl border border-[#8D8F7E]/60 bg-[#252720]/95 p-3 text-[#DDD8D3] shadow-2xl backdrop-blur-xl sm:mx-5"
        >
          <div className="mb-2 flex items-center justify-between border-b border-[#8D8F7E]/30 pb-2">
            <span className="font-serif text-base font-semibold tracking-wide text-[#DDD8D3]">
              Jasalu &amp; Rinsa — Wayanad
            </span>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuBtnRef.current?.focus();
              }}
              className="rounded-lg p-1.5 text-[#8D8F7E] hover:bg-white/10 hover:text-[#DDD8D3] focus-visible:outline-2 focus-visible:outline-[#DDD8D3]"
              aria-label="Close chapters menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ol className="space-y-1">
            {CHAPTERS.map((ch) => {
              const isCurrent = ch.index === activeChapterIndex;
              return (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      scrollToChapter(ch.index, reducedMotion);
                    }}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition focus-visible:outline-2 focus-visible:outline-[#DDD8D3] ${
                      isCurrent
                        ? "border border-[#DDD8D3]/45 bg-[#8D8F7E] font-semibold text-[#181A14]"
                        : "text-[#DDD8D3] hover:bg-[#8D8F7E]/20"
                    }`}
                  >
                    <span>{locale === "ml" ? ch.titleMl : ch.title}</span>
                    <span
                      className={`text-[11px] uppercase tracking-widest ${
                        isCurrent ? "text-[#252720]" : "text-[#8D8F7E]"
                      }`}
                    >
                      {ch.mood}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </header>
  );
}
