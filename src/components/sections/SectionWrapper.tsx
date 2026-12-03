"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CHAPTERS } from "@/config/chapters";
import { registerChapterElement } from "@/lib/scrollStore";

interface SectionWrapperProps {
  chapterIndex: number;
  className?: string;
  ariaLabel?: string;
  children?: ReactNode;
}

export function SectionWrapper({
  chapterIndex,
  className = "",
  ariaLabel,
  children,
}: SectionWrapperProps) {
  const ref = useRef<HTMLElement>(null);
  const meta = CHAPTERS[chapterIndex];

  useEffect(() => {
    registerChapterElement(chapterIndex, ref.current);
    return () => registerChapterElement(chapterIndex, null);
  }, [chapterIndex]);

  return (
    <section
      ref={ref}
      id={meta.id}
      data-chapter={chapterIndex + 1}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : `${meta.id}-heading`}
      style={{ contain: "layout style" }}
      className={`pointer-events-none relative w-full ${className}`}
    >
      {children}
    </section>
  );
}
