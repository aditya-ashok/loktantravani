"use client";

import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export default function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "done">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const requestCode = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "request-otp", email }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send the verification code.");
      setNotice("Code sent. Check Inbox, Promotions and Spam. It expires in 10 minutes.");
      setStep("code");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the verification code.");
    } finally { setLoading(false); }
  };

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify-otp", email, code }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not verify the code.");
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify the code.");
    } finally { setLoading(false); }
  };

  const form = step === "email" ? (
    <form onSubmit={requestCode} className={compact ? "flex w-full md:w-auto" : "space-y-3"}>
      <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t("your@email.com", "आपका@ईमेल.com")} className={compact ? "min-w-0 flex-1 border-2 border-black border-r-0 bg-transparent px-4 py-2.5 font-inter text-xs placeholder:opacity-40 dark:border-white/30 dark:text-white md:w-56" : "w-full border-2 border-black bg-white px-4 py-3 font-inter text-sm placeholder:opacity-40 dark:border-white/30 dark:bg-transparent dark:text-white"} required />
      <button type="submit" disabled={loading} className={compact ? "flex items-center gap-1.5 bg-black px-5 py-2.5 font-inter text-[10px] font-black uppercase tracking-widest text-white transition-colors hover:bg-primary disabled:opacity-40 dark:bg-white dark:text-black" : "flex w-full items-center justify-center gap-2 bg-black py-3 font-inter text-xs font-black uppercase tracking-widest text-white transition-colors hover:bg-primary disabled:opacity-40 dark:bg-white dark:text-black"}>
        <Send className={compact ? "h-3 w-3" : "h-4 w-4"} />{loading ? t("Sending…", "भेज रहे हैं…") : t("Get Code", "कोड पाएं")}
      </button>
    </form>
  ) : step === "code" ? (
    <div className="space-y-2">
      <form onSubmit={verifyCode} className={compact ? "flex w-full md:w-auto" : "space-y-3"}>
        <input inputMode="numeric" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} placeholder="6-digit code" className={compact ? "min-w-0 flex-1 border-2 border-black border-r-0 bg-transparent px-4 py-2.5 font-inter text-xs tracking-[0.2em] placeholder:tracking-normal dark:border-white/30 dark:text-white md:w-56" : "w-full border-2 border-black bg-white px-4 py-3 text-center font-inter text-sm tracking-[0.25em] placeholder:tracking-normal dark:border-white/30 dark:bg-transparent dark:text-white"} required />
        <button type="submit" disabled={loading || code.length !== 6} className={compact ? "bg-primary px-5 py-2.5 font-inter text-[10px] font-black uppercase tracking-widest text-white disabled:opacity-40" : "w-full bg-primary py-3 font-inter text-xs font-black uppercase tracking-widest text-white disabled:opacity-40"}>{loading ? t("Checking…", "जांच रहे हैं…") : t("Verify", "सत्यापित करें")}</button>
      </form>
      <button type="button" onClick={() => void requestCode()} disabled={loading} className="text-[10px] font-inter font-bold text-primary hover:underline disabled:opacity-40">Resend code</button>
    </div>
  ) : <p className="font-inter text-sm font-black text-primary">{t("Subscribed. Your morning brief is confirmed.", "सदस्यता की पुष्टि हो गई है।")}</p>;

  if (compact) return <div className="w-full md:w-auto"><p className="mb-2 text-[10px] font-inter text-black/50 dark:text-white/50">{step === "code" ? t("Enter the code sent to your inbox.", "इनबॉक्स में भेजा गया कोड दर्ज करें।") : t("Verify by email code.", "ईमेल कोड से सत्यापित करें।")}</p>{form}{notice && !error && <p className="mt-2 text-[10px] font-inter text-black/60 dark:text-white/60">{notice}</p>}{error && <p className="mt-2 text-[10px] font-inter text-red-600 dark:text-red-400">{error}</p>}</div>;

  return <div className="border-4 border-black bg-[#fff9f3] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:border-white dark:bg-white/5 dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)]"><div className="mb-4 flex items-center gap-3"><Sparkles className="h-5 w-5 text-primary" /><h4 className="font-newsreader text-lg font-black uppercase dark:text-white">{t("The Vani Newsletter", "वाणी समाचार पत्र")}</h4></div><p className="mb-6 text-xs font-inter opacity-60 dark:text-white/60">{step === "code" ? t("Enter the 6-digit code we sent to your inbox.", "इनबॉक्स में भेजा गया 6 अंकों का कोड दर्ज करें।") : t("Get the Neo Bharat perspective delivered daily. Free, always.", "नव भारत का दृष्टिकोण प्रतिदिन प्राप्त करें। मुफ़्त, हमेशा।")}</p>{form}{notice && !error && <p className="mt-3 text-xs font-inter text-black/60 dark:text-white/60">{notice}</p>}{error && <p className="mt-3 text-xs font-inter text-red-600 dark:text-red-400">{error}</p>}</div>;
}
