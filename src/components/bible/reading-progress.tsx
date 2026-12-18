"use client";

import { useEffect, useRef } from "react";

/**
 * Thin line showing how far down the chapter the page is scrolled. Only a
 * visual aid: it is not saved and never marks a chapter as read.
 */
export function ReadingProgress({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const text = target.current;
    if (!text) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const end = text.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      const done = end <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / end));
      if (bar.current) bar.current.style.transform = `scaleX(${done})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Text size, spacing and width change the length of the chapter.
    const observer = new ResizeObserver(schedule);
    observer.observe(text);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [target]);
  return (
    <div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5">
      <div ref={bar} className="h-full origin-left bg-(--reader-accent) rtl:origin-right" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
