"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { INVITATION_CONFIG } from "@/config/invitation";
import type { SupportedLocale } from "@/config/i18n";

export const WorldSsrDefaultsContext = createContext<{
  locale: SupportedLocale;
  previewArabic: boolean;
  hydrated: boolean;
}>({
  locale: "en",
  previewArabic: false,
  hydrated: false,
});

export interface PublicDuaEntry {
  id: string;
  message: string;
  createdAt: string;
  /** Deterministic lantern lane/position for rendering on the reflecting pool */
  laneSeed: number;
}

export interface WorldInteractiveState {
  locale: SupportedLocale;
  previewArabic: boolean;
  reducedMotion: boolean;
  audioEnabled: boolean;
  mosqueReady: boolean;
  worldLoaded: boolean;
  loadProgress: number;
  loadStage: string;

  // Chapter 4: Threshold
  girihManualReveal: number; // 0..1 contributed by pointer trace/taps
  doorLanternSwings: [number, number, number]; // impulse timestamp/amplitude

  // Chapter 5: Prayer Hall
  scrollsManualReveal: number; // 0..1 contributed by drag/tap
  activePrayerScrollModal: "left" | "right" | null;
  activeScrollPreview: "left" | "right" | null;

  // Chapter 6: Our Story
  activeStoryIndex: number;
  galleryOpen: boolean;
  galleryStartIndex: number;
  frameDragImpulses: number[];

  // Chapter 7: Nikkah 5 lights
  nikkahLitMask: [boolean, boolean, boolean, boolean, boolean];

  // Chapter 8: Celebrations courtyard tint
  activeCelebrationTint: "gold" | "emerald";

  // Chapter 9: Venue diorama rotation in radians
  venueRotationY: number;

  // Chapter 10: Hospitality pavilion lamps lit (0..3)
  hospitalityLampsLit: number;

  // Chapter 11: Schedule & Etiquette active tab ("nikkah" | "wedding" | "wayanad")
  activeScheduleTab: "nikkah" | "wedding" | "wayanad";

  // Chapter 12: Garden reflecting pool petals & silent lantern keepsake
  poolPetalsDrifting: number;
  localPetalBurstCounter: number;

  // Chapter 13: Thousand Lanterns finale
  finaleLit: boolean;
  finaleLitAtMs: number | null;
  finaleProgress: number; // 0..1 wave completion
}

const initialState: WorldInteractiveState = {
  locale: "en",
  previewArabic: false,
  reducedMotion: false,
  audioEnabled: false,
  mosqueReady: false,
  worldLoaded: false,
  loadProgress: 0,
  loadStage: "Initializing estate...",

  girihManualReveal: 0,
  doorLanternSwings: [0, 0, 0],

  scrollsManualReveal: 0,
  activeScrollPreview: null,
  activePrayerScrollModal: null,

  activeStoryIndex: 0,
  galleryOpen: false,
  galleryStartIndex: 0,
  frameDragImpulses: INVITATION_CONFIG.storyMoments.map(() => 0),

  nikkahLitMask: [false, false, false, false, false],

  activeCelebrationTint: "gold",

  venueRotationY: -0.35,

  hospitalityLampsLit: 1,

  activeScheduleTab: "nikkah",

  poolPetalsDrifting: 24,
  localPetalBurstCounter: 0,

  finaleLit: false,
  finaleLitAtMs: null,
  finaleProgress: 0,
};

let state: WorldInteractiveState = { ...initialState };
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((l) => l());
}

export function getWorldState(): WorldInteractiveState {
  return state;
}

export function updateWorldState(
  updater:
    | Partial<WorldInteractiveState>
    | ((prev: WorldInteractiveState) => WorldInteractiveState)
): void {
  if (typeof updater === "function") {
    state = updater(state);
  } else {
    state = { ...state, ...updater };
  }
  emit();
}

export function subscribeWorldState(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useWorldState(): WorldInteractiveState {
  const s = useSyncExternalStore(subscribeWorldState, getWorldState, () => initialState);
  const ssrCtx = useContext(WorldSsrDefaultsContext);
  if (!ssrCtx.hydrated) {
    return { ...s, locale: ssrCtx.locale, previewArabic: ssrCtx.previewArabic };
  }
  return s;
}

export function useWorldSelector<T>(selector: (s: WorldInteractiveState) => T): T {
  const ssrCtx = useContext(WorldSsrDefaultsContext);
  const ssrState = useMemo(
    () => ({
      ...initialState,
      locale: ssrCtx.locale,
      previewArabic: ssrCtx.previewArabic,
    }),
    [ssrCtx.locale, ssrCtx.previewArabic]
  );
  return useSyncExternalStore(
    subscribeWorldState,
    () => selector(getWorldState()),
    () => selector(ssrState)
  );
}

export function lightNikkahPanel(index: number): void {
  if (index < 0 || index > 4) return;
  updateWorldState((prev) => {
    if (prev.nikkahLitMask[index]) return prev;
    const nextMask = [...prev.nikkahLitMask] as [
      boolean,
      boolean,
      boolean,
      boolean,
      boolean
    ];
    nextMask[index] = true;
    return { ...prev, nikkahLitMask: nextMask };
  });
}

export function lightAllNikkahPanels(): void {
  updateWorldState((prev) => {
    if (prev.nikkahLitMask.every(Boolean)) return prev;
    return { ...prev, nikkahLitMask: [true, true, true, true, true] };
  });
}

export function countNikkahLit(
  mask: [boolean, boolean, boolean, boolean, boolean]
): number {
  let count = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i]) count++;
  }
  return count;
}

export function triggerLanternWave(): void {
  updateWorldState((prev) => {
    if (prev.finaleLit) return prev;
    return {
      ...prev,
      finaleLit: true,
      finaleLitAtMs: performance.now(),
    };
  });
}
