"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Block } from "@/lib/content";
import { Chevron, CtaRow, Picture } from "./ui";

/** Full-screen fading hero with autoplay, dots and a pause control. */
export function HeroSlider({ slides, compact = false }: { slides: Block[]; compact?: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearTimeout(t);
  }, [index, paused, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className={`relative w-full overflow-hidden bg-black ${compact ? "h-[70svh]" : "h-[100svh]"} min-h-[480px]`}
    >
      {slides.map((s, i) => (
        <div
          key={i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}`}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          {s.images?.[0] && (
            <Picture
              img={s.images[0]}
              eager={i === 0}
              className={`h-full w-full object-cover transition-transform duration-[7000ms] ${i === index ? "scale-105" : "scale-100"}`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-4 pb-24 md:px-10 md:pb-28">
            {s.subtitle && (
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-accent">{s.subtitle}</p>
            )}
            {s.title && (
              <h2 className="max-w-4xl text-4xl font-semibold uppercase leading-[0.95] tracking-tight md:text-7xl">
                {s.title}
              </h2>
            )}
            <CtaRow ctas={s.ctas} className="mt-8" />
          </div>
        </div>
      ))}

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-8 mx-auto flex max-w-[1440px] items-center gap-3 px-4 md:px-10">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              className="group py-2"
            >
              <span
                className={`block h-0.5 transition-all ${i === index ? "w-14 bg-accent" : "w-8 bg-white/40 group-hover:bg-white"}`}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            className="ml-3 text-[11px] uppercase tracking-[0.2em] text-white/70 hover:text-white"
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      )}
    </section>
  );
}

/** Horizontal scroll-snap track with prev/next buttons. */
export function Slider({ children, label }: { children: React.ReactNode; label?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className="relative" role="region" aria-label={label ?? "Carousel"}>
      <div
        ref={track}
        onScroll={update}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 md:scroll-px-10 md:gap-6 md:px-10"
      >
        {children}
      </div>
      <div className="mx-auto mt-6 flex max-w-[1440px] justify-end gap-2 px-4 md:px-10">
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={edges.start}
          aria-label="Previous"
          className="grid size-11 place-items-center border border-surface-3 transition-colors hover:border-white disabled:opacity-30"
        >
          <Chevron dir="left" />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={edges.end}
          aria-label="Next"
          className="grid size-11 place-items-center border border-surface-3 transition-colors hover:border-white disabled:opacity-30"
        >
          <Chevron />
        </button>
      </div>
    </div>
  );
}

/** Accessible tab list; panels are pre-rendered on the server. */
export function Tabs({ labels, panels, center = false }: { labels: string[]; panels: React.ReactNode[]; center?: boolean }) {
  const [active, setActive] = useState(0);
  const id = useId();

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((a) => (a + 1) % labels.length);
    if (e.key === "ArrowLeft") setActive((a) => (a - 1 + labels.length) % labels.length);
  };

  return (
    <div>
      <div
        role="tablist"
        onKeyDown={onKey}
        className={`no-scrollbar mb-10 flex gap-8 overflow-x-auto border-b border-surface-2 ${center ? "md:justify-center" : ""}`}
      >
        {labels.map((l, i) => (
          <button
            key={l + i}
            role="tab"
            type="button"
            id={`${id}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-p${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-sm font-semibold uppercase tracking-[0.15em] transition-colors ${
              i === active ? "border-accent text-white" : "border-transparent text-text-5 hover:text-white"
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={i !== active}>
          {p}
        </div>
      ))}
    </div>
  );
}
