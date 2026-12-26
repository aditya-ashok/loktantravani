"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

type Props = {
  title: string;
  pages: string[];
};

/**
 * Paging carousel for an edition — one page at a time, prev/next buttons,
 * keyboard arrow navigation, jump-to-page input, thumbnail strip, click-to-zoom lightbox.
 * Only the current page + its two neighbours are eagerly loaded; the rest lazy-load.
 */
export default function EditionCarousel({ title, pages }: Props) {
  const [idx, setIdx] = useState(0);
  const [jump, setJump] = useState("");
  const [zoom, setZoom] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const total = pages.length;

  const go = useCallback((n: number) => {
    setIdx(prev => {
      const next = Math.max(0, Math.min(total - 1, n));
      setJump(String(next + 1));
      return next;
    });
  }, [total]);

  useEffect(() => { setJump(String(idx + 1)); }, [idx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoom) {
        if (e.key === "Escape") setZoom(false);
        if (e.key === "ArrowLeft") go(idx - 1);
        if (e.key === "ArrowRight") go(idx + 1);
        return;
      }
      if (document.activeElement instanceof HTMLInputElement) return;
      if (e.key === "ArrowLeft") go(idx - 1);
      if (e.key === "ArrowRight") go(idx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, go, zoom]);

  // Scroll the active thumbnail into view.
  useEffect(() => {
    const el = stripRef.current?.querySelector<HTMLButtonElement>(`[data-page="${idx}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [idx]);

  const neighbors = useMemo(() => new Set([idx - 1, idx, idx + 1]), [idx]);

  return (
    <div className="relative">
      {/* Main page viewer */}
      <div className="relative w-full aspect-[4/3] md:aspect-[16/10] border-4 border-black bg-neutral-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.9)] overflow-hidden group">
        {pages.map((src, i) => (
          <img
            key={i}
            src={neighbors.has(i) ? src : undefined}
            data-src={src}
            alt={`${title} — page ${i + 1}`}
            loading={neighbors.has(i) ? "eager" : "lazy"}
            className={`absolute inset-0 w-full h-full object-contain bg-white transition-opacity duration-200 ${i === idx ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={() => setZoom(true)}
          />
        ))}

        {/* Prev / Next */}
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => go(idx - 1)}
          disabled={idx === 0}
          className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-20 disabled:cursor-not-allowed text-white border-2 border-black p-2 md:p-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.9)] transition-transform hover:-translate-y-[calc(50%+2px)]"
        >
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
        </button>
        <button
          type="button"
          aria-label="Next page"
          onClick={() => go(idx + 1)}
          disabled={idx === total - 1}
          className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-20 disabled:cursor-not-allowed text-white border-2 border-black p-2 md:p-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.9)] transition-transform hover:-translate-y-[calc(50%+2px)]"
        >
          <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
        </button>

        {/* Zoom button */}
        <button
          type="button"
          aria-label="View fullscreen"
          onClick={() => setZoom(true)}
          className="absolute top-2 right-2 md:top-3 md:right-3 bg-black/60 hover:bg-black text-white border border-white/30 p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Page counter */}
        <div className="absolute bottom-2 md:bottom-3 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs md:text-sm font-inter font-black tracking-widest px-3 py-1.5 border border-white/20 rounded">
          <span className="text-[#FFD600]">{String(idx + 1).padStart(2, "0")}</span>
          <span className="opacity-50"> / {total}</span>
        </div>
      </div>

      {/* Controls row */}
      <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-inter">
          <span className="opacity-60">Go to page</span>
          <input
            type="number"
            min={1}
            max={total}
            value={jump}
            onChange={(e) => setJump(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const n = parseInt(jump, 10);
                if (Number.isFinite(n)) go(n - 1);
              }
            }}
            onBlur={() => {
              const n = parseInt(jump, 10);
              if (Number.isFinite(n)) go(n - 1);
            }}
            className="w-16 px-2 py-1 border-2 border-black bg-white font-black text-center focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
          />
          <span className="opacity-40">of {total}</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-inter opacity-50 uppercase tracking-widest">
          <span className="hidden md:inline">← →</span>
          <span>arrow keys to navigate</span>
        </div>
      </div>

      {/* Thumbnail strip */}
      <div
        ref={stripRef}
        className="mt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-thin snap-x snap-mandatory"
      >
        {pages.map((src, i) => (
          <button
            key={i}
            type="button"
            data-page={i}
            onClick={() => go(i)}
            aria-label={`Jump to page ${i + 1}`}
            className={`shrink-0 snap-start w-16 md:w-20 aspect-[3/4] border-2 overflow-hidden bg-neutral-100 transition-all ${i === idx ? "border-[#FFD600] ring-2 ring-[#B91C1C] scale-105" : "border-black/20 opacity-60 hover:opacity-100"}`}
          >
            <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {zoom && (
        <div
          role="dialog"
          aria-label="Fullscreen page view"
          onClick={() => setZoom(false)}
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-10"
        >
          <button
            type="button"
            aria-label="Close fullscreen"
            onClick={(e) => { e.stopPropagation(); setZoom(false); }}
            className="absolute top-4 right-4 bg-white text-black border-2 border-white p-2 rounded hover:bg-[#FFD600]"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Previous page"
            onClick={(e) => { e.stopPropagation(); go(idx - 1); }}
            disabled={idx === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 disabled:opacity-20 text-white border border-white/30 p-3 rounded"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            aria-label="Next page"
            onClick={(e) => { e.stopPropagation(); go(idx + 1); }}
            disabled={idx === total - 1}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 disabled:opacity-20 text-white border border-white/30 p-3 rounded"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <img
            src={pages[idx]}
            alt={`${title} — page ${idx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full object-contain select-none"
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs font-inter font-black tracking-widest px-3 py-1.5 border border-white/20 rounded">
            <span className="text-[#FFD600]">{String(idx + 1).padStart(2, "0")}</span>
            <span className="opacity-50"> / {total}</span>
          </div>
        </div>
      )}
    </div>
  );
}
