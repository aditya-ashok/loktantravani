"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Download } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { ANNUAL_EDITION_2026 as E } from "@/lib/editions";
import EditionDownloadStats from "@/components/EditionDownloadStats";

/** Home-page promo for the LoktantraVani 2026 Annual Edition. */
export default function AnnualEditionBanner() {
  const { lang } = useLanguage();
  const tr = (v: { en: string; hi: string }) => (lang === "hi" ? v.hi : v.en);

  return (
    <section className="max-w-screen-xl mx-auto px-4 md:px-8 pt-4">
      <Link
        href="/annual-edition"
        className="group relative flex items-center gap-4 md:gap-6 overflow-hidden rounded-lg bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#991B1B] p-3 md:p-4 text-white shadow-lg hover:shadow-xl transition-shadow"
      >
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-[#FFD600]/25 blur-2xl" aria-hidden="true" />
        <div className="absolute -left-6 -bottom-6 w-28 h-28 rounded-full bg-[#FFD600]/15 blur-2xl" aria-hidden="true" />
        <div className="relative shrink-0 w-16 h-20 md:w-24 md:h-[120px] overflow-hidden rounded border-2 border-[#FFD600] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={E.coverUrl} alt={E.title.en} className="w-full h-full object-cover" />
        </div>
        <div className="relative flex-1 min-w-0">
          <p className="inline-flex items-center gap-1 text-[9px] md:text-[10px] font-inter font-black uppercase tracking-widest bg-[#FFD600] text-black px-2 py-0.5 rounded-sm">
            <BookOpen className="w-3 h-3" /> {lang === "hi" ? "वार्षिक विशेषांक 2026" : "Annual Edition 2026"}
          </p>
          <h2 className="mt-1.5 text-base md:text-2xl font-black leading-tight">
            {lang === "hi" ? "लोकतंत्रवाणी 2026 — संगठन का साल" : "LoktantraVani 2026 — Year of Organisation"}
          </h2>
          <p className="text-xs md:text-sm text-white/80 truncate">
            {tr(E.tagline)} · {E.pages} {lang === "hi" ? "पृष्ठ" : "pages"} · {lang === "hi" ? "बिहार विशेष" : "Bihar Special"}
          </p>
          <div className="hidden md:flex mt-1 items-center gap-3 text-[11px] md:text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#FFD600]">
              <Download className="w-3.5 h-3.5" /> {lang === "hi" ? "निःशुल्क पढ़ें" : "Read free"}
            </span>
            <EditionDownloadStats slug={E.slug} lang={lang} className="inline-flex items-center gap-1.5 text-white/80" />
          </div>
        </div>
        <span className="relative hidden sm:inline-flex shrink-0 items-center gap-2 bg-[#FFD600] text-black text-xs md:text-sm font-black uppercase tracking-widest px-4 py-2.5 rounded group-hover:gap-3 transition-all">
          {lang === "hi" ? "पढ़ें" : "Read"} <ArrowRight className="w-4 h-4" />
        </span>
        <ArrowRight className="relative sm:hidden w-5 h-5 text-[#FFD600] shrink-0" />
      </Link>
    </section>
  );
}
