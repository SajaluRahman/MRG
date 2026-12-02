"use client";

import { useSyncExternalStore } from "react";
import { CHAPTERS } from "@/config/chapters";

export interface MeasuredSection {
  index: number;
  id: string;
  top: number;
  height: number;
}

export interface ScrollRuntime {
  scrollY: number;
  viewportHeight: number;
  viewportWidth: number;
  isPortrait: boolean;
  /** Continuous chapter coordinate from 0.0 (start of ch1) to 13.0 (end of ch13) */
  continuousChapter: number;
  /** Normalized 0..1 across full document */
  normalizedProgress: number;
  /** Active chapter index 0..12 */
  activeChapterIndex: number;
  /** Progress 0..1 within active chapter */
  activeChapterProgress: number;
  /** Pointer normalized coordinates (-1..1) */
  pointerX: number;
  pointerY: number;
}

export const scrollRuntime: ScrollRuntime = {
  scrollY: 0,
  viewportHeight: 800,
  viewportWidth: 1200,
  isPortrait: false,
  continuousChapter: 0,
  normalizedProgress: 0,
  activeChapterIndex: 0,
  activeChapterProgress: 0,
  pointerX: 0,
  pointerY: 0,
};

let measuredSections: MeasuredSection[] = [];
const measuredByIndex = new Map<number, MeasuredSection>();
const chapterElements = new Map<number, HTMLElement>();
const listeners = new Set<() => void>();
const progressListeners = new Set<() => void>();

interface DiscreteSnapshot {
  activeChapterIndex: number;
  isPortrait: boolean;
}

let snapshot: DiscreteSnapshot = {
  activeChapterIndex: 0,
  isPortrait: false,
};

function notifyDiscrete(): void {
  if (
    snapshot.activeChapterIndex === scrollRuntime.activeChapterIndex &&
    snapshot.isPortrait === scrollRuntime.isPortrait
  ) {
    return;
  }
  snapshot = {
    activeChapterIndex: scrollRuntime.activeChapterIndex,
    isPortrait: scrollRuntime.isPortrait,
  };
  listeners.forEach((fn) => fn());
}

export function subscribeScrollDiscrete(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function subscribeScrollProgress(listener: () => void): () => void {
  progressListeners.add(listener);
  return () => progressListeners.delete(listener);
}

export function getScrollDiscreteSnapshot(): DiscreteSnapshot {
  return snapshot;
}

export function useScrollDiscrete(): DiscreteSnapshot {
  return useSyncExternalStore(
    subscribeScrollDiscrete,
    getScrollDiscreteSnapshot,
    getScrollDiscreteSnapshot
  );
}

export function registerChapterElement(index: number, el: HTMLElement | null): void {
  if (el) {
    chapterElements.set(index, el);
  } else {
    chapterElements.delete(index);
  }
}

/**
 * Measures all registered native document sections in document coordinates.
 */
export function measureSections(): MeasuredSection[] {
  if (typeof window === "undefined") return [];

  const scrollTop = window.scrollY || window.pageYOffset || 0;
  const list: MeasuredSection[] = [];

  for (let i = 0; i < CHAPTERS.length; i++) {
    const el = chapterElements.get(i);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    list.push({
      index: i,
      id: CHAPTERS[i].id,
      top: rect.top + scrollTop,
      height: Math.max(1, rect.height),
    });
  }

  measuredSections = list;
  measuredByIndex.clear();
  for (let i = 0; i < list.length; i++) {
    measuredByIndex.set(list[i].index, list[i]);
  }
  updateScrollFromDom();
  return list;
}

export function getMeasuredSections(): MeasuredSection[] {
  return measuredSections;
}

/**
 * Maps current scrollY against measured sections into one monotonic continuousChapter [0..13].
 */
export function updateScrollFromDom(): void {
  if (typeof window === "undefined") return;

  const vw = window.innerWidth;
  const vh = Math.max(1, window.innerHeight);
  const sy = Math.max(0, window.scrollY || window.pageYOffset || 0);

  scrollRuntime.scrollY = sy;
  scrollRuntime.viewportWidth = vw;
  scrollRuntime.viewportHeight = vh;
  scrollRuntime.isPortrait = vw < 768 || vw / vh < 0.8;

  if (measuredSections.length === 0) {
    notifyDiscrete();
    return;
  }

  // Anchor reading position around upper-third of viewport so chapter transitions feel natural
  const anchorY = sy + vh * 0.28;
  const first = measuredSections[0];
  const last = measuredSections[measuredSections.length - 1];
  const totalSpan = Math.max(1, last.top + last.height - first.top);

  scrollRuntime.normalizedProgress = Math.min(
    1,
    Math.max(0, sy / Math.max(1, document.documentElement.scrollHeight - vh))
  );

  // Locate active measured section
  let activeIdx = 0;
  let localFrac = 0;

  if (anchorY <= first.top) {
    activeIdx = 0;
    localFrac = 0;
  } else if (anchorY >= last.top + last.height) {
    activeIdx = last.index;
    localFrac = 1;
  } else {
    for (let i = 0; i < measuredSections.length; i++) {
      const sec = measuredSections[i];
      const nextTop =
        i + 1 < measuredSections.length
          ? measuredSections[i + 1].top
          : sec.top + sec.height;
      const span = Math.max(1, nextTop - sec.top);
      if (anchorY >= sec.top && anchorY < nextTop) {
        activeIdx = sec.index;
        localFrac = Math.min(1, Math.max(0, (anchorY - sec.top) / span));
        break;
      }
    }
  }

  // Smoothly keep continuousChapter bounded inside [0, CHAPTERS.length]
  const rawContinuous = activeIdx + localFrac;
  scrollRuntime.continuousChapter = Math.min(
    CHAPTERS.length,
    Math.max(0, rawContinuous)
  );
  scrollRuntime.activeChapterIndex = Math.min(CHAPTERS.length - 1, activeIdx);
  scrollRuntime.activeChapterProgress = localFrac;

  void totalSpan;
  notifyDiscrete();
  progressListeners.forEach((fn) => fn());
}

export function scrollToChapter(index: number, reducedMotion: boolean): void {
  if (typeof window === "undefined") return;
  const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
  const sec = measuredSections.find((s) => s.index === clamped);
  const el = chapterElements.get(clamped);

  let targetTop = 0;
  if (sec) {
    targetTop = Math.max(0, sec.top - (clamped === 0 ? 0 : window.innerHeight * 0.14));
  } else if (el) {
    const rect = el.getBoundingClientRect();
    targetTop = Math.max(
      0,
      rect.top + window.scrollY - (clamped === 0 ? 0 : window.innerHeight * 0.14)
    );
  }

  window.scrollTo({
    top: targetTop,
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

export function getPerChapterProgress(chapterIndex: number): number {
  const sec = measuredByIndex.get(chapterIndex);
  if (!sec || typeof window === "undefined") return 0;
  const vh = Math.max(1, scrollRuntime.viewportHeight);
  const sy = scrollRuntime.scrollY;
  const start = Math.max(0, sec.top - vh * 0.35);
  const end = sec.top + Math.max(vh * 0.4, sec.height - vh * 0.35);
  const span = Math.max(1, end - start);
  return Math.min(1, Math.max(0, (sy - start) / span));
}
