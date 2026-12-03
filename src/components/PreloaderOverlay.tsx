"use client";

import { useEffect, useState } from "react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { useWorldSelector } from "@/lib/worldState";

/**
 * Fullscreen initial loading screen that locks scrolling while photography,
 * procedural textures, fonts, and all 11 3D chapters compile shaders up front.
 */
export function PreloaderOverlay() {
  const worldLoaded = useWorldSelector((s) => s.worldLoaded);
  const loadProgress = useWorldSelector((s) => s.loadProgress);
  const loadStage = useWorldSelector((s) => s.loadStage);
  const locale = useWorldSelector((s) => s.locale);
  const [dismissed, setDismissed] = useState(false);

  // Lock page scroll while preloading so user always begins cleanly at Chapter 1
  useEffect(() => {
    if (!worldLoaded) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      };
    }

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    const timer = window.setTimeout(() => setDismissed(true), 320);
    return () => window.clearTimeout(timer);
  }, [worldLoaded]);

  if (dismissed) return null;

  const pct = Math.min(100, Math.max(0, Math.round(loadProgress)));

  return (
    <div
      id="invitation-preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading wedding invitation"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#252720] px-6 text-center text-[#DDD8D3] transition-opacity duration-300 ${
        worldLoaded ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
      }`}
    >
      <div className="w-full max-w-sm rounded-3xl border border-[#8D8F7E]/45 bg-[#2E3128] px-6 py-8 shadow-lg">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D8F7E]">
          {INVITATION_CONFIG.openingLocationLine}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-wide text-[#DDD8D3] sm:text-4xl">
          {INVITATION_CONFIG.couple.shortTitle}
        </h2>
        <p className="mt-1 text-xs text-[#C6C3BC]">
          {INVITATION_CONFIG.openingNikkahBadge}
        </p>

        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[#C6C3BC]">
            <span>{locale === "ml" ? "ദൃശ്യങ്ങൾ ഒരുങ്ങുന്നു..." : loadStage}</span>
            <span className="tabular-nums text-[#DDD8D3]">{pct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C1E18]">
            <div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#8D8F7E] via-[#d4b064] to-[#DDD8D3] transition-transform duration-150 will-change-transform"
              style={{ transform: `scaleX(${(pct / 100).toFixed(3)})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
