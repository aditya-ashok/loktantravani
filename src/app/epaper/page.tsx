"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Home,
  Newspaper,
  Printer,
} from "lucide-react";

function toDateKey(date: Date) {
  return date.toISOString().split("T")[0];
}

export default function EpaperPage() {
  const today = useMemo(() => new Date(), []);
  const [selectedDate, setSelectedDate] = useState(toDateKey(today));
  const [lang, setLang] = useState<"en" | "hi">("en");

  const date = new Date(`${selectedDate}T00:00:00`);
  const isToday = selectedDate === toDateKey(today);
  const editionUrl = `/api/admin/epaper-pdf?date=${selectedDate}&lang=${lang}`;

  const formatDate = (value: Date) =>
    value.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const shiftDate = (days: number) => {
    const next = new Date(`${selectedDate}T00:00:00`);
    next.setDate(next.getDate() + days);
    if (next <= today) setSelectedDate(toDateKey(next));
  };

  const archiveDays = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today);
    day.setDate(day.getDate() - index);
    return day;
  });

  return (
    <main className="min-h-screen bg-[#e5e7ea] text-[#171717]">
      <header className="border-t-4 border-[#171717] bg-[#faf9f5]">
        <div className="mx-auto max-w-[1560px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-11 items-center justify-between border-b border-[#b7b3aa] text-[10px] font-semibold uppercase tracking-[0.16em]">
            <Link href="/" className="inline-flex items-center gap-2 text-[#55514a] transition-colors hover:text-[#c41e1e]">
              <Home className="h-3.5 w-3.5" /> Home
            </Link>
            <span className="hidden sm:block text-[#6b675f]">New Delhi Edition</span>
            <span className="text-[#c41e1e]">E-Paper Archive</span>
          </div>

          <div className="grid min-h-[116px] grid-cols-[1fr_auto_1fr] items-center gap-3 border-b-2 border-[#171717] py-4">
            <div className="hidden text-[10px] font-semibold uppercase tracking-[0.15em] text-[#625e55] sm:block">
              {formatDate(date)}
            </div>
            <div className="text-center">
              <Link href="/" className="font-newsreader text-[clamp(2rem,5vw,4.3rem)] font-black leading-none tracking-normal">
                Loktantra<span className="text-[#c41e1e]">Vani</span>
              </Link>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.26em] text-[#625e55]">
                The Voice of Neo Bharat
              </p>
            </div>
            <div className="text-right text-[10px] font-semibold uppercase tracking-[0.15em] text-[#625e55]">
              <span className="hidden sm:inline">Vol. 01 &nbsp;|&nbsp; Digital Broadsheet</span>
              <span className="sm:hidden">Edition</span>
            </div>
          </div>
        </div>
      </header>

      <section className="border-b border-[#b7b3aa] bg-[#f4f2ed]">
        <div className="mx-auto flex max-w-[1560px] flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="grid h-9 w-9 place-items-center border border-[#a9a49a] bg-[#faf9f5] transition-colors hover:border-[#171717] hover:bg-white"
              aria-label="Previous edition"
              title="Previous edition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 border-x border-[#b7b3aa] px-3 sm:px-4">
              <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#c41e1e]">
                <CalendarDays className="h-3.5 w-3.5" /> Daily Edition
              </p>
              <p className="truncate font-newsreader text-base font-bold sm:text-lg">{formatDate(date)}</p>
            </div>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              disabled={isToday}
              className="grid h-9 w-9 place-items-center border border-[#a9a49a] bg-[#faf9f5] transition-colors hover:border-[#171717] hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Next edition"
              title="Next edition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <div className="flex border border-[#a9a49a] bg-[#faf9f5]" role="group" aria-label="Edition language">
              {(["en", "hi"] as const).map((language) => (
                <button
                  key={language}
                  type="button"
                  onClick={() => setLang(language)}
                  className={`h-9 px-3 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                    lang === language ? "bg-[#171717] text-white" : "text-[#625e55] hover:bg-[#e9e6df]"
                  }`}
                >
                  {language === "en" ? "English" : "हिंदी"}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <a
                href={editionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-9 w-9 place-items-center border border-[#a9a49a] bg-[#faf9f5] transition-colors hover:border-[#171717] hover:bg-white"
                title="Open full edition"
                aria-label="Open full edition"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href={`${editionUrl}&print=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-9 w-9 place-items-center border border-[#a9a49a] bg-[#faf9f5] transition-colors hover:border-[#171717] hover:bg-white"
                title="Print edition"
                aria-label="Print edition"
              >
                <Printer className="h-4 w-4" />
              </a>
              <a
                href={`${editionUrl}&download=true`}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-9 w-9 place-items-center bg-[#171717] text-white transition-colors hover:bg-[#c41e1e]"
                title="Download edition"
                aria-label="Download edition"
              >
                <Download className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#c8c4bc] bg-[#faf9f5]">
        <div className="mx-auto flex max-w-[1560px] gap-0 overflow-x-auto px-4 sm:px-6 lg:px-8">
          {archiveDays.map((day) => {
            const key = toDateKey(day);
            const active = key === selectedDate;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDate(key)}
                className={`shrink-0 border-r border-[#d7d3ca] px-4 py-2.5 text-left transition-colors ${
                  active ? "bg-[#171717] text-white" : "text-[#625e55] hover:bg-[#eeece6]"
                }`}
              >
                <span className="block text-[8px] font-bold uppercase tracking-[0.16em]">
                  {key === toDateKey(today) ? "Today" : day.toLocaleDateString("en-IN", { weekday: "short" })}
                </span>
                <span className="block font-newsreader text-sm font-bold">
                  {day.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1660px] px-0 py-5 sm:px-4 sm:py-7 lg:px-8">
        <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
          <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-[#625e55]">
            <Newspaper className="h-3.5 w-3.5 text-[#c41e1e]" /> Reader View
          </p>
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#777168]">LoktantraVani · {lang === "en" ? "English" : "Hindi"} Edition</p>
        </div>

        <div className="bg-[#bab6ae] p-0 sm:border sm:border-[#a9a49a] sm:p-4 lg:p-6">
          <div className="bg-[#faf9f5] px-6 py-10 text-center sm:hidden">
            <Newspaper className="mx-auto h-8 w-8 text-[#c41e1e]" />
            <h2 className="mt-3 font-newsreader text-2xl font-black">Read Today&apos;s Paper</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#625e55]">
              Open the full broadsheet for a readable, full-screen edition.
            </p>
            <a
              href={editionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 bg-[#171717] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#c41e1e]"
            >
              <Newspaper className="h-4 w-4" /> Open Edition
            </a>
          </div>
          <div className="hidden overflow-hidden bg-white shadow-[0_8px_34px_rgba(0,0,0,0.24)] sm:block">
            <iframe
              key={`${selectedDate}-${lang}`}
              src={editionUrl}
              className="block h-[calc(100vh-250px)] min-h-[680px] w-full border-0 bg-white"
              title={`LoktantraVani e-paper for ${formatDate(date)}`}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
