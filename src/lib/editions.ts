/**
 * LoktantraVani editions — annual / special printed publications.
 * To swap a PDF: re-upload to Firebase Storage at the same path and paste the new URL here.
 */

export type Edition = {
  slug: string;
  year: number;
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  tagline: { en: string; hi: string };
  focus: { en: string; hi: string };
  pages: number;
  pdfUrl: string;
  coverUrl: string;
  sections: { en: string; hi: string }[];
};

export const ANNUAL_EDITION_2026: Edition = {
  slug: "2026-annual",
  year: 2026,
  title: { en: "LoktantraVani 2026 — Annual Edition", hi: "लोकतंत्रवाणी 2026 — वार्षिक विशेषांक" },
  subtitle: { en: "Year of Organisation", hi: "संगठन का साल" },
  tagline: { en: "From Good Governance to Prosperity", hi: "सुशासन से समृद्धि" },
  focus: { en: "Bihar · Annual Edition 2026", hi: "बिहार · वार्षिक विशेषांक 2026" },
  pages: 65,
  pdfUrl: "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2Floktantravani-2026-annual.pdf?alt=media&token=eadd020d-3e49-43a9-b68a-29eceef92ed3",
  coverUrl: "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2Floktantravani-2026-annual-cover.png?alt=media&token=78790391-d4ac-4772-a796-6632c33fb2db",
  sections: [
    { en: "Special & Editorial", hi: "विशेष और संपादकीय" },
    { en: "Cover Story", hi: "आवरण कथा" },
    { en: "Organisation", hi: "संगठन" },
    { en: "Organisation to Government", hi: "संगठन से सरकार" },
    { en: "Campaign", hi: "अभियान" },
    { en: "History & Mandate", hi: "इतिहास और जनादेश" },
    { en: "Parliament & Legislature", hi: "संसद और विधानमंडल" },
    { en: "Good Governance", hi: "सुशासन" },
    { en: "Public Service & Development", hi: "जनसेवा और विकास" },
  ],
};
