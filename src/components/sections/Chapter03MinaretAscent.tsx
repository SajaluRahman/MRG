"use client";

import { INVITATION_CONFIG } from "@/config/invitation";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter03MinaretAscent() {
  return (
    <SectionWrapper
      chapterIndex={2}
      ariaLabel="Couple invitation message"
      className="flex min-h-[155dvh] flex-col justify-between px-4 py-24"
    >
      {/* Reveal both invitation lines clearly during the upward camera glide (without destination banner) */}
      <div className="pt-10 text-center">
        <p className="mx-auto inline-block rounded-2xl border border-[#8D8F7E]/60 bg-[#DDD8D3]/92 px-5 py-3 font-serif text-xl font-semibold text-[#1E2019] shadow-xl backdrop-blur-md sm:text-2xl">
          {INVITATION_CONFIG.minaretLines[0]}
        </p>
      </div>

      <div className="pb-12 text-center">
        <p className="mx-auto inline-block rounded-2xl border border-[#8D8F7E]/60 bg-[#252720]/90 px-5 py-3 font-serif text-xl font-semibold text-[#DDD8D3] shadow-xl backdrop-blur-md sm:text-2xl">
          {INVITATION_CONFIG.minaretLines[1]}
        </p>
      </div>
    </SectionWrapper>
  );
}
