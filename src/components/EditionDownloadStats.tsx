"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

type Props = {
  slug: string;
  lang?: "en" | "hi";
  className?: string;
};

/**
 * Live download counter display. Fetches current count on mount and exposes an
 * imperative bump via window event `edition:download:${slug}` so a sibling
 * download button can push the new number without a refetch.
 */
export default function EditionDownloadStats({ slug, lang = "en", className }: Props) {
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/editions/${slug}`)
      .then(r => r.json())
      .then(d => { if (!cancelled && typeof d.display === "number") setN(d.display); })
      .catch(() => {});
    const bump = (e: Event) => {
      const detail = (e as CustomEvent<{ display?: number }>).detail;
      if (detail && typeof detail.display === "number") setN(detail.display);
      else setN(prev => (prev ?? 100) + 1);
    };
    window.addEventListener(`edition:download:${slug}`, bump);
    return () => { cancelled = true; window.removeEventListener(`edition:download:${slug}`, bump); };
  }, [slug]);

  const label = lang === "hi" ? "लोगों ने डाउनलोड किया" : "downloads";
  return (
    <span className={className ?? "inline-flex items-center gap-1.5 text-[11px] font-inter text-white/70"}>
      <Users className="w-3.5 h-3.5" />
      <strong className="text-white font-black">{n?.toLocaleString("en-IN") ?? "—"}</strong> {label}
    </span>
  );
}
