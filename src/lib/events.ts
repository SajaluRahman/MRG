import { INVITATION_CONFIG, type EventRecord } from "@/config/invitation";

export interface CountdownParts {
  totalMs: number;
  isReached: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Single source of truth for event retrieval by id.
 */
export function getWeddingEvent(id: "nikkah" | "wedding"): EventRecord {
  const found = INVITATION_CONFIG.events.find((evt) => evt.id === id);
  if (!found) {
    throw new Error(`Missing event record for "${id}"`);
  }
  return found;
}

/**
 * Computes timezone-aware countdown parts using explicit Asia/Kolkata ISO timestamps.
 * Never returns negative values; clamps at zero when the event start time is reached.
 */
export function getCountdownToIso(startIso: string, nowMs = Date.now()): CountdownParts {
  const targetMs = Date.parse(startIso);
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    isReached: diff === 0,
    days,
    hours,
    minutes,
    seconds,
  };
}

/**
 * Formats an ISO string into a local calendar string in Asia/Kolkata (YYYYMMDDTHHmmss).
 */
export function formatKolkataLocalStamp(iso: string): string {
  const date = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "00";

  return `${get("year")}${get("month")}${get("day")}T${get("hour")}${get("minute")}${get("second")}`;
}

/**
 * Builds a Google Calendar URL anchored strictly to Asia/Kolkata timezone and exact event ISO.
 */
export function buildGoogleCalendarUrl(event: EventRecord): string {
  const startStamp = formatKolkataLocalStamp(event.startIso);
  const endStamp = formatKolkataLocalStamp(event.endIso);
  const title = `Jasalu & Rinsa — ${event.title}`;
  const details = `${INVITATION_CONFIG.welcomeLine} ${INVITATION_CONFIG.couple.shortTitle}. ${event.description} (With regards: ${INVITATION_CONFIG.withRegards})`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${startStamp}/${endStamp}`,
    ctz: event.timezone,
    location: event.venueAddress,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Generates an RFC 5545 .ics calendar file containing explicit VTIMEZONE for Asia/Kolkata
 * so calendar clients render 26 Dec 2026 4:00 PM and 27 Dec 2026 6:00 PM accurately.
 */
export function buildEventIcsContent(event: EventRecord): string {
  const startLocal = formatKolkataLocalStamp(event.startIso);
  const endLocal = formatKolkataLocalStamp(event.endIso);
  const nowUtc = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const summary = escapeIcsText(`Jasalu & Rinsa — ${event.title}`);
  const location = escapeIcsText(event.venueAddress);
  const description = escapeIcsText(
    `${INVITATION_CONFIG.welcomeLine} Jasalu Rahman & Rinsa Illiyas. ${event.description}`
  );

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JasaluRinsaWedding//Wayanad2026//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Kolkata",
    "X-LIC-LOCATION:Asia/Kolkata",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0530",
    "TZOFFSETTO:+0530",
    "TZNAME:IST",
    "DTSTART:19700101T000000",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:jasalu-rinsa-${event.id}-2026@wayanad.wedding`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART;TZID=Asia/Kolkata:${startLocal}`,
    `DTEND;TZID=Asia/Kolkata:${endLocal}`,
    `SUMMARY:${summary}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function triggerIcsDownload(event: EventRecord): void {
  const ics = buildEventIcsContent(event);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `jasalu-rinsa-${event.id}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
