"use client";

import { useEffect, useRef, useState } from "react";
import {
  measureSections,
  updateScrollFromDom,
} from "@/lib/scrollStore";
import {
  getWorldState,
  updateWorldState,
  useWorldSelector,
  WorldSsrDefaultsContext,
} from "@/lib/worldState";
import { WorldCanvas } from "@/three/WorldCanvas";
import { PreloaderOverlay } from "@/components/PreloaderOverlay";
import { ChapterHeaderNav } from "@/components/ChapterHeaderNav";
import { Chapter01Opening } from "@/components/sections/Chapter01Opening";
import { Chapter02MosqueArrival } from "@/components/sections/Chapter02MosqueArrival";
import { Chapter03MinaretAscent } from "@/components/sections/Chapter03MinaretAscent";
import { Chapter04Threshold } from "@/components/sections/Chapter04Threshold";
import { Chapter05PrayerHall } from "@/components/sections/Chapter05PrayerHall";
import { Chapter06Story } from "@/components/sections/Chapter06Story";
import { Chapter07Nikkah } from "@/components/sections/Chapter07Nikkah";
import { Chapter08Celebrations } from "@/components/sections/Chapter08Celebrations";
import { Chapter09Venue } from "@/components/sections/Chapter09Venue";
import { Chapter10Hospitality } from "@/components/sections/Chapter10Hospitality";
import { Chapter11ScheduleGuide } from "@/components/sections/Chapter11ScheduleGuide";
import { Chapter12FamilyBlessings } from "@/components/sections/Chapter12FamilyBlessings";
import { Chapter13Finale } from "@/components/sections/Chapter13Finale";

interface InvitationShellProps {
  initialLang?: "en" | "ml";
  initialPreviewArabic?: boolean;
}

export function InvitationShell({
  initialLang = "en",
  initialPreviewArabic = false,
}: InvitationShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [hydrated, setHydrated] = useState(false);
  const locale = useWorldSelector((s) => s.locale);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const worldLoaded = useWorldSelector((s) => s.worldLoaded);

  // Initialize locale, optional Arabic preview param, and OS reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    updateWorldState({
      locale: initialLang,
      previewArabic: initialPreviewArabic,
      reducedMotion: mq.matches,
    });
    setHydrated(true);

    const onChange = (ev: MediaQueryListEvent) => {
      updateWorldState({ reducedMotion: ev.matches });
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [initialLang, initialPreviewArabic]);

  // Reflect active locale & reducedMotion onto <html> for proper typography & CSS overrides
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.setAttribute(
      "data-reduced-motion",
      reducedMotion ? "true" : "false"
    );
  }, [locale, reducedMotion]);

  // Measure all native sections and map scrollY to the single continuous Three.js camera path
  useEffect(() => {
    measureSections();
    updateScrollFromDom();

    let rafPending = false;
    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        updateScrollFromDom();
      });
    };

    let measureRaf = 0;
    let lastDocHeight = document.documentElement.scrollHeight;
    let lastVw = window.innerWidth;
    let lastVh = window.innerHeight;

    const scheduleMeasure = (force = false) => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        const nextDocHeight = document.documentElement.scrollHeight;
        const nextVw = window.innerWidth;
        const nextVh = window.innerHeight;
        if (
          force ||
          Math.abs(nextDocHeight - lastDocHeight) > 2 ||
          nextVw !== lastVw ||
          Math.abs(nextVh - lastVh) > 2
        ) {
          lastDocHeight = nextDocHeight;
          lastVw = nextVw;
          lastVh = nextVh;
          measureSections();
        }
      });
    };

    const onResize = () => scheduleMeasure(true);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (mainRef.current && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => scheduleMeasure(false));
      ro.observe(mainRef.current);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (measureRaf) cancelAnimationFrame(measureRaf);
      ro?.disconnect();
    };
  }, []);

  // Re-measure cleanly right when 1st-screen preloader finishes unlocking layout
  useEffect(() => {
    if (worldLoaded) {
      measureSections();
      updateScrollFromDom();
    }
  }, [worldLoaded]);

  void getWorldState;

  return (
    <WorldSsrDefaultsContext.Provider
      value={{
        locale: initialLang,
        previewArabic: initialPreviewArabic,
        hydrated,
      }}
    >
      <div
        ref={rootRef}
        className={`relative min-h-screen w-full touch-pan-y ${
          (hydrated ? locale : initialLang) === "ml" ? "font-malayalam" : ""
        }`}
      >
        {/* 1st-screen loading overlay until textures, fonts & all 3D chapters compile */}
        <PreloaderOverlay />

        {/* Single persistent Three.js canvas spanning the entire 13-chapter journey */}
        <WorldCanvas eventSourceRef={rootRef} />

        {/* Persistent header navigation: Chapter menu, Audio mute, Reduced motion, Language, Arabic preview */}
        <ChapterHeaderNav />

        {/* Native HTML document sections in exact reading order */}
        <main ref={mainRef} className="relative z-10 w-full">
          <Chapter01Opening />
          <Chapter02MosqueArrival />
          <Chapter03MinaretAscent />
          <Chapter04Threshold />
          <Chapter05PrayerHall />
          <Chapter06Story />
          <Chapter07Nikkah />
          <Chapter08Celebrations />
          <Chapter09Venue />
          <Chapter10Hospitality />
          <Chapter11ScheduleGuide />
          <Chapter12FamilyBlessings />
          <Chapter13Finale />
        </main>
      </div>
    </WorldSsrDefaultsContext.Provider>
  );
}
