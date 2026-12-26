import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ANNUAL_EDITION_2026 } from "@/lib/editions";

const E = ANNUAL_EDITION_2026;

export const metadata: Metadata = {
  title: `${E.title.en} — LoktantraVani`,
  description: `${E.subtitle.en} · ${E.tagline.en}. ${E.pages}-page annual edition. Read online or download the PDF.`,
  openGraph: {
    title: E.title.en,
    description: `${E.subtitle.en} · ${E.tagline.en}`,
    images: [{ url: E.coverUrl, width: 800, height: 1060 }],
    type: "article",
  },
  twitter: { card: "summary_large_image", title: E.title.en, images: [E.coverUrl] },
};

export default function AnnualEditionPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-[80px] md:pt-[108px] bg-[#FFFAF2] dark:bg-[#0d0d0d]">
        {/* Hero */}
        <section className="relative overflow-hidden border-b-4 border-black">
          <div className="absolute inset-0 bg-gradient-to-br from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] opacity-95" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,214,0,0.25),transparent_60%)]" />
          <div className="relative max-w-screen-xl mx-auto px-4 md:px-8 py-10 md:py-16 grid md:grid-cols-[320px,1fr] gap-8 md:gap-12 items-center">
            <div className="shrink-0 mx-auto md:mx-0 w-[240px] md:w-[320px] aspect-[3/4] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.9)] border-4 border-black overflow-hidden bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={E.coverUrl} alt={E.title.en} className="w-full h-full object-cover" />
            </div>
            <div className="text-white">
              <p className="inline-flex items-center gap-2 text-[10px] md:text-xs font-inter font-black uppercase tracking-[0.25em] bg-[#FFD600] text-black px-3 py-1 rounded-sm">
                {E.focus.en}
              </p>
              <h1 className="mt-4 text-4xl md:text-6xl lg:text-7xl font-newsreader font-black leading-[0.95]">
                लोकतंत्रवाणी<br /><span className="text-[#FFD600]">2026</span>
              </h1>
              <p className="mt-3 text-lg md:text-2xl font-newsreader italic text-white/90">
                {E.subtitle.hi} — {E.tagline.hi}
              </p>
              <p className="mt-1 text-sm md:text-base font-inter text-white/70">
                {E.subtitle.en} · {E.tagline.en} · {E.pages} pages
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={E.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#FFD600] hover:bg-yellow-300 text-black font-inter font-black text-sm uppercase tracking-widest px-5 py-3 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.9)] transition-transform hover:-translate-y-0.5"
                >
                  Read Online ↗
                </a>
                <a
                  href={E.pdfUrl}
                  download="LoktantraVani-2026-Annual-Edition.pdf"
                  className="inline-flex items-center gap-2 bg-white hover:bg-black/5 text-black font-inter font-black text-sm uppercase tracking-widest px-5 py-3 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.9)] transition-transform hover:-translate-y-0.5"
                >
                  Download PDF
                </a>
              </div>
              <p className="mt-4 text-[11px] font-inter text-white/60">
                42 MB · Hindi · {E.pages} pages · Published by LoktantraVani — India&apos;s first AI daily
              </p>
            </div>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="max-w-screen-xl mx-auto px-4 md:px-8 py-10 md:py-14">
          <h2 className="text-2xl md:text-3xl font-newsreader font-black uppercase mb-6 flex items-baseline gap-3">
            इस अंक में <span className="text-sm font-inter font-black opacity-40 tracking-widest uppercase">Inside This Issue</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {E.sections.map((s, i) => (
              <div key={s.en} className="bg-white dark:bg-black/30 border-2 border-black dark:border-white/20 p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.9)]">
                <p className="text-[10px] font-inter font-black opacity-40 uppercase tracking-widest">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-base md:text-lg font-newsreader font-black">{s.hi}</p>
                <p className="text-[11px] font-inter opacity-50 mt-0.5">{s.en}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Inline reader */}
        <section className="max-w-screen-xl mx-auto px-4 md:px-8 pb-16">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h2 className="text-xl md:text-2xl font-newsreader font-black uppercase">Read the full edition</h2>
            <a href={E.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-inter font-black uppercase tracking-widest text-[#B91C1C] hover:underline">
              Open in new tab ↗
            </a>
          </div>
          <div className="w-full aspect-[3/4] md:aspect-[4/3] border-4 border-black bg-black shadow-[6px_6px_0px_0px_rgba(0,0,0,0.9)]">
            <iframe
              src={E.pdfUrl + "#view=FitH"}
              title={E.title.en}
              className="w-full h-full bg-white"
              loading="lazy"
            />
          </div>
          <p className="mt-3 text-[11px] font-inter opacity-60 text-center">
            Trouble viewing? <a className="text-[#B91C1C] font-black hover:underline" href={E.pdfUrl} target="_blank" rel="noopener noreferrer">Open the PDF directly</a> or download it above.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
