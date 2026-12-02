"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import { DICTIONARY } from "@/config/i18n";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { SectionWrapper } from "@/components/sections/SectionWrapper";

export function Chapter09Venue() {
  const locale = useWorldSelector((s) => s.locale);
  const t = DICTIONARY[locale];
  const [notesOpen, setNotesOpen] = useState(false);

  const rotateDiorama = (deltaRad: number) => {
    updateWorldState((prev) => ({
      ...prev,
      venueRotationY: prev.venueRotationY + deltaRad,
    }));
  };

  const whatsappHref = `https://wa.me/${INVITATION_CONFIG.venue.whatsappNumber}?text=${encodeURIComponent(
    "Assalamu alaikum, inquiring about Jasalu & Rinsa's wedding at Alma Convention Center, Wayanad."
  )}`;

  return (
    <SectionWrapper
      chapterIndex={8}
      className="min-h-[145dvh] px-3 py-6 sm:px-4 sm:py-10"
    >
      {/* Sticky bottom dock keeps Alma Convention Center card right below the 3D miniature on arrival */}
      <div className="sticky top-14 flex min-h-[calc(100dvh-4.25rem)] flex-col justify-end pb-2 sm:top-16 sm:pb-5">
        <div
          data-ui-interactive="true"
          className="pointer-events-auto mx-auto w-full max-w-lg rounded-2xl border border-[#8D8F7E]/65 bg-[#DDD8D3]/94 p-3.5 text-[#23251E] shadow-2xl backdrop-blur-lg sm:rounded-3xl sm:p-5"
        >
          <div className="mb-2 flex flex-col gap-2 border-b border-[#8D8F7E]/30 pb-2.5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2
                id="chapter-9-heading"
                className="font-serif text-xl font-semibold text-[#1E2019] sm:text-2xl"
              >
                {INVITATION_CONFIG.venue.name}
              </h2>
              <p className="mt-0.5 text-[11px] text-[#3E4036] sm:text-xs">
                {INVITATION_CONFIG.venue.shortAddress}
              </p>
              <p className="mt-1 hidden text-xs leading-snug text-[#525447] sm:block">
                {t.ch9.subtitle}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525447]">
                {locale === "ml" ? "തിരിക്കാൻ ക്ലിക്ക് ചെയ്യുക" : "Click here to rotate"}
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => rotateDiorama(-0.55)}
                  className="inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#8D8F7E]/65 bg-[#252720] px-2.5 py-1 text-[11px] font-semibold text-[#DDD8D3] hover:bg-[#35382F] focus-visible:outline-2 focus-visible:outline-[#252720] sm:min-h-9 sm:px-3"
                >
                  <RotateCcw className="h-3 w-3 shrink-0 text-[#8D8F7E]" />
                  <span>{t.ch9.rotateLeft}</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateDiorama(0.55)}
                  className="inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#8D8F7E]/65 bg-[#252720] px-2.5 py-1 text-[11px] font-semibold text-[#DDD8D3] hover:bg-[#35382F] focus-visible:outline-2 focus-visible:outline-[#252720] sm:min-h-9 sm:px-3"
                >
                  <span>{t.ch9.rotateRight}</span>
                  <RotateCw className="h-3 w-3 shrink-0 text-[#8D8F7E]" />
                </button>
              </div>
            </div>
          </div>

          {(!INVITATION_CONFIG.venue.contactConfirmed ||
            !INVITATION_CONFIG.venue.mapPinConfirmed) && (
            <p className="mt-2 rounded-xl border border-[#8D8F7E]/50 bg-[#CFCAC3] px-2.5 py-1 text-[10px] font-medium text-[#3B3E33] sm:px-3 sm:py-1.5 sm:text-[11px]">
              Alma Convention Centre 3D miniature active · sample family contact &amp; map
              query pending approval.
            </p>
          )}

          <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#525447]">
            {locale === "ml"
              ? "വഴിക്കും ബന്ധപ്പെടാനുമായി ക്ലിക്ക് ചെയ്യുക"
              : "Click here for directions & contact"}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 sm:gap-2">
            <a
              href={INVITATION_CONFIG.venue.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#5D5F50] bg-[#8D8F7E] px-3.5 py-1.5 text-xs font-semibold text-[#191B15] hover:bg-[#9E9F8F] focus-visible:outline-2 focus-visible:outline-[#252720] sm:min-h-10 sm:px-4"
            >
              <MapPin className="h-3.5 w-3.5 text-[#191B15]" />
              <span>{t.ch9.directions}</span>
            </a>

            <a
              href={`tel:${INVITATION_CONFIG.venue.contactPhone}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#8D8F7E] bg-[#252720] px-3.5 py-1.5 text-xs font-semibold text-[#DDD8D3] hover:bg-[#35382F] focus-visible:outline-2 focus-visible:outline-[#252720] sm:min-h-10 sm:px-4"
            >
              <Phone className="h-3.5 w-3.5 text-[#8D8F7E]" />
              <span>{t.ch9.callFamily}</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#8D8F7E] bg-[#252720] px-3.5 py-1.5 text-xs font-semibold text-[#DDD8D3] hover:bg-[#35382F] focus-visible:outline-2 focus-visible:outline-[#252720] sm:min-h-10 sm:px-4"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#8D8F7E]" />
              <span>{t.ch9.whatsappFamily}</span>
            </a>
          </div>

          <div className="mt-2.5 border-t border-[#8D8F7E]/35 pt-2 sm:mt-3.5 sm:pt-3">
            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              aria-expanded={notesOpen}
              aria-controls="venue-travel-notes"
              className="flex w-full items-center justify-between text-left text-[11px] font-semibold uppercase tracking-wider text-[#3B3E33] focus-visible:outline-2 focus-visible:outline-[#252720] sm:text-xs"
            >
              <span>{t.ch9.travelNotes}</span>
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#525447]">
                <span>{locale === "ml" ? "ക്ലിക്ക് ചെയ്യുക" : "Click here"}</span>
                {notesOpen ? (
                  <ChevronUp className="h-4 w-4 text-[#3B3E33]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#3B3E33]" />
                )}
              </span>
            </button>

            {notesOpen && (
              <ul
                id="venue-travel-notes"
                className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#3E4036]"
              >
                {INVITATION_CONFIG.venue.travelNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
