"use client";

import { useState } from "react";
import { Download } from "lucide-react";

type Props = {
  slug: string;
  pdfUrl: string;
  filename: string;
  label: string;
};

/**
 * Download link that fires an increment to the download counter in parallel.
 * The anchor's `download` + `href` still triggers the actual browser download;
 * we POST the counter in the background and broadcast the new display number
 * via a window event so any EditionDownloadStats on the page updates live.
 */
export default function EditionDownloadButton({ slug, pdfUrl, filename, label }: Props) {
  const [sent, setSent] = useState(false);
  const onClick = () => {
    if (sent) return;
    setSent(true);
    window.dispatchEvent(new CustomEvent(`edition:download:${slug}`, { detail: {} }));
    fetch(`/api/editions/${slug}/download`, { method: "POST" })
      .then(r => r.json())
      .then(d => {
        if (typeof d.display === "number") {
          window.dispatchEvent(new CustomEvent(`edition:download:${slug}`, { detail: { display: d.display } }));
        }
      })
      .catch(() => {});
  };
  return (
    <a
      href={pdfUrl}
      download={filename}
      onClick={onClick}
      className="inline-flex items-center gap-2 bg-white hover:bg-black/5 text-black font-inter font-black text-sm uppercase tracking-widest px-5 py-3 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.9)] transition-transform hover:-translate-y-0.5"
    >
      <Download className="w-4 h-4" /> {label}
    </a>
  );
}
