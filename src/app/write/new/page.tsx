"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, CheckCircle, AlertTriangle, Send, Sparkles, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthorWorkspace from "@/components/AuthorWorkspace";
import { useAuth } from "@/lib/auth-context";

const CATEGORIES = ["Opinion", "India", "Politics", "Economy", "Tech", "Culture", "Cities", "World", "Defence", "Sports"];

interface GrammarResult {
  overallScore: number;
  corrections: { original: string; corrected: string; reason: string }[];
  suggestions: string[];
  readabilityGrade: string;
  wordCount: number;
}

export default function WriteNewPage() {
  const { isLoggedIn, userId, userName, userRole, authLoading, firebaseUser, setUserRole } = useAuth();
  const isContributor = userRole === "contributor" || userRole === "author" || userRole === "admin";

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Opinion");
  const [tags, setTags] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sourceLinks, setSourceLinks] = useState("");
  const [generatingFromLinks, setGeneratingFromLinks] = useState(false);
  const [linkError, setLinkError] = useState("");

  const [checking, setChecking] = useState(false);
  const [grammarResult, setGrammarResult] = useState<GrammarResult | null>(null);
  const [grammarError, setGrammarError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);

  // Draft autosave — a failed submit or closed tab never loses writing
  useEffect(() => {
    try {
      const raw = localStorage.getItem("lv_draft");
      if (raw) {
        const d = JSON.parse(raw);
        if (d.title || d.content) {
          setTitle(d.title || "");
          setSummary(d.summary || "");
          setContent(d.content || "");
          setCategory(d.category || "Opinion");
          setTags(d.tags || "");
          setImageUrl(d.imageUrl || "");
          setDraftRestored(true);
        }
      }
    } catch { /* */ }
  }, []);

  useEffect(() => {
    if (submitted) return;
    const t = setTimeout(() => {
      try {
        if (title || content) localStorage.setItem("lv_draft", JSON.stringify({ title, summary, content, category, tags, imageUrl }));
      } catch { /* */ }
    }, 800);
    return () => clearTimeout(t);
  }, [title, summary, content, category, tags, imageUrl, submitted]);

  const wordCount = content.replace(/<[^>]*>/g, "").trim().split(/\s+/).filter(Boolean).length;

  const draftHeadline = (value: string) => value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)[0]
    ?.slice(0, 120)
    .replace(/[,:;\-]+$/, "") || "Reader Submission";

  const handleGrammarCheck = async () => {
    setChecking(true);
    setGrammarResult(null);
    setGrammarError("");
    try {
      const res = await fetch("/api/write/grammar-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (data.success) setGrammarResult(data);
      else setGrammarError(data.error || "Grammar check is unavailable. You can still submit your article.");
    } catch { setGrammarError("Grammar check is unavailable. You can still submit your article."); }
    setChecking(false);
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError("Add article content before submitting.");
      return;
    }
    const submissionTitle = title.trim() || draftHeadline(content);
    if (!title.trim()) setTitle(submissionTitle);
    if (!userId) {
      setError("Your session has expired — sign in again from the ✍️ menu, your draft is saved on this device.");
      return;
    }
    setSubmitting(true);
    setError("");
    // Never hang forever on "Submitting…" — 25s is far beyond a healthy call
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 25000);
    try {
      const idToken = await firebaseUser?.getIdToken();
      if (!idToken) throw new Error("Your sign-in session has expired");
      const res = await fetch("/api/write/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        signal: abort.signal,
        body: JSON.stringify({
          uid: userId,
          title: submissionTitle,
          summary,
          content: content.includes("<p>") ? content : `<p>${content.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br/>")}</p>`,
          category,
          tags,
          imageUrl,
          authorName: userName,
        }),
      });
      let data: { success?: boolean; postId?: string; needsImage?: boolean; error?: string } = {};
      try { data = await res.json(); } catch { /* non-JSON error page */ }
      if (data.success) {
        setUserRole("contributor");
        try { localStorage.removeItem("lv_draft"); } catch { /* */ }
        setSubmitted(true);
        // Generate the AI cover in the background — keepalive lets it
        // complete even if the writer navigates away immediately.
        if (data.needsImage && data.postId) {
          fetch("/api/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
            body: JSON.stringify({
              prompt: `Editorial caricature for the headline: "${submissionTitle}". ${summary.slice(0, 140)}. Bold newspaper cartoon, expressive exaggerated figures, vibrant colours, thick ink outlines, no text, labels, photographs, or photorealism.`,
              postId: data.postId,
            }),
          }).catch(() => {});
        }
      } else if (res.status === 404 || res.status === 403) {
        setError(data.error || "Your contributor profile wasn't found — open ✍️ Write With Us and register once, then submit again. Your draft is saved on this device.");
      } else {
        setError((data.error || `Submission failed (HTTP ${res.status})`) + " — your draft is safe on this device, try again.");
      }
    } catch (e: unknown) {
      setError((e as Error)?.name === "AbortError"
        ? "The server is taking unusually long. Your draft is saved on this device — refresh the page (Cmd/Ctrl+Shift+R) and try again."
        : "Network error — check your connection and try again. Your draft is saved on this device.");
    } finally {
      clearTimeout(timer);
      setSubmitting(false);
    }
  };

  const handleGenerateFromLinks = async () => {
    const links = sourceLinks.split(/[\n,]+/).map((link) => link.trim()).filter(Boolean);
    if (!links.length || links.length > 20) {
      setLinkError("Add between 1 and 20 source links.");
      return;
    }
    const idToken = await firebaseUser?.getIdToken();
    if (!idToken) { setLinkError("Sign in again before generating a draft."); return; }
    setGeneratingFromLinks(true); setLinkError("");
    try {
      const res = await fetch("/api/write/generate-from-links", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ links, category, angle: summary }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Could not generate a draft.");
      setTitle(data.title || title);
      setSummary(data.summary || summary);
      setContent(data.content || content);
      if (Array.isArray(data.tags)) setTags(data.tags.join(", "));
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : "Could not generate a draft.");
    } finally { setGeneratingFromLinks(false); }
  };

  // Signing in is enough to submit a first article. The server creates a
  // contributor profile during the protected submission request.
  if (authLoading) {
    return <main className="grid min-h-screen place-items-center bg-white font-inter text-xs font-bold uppercase tracking-widest text-black/50 dark:bg-[#0a0a0a] dark:text-white/50">Loading author workspace...</main>;
  }

  if (!isLoggedIn) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen pt-[220px] pb-24 bg-white dark:bg-[#0a0a0a]">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h1 className="text-3xl font-newsreader font-black mb-4 dark:text-white">Sign In Required</h1>
            <p className="text-sm font-inter opacity-60 mb-6 dark:text-white/60">Sign in to submit your article for editorial review.</p>
            <Link href="/write" className="inline-block bg-black text-white px-8 py-4 text-xs font-inter font-black uppercase tracking-widest hover:bg-primary dark:bg-white dark:text-black">
              Sign In →
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Success
  if (submitted) {
    return (
      <AuthorWorkspace view="write">
        <div className="min-h-screen px-4 py-16 md:px-12 md:py-20">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            </motion.div>
            <h1 className="text-3xl font-newsreader font-black mb-4 dark:text-white">Submitted!</h1>
            <p className="text-sm font-inter opacity-60 mb-6 dark:text-white/60">
              Your article is now under editorial review. You&apos;ll receive an email when it&apos;s published.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/write/dashboard" className="border-2 border-black dark:border-white/30 px-6 py-3 text-xs font-inter font-black uppercase tracking-widest dark:text-white hover:bg-black hover:text-white transition-colors">
                My Submissions
              </Link>
              <button onClick={() => { setSubmitted(false); setTitle(""); setSummary(""); setContent(""); setGrammarResult(null); }} className="bg-black text-white px-6 py-3 text-xs font-inter font-black uppercase tracking-widest hover:bg-primary dark:bg-white dark:text-black">
                Write Another
              </button>
            </div>
          </div>
        </div>
      </AuthorWorkspace>
    );
  }

  return (
    <AuthorWorkspace view="write">
      <div className="min-h-screen px-4 py-8 md:px-12 md:py-12">
        <div className="max-w-5xl">
          {/* Header */}
          <Link href="/write" className="inline-flex items-center gap-2 text-[10px] font-inter font-black uppercase tracking-widest opacity-40 hover:opacity-100 hover:text-primary mb-6 dark:text-white/40">
            <ArrowLeft className="w-4 h-4" /> Write With Us
          </Link>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl md:text-4xl font-newsreader font-black dark:text-white">Write Your Article</h1>
              <p className="text-xs font-inter opacity-40 mt-1 dark:text-white/40">By {userName} • {wordCount} words{draftRestored ? " • draft restored ✓" : ""}</p>
            </div>
            <span className="text-[9px] font-inter font-bold uppercase tracking-widest px-3 py-1 bg-primary/10 text-primary">{isContributor ? "Contributor" : "Guest Submission"}</span>
          </div>

          {/* Editor */}
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="text-[9px] font-inter font-black uppercase tracking-widest opacity-60 dark:text-white/60">Headline *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Your compelling headline..." className="w-full border-b-2 border-black dark:border-white/30 px-0 py-3 text-2xl md:text-3xl font-newsreader font-black bg-transparent dark:text-white placeholder:opacity-20 focus:outline-none focus:border-primary" />
            </div>

            {/* Category + Tags */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 text-[10px] font-inter font-bold uppercase tracking-widest border-2 transition-colors ${category === c ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white" : "border-black/20 dark:border-white/20 dark:text-white/60 hover:border-black dark:hover:border-white"}`}>
                  {c}
                </button>
              ))}
            </div>

            {/* Summary */}
            <div>
              <label className="text-[9px] font-inter font-black uppercase tracking-widest opacity-60 dark:text-white/60">Summary (2-3 sentences)</label>
              <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={2} placeholder="Brief summary of your article..." className="w-full border-2 border-black dark:border-white/30 px-4 py-3 font-inter text-sm bg-transparent dark:text-white placeholder:opacity-40 mt-1 resize-none" />
            </div>

            {/* Content */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[9px] font-inter font-black uppercase tracking-widest opacity-60 dark:text-white/60">Article Content *</label>
                <span className={`text-[9px] font-inter font-bold ${wordCount > 2000 ? "text-orange-500" : "text-green-600"}`}>
                  {wordCount} words {wordCount > 2000 ? "(consider trimming)" : ""}
                </span>
              </div>
              <textarea value={content} onChange={e => setContent(e.target.value)} rows={20} placeholder="Write your article here...

You can use HTML tags like <h2>, <p>, <blockquote> for formatting, or just write plain text — we'll format it for you.

Tips:
- Start with a strong opening paragraph
- Use subheadings to break up sections
- Support claims with evidence
- End with a clear conclusion" className="w-full border-2 border-black dark:border-white/30 px-4 py-4 font-inter text-sm leading-relaxed bg-transparent dark:text-white placeholder:opacity-30 mt-1 resize-y min-h-[400px]" />
            </div>

            {/* Image URL */}
            <div>
              <label className="text-[9px] font-inter font-black uppercase tracking-widest opacity-60 dark:text-white/60">Image URL (optional — editors may assign one)</label>
              <input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." className="w-full border-2 border-black dark:border-white/30 px-4 py-3 font-inter text-sm bg-transparent dark:text-white placeholder:opacity-40 mt-1" />
            </div>

            <div className="border-2 border-primary/30 bg-primary/5 p-4 md:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-inter font-black uppercase tracking-widest text-primary">Draft from source links</p>
                  <p className="mt-1 text-xs font-inter opacity-60 dark:text-white/60">Add up to 20 public article links. The draft includes source citations for review.</p>
                </div>
                <button type="button" onClick={handleGenerateFromLinks} disabled={generatingFromLinks} className="flex shrink-0 items-center justify-center gap-2 bg-primary px-4 py-2.5 text-[10px] font-inter font-black uppercase tracking-widest text-white hover:bg-black disabled:opacity-40">
                  {generatingFromLinks ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {generatingFromLinks ? "Generating…" : "Generate Draft"}
                </button>
              </div>
              <textarea value={sourceLinks} onChange={(event) => setSourceLinks(event.target.value)} rows={4} placeholder="https://source-one.example/article\nhttps://source-two.example/report" className="mt-4 w-full resize-y border-2 border-black bg-white px-4 py-3 font-inter text-sm dark:border-white/30 dark:bg-transparent dark:text-white" />
              <p className="mt-2 text-[10px] font-inter opacity-50 dark:text-white/50">{sourceLinks.split(/[\n,]+/).map((link) => link.trim()).filter(Boolean).length}/20 links</p>
              {linkError && <p className="mt-2 text-xs font-inter text-red-600 dark:text-red-400">{linkError}</p>}
            </div>

            {/* Tags */}
            <div>
              <label className="text-[9px] font-inter font-black uppercase tracking-widest opacity-60 dark:text-white/60">Tags (comma-separated)</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="politics, modi, parliament" className="w-full border-2 border-black dark:border-white/30 px-4 py-3 font-inter text-sm bg-transparent dark:text-white placeholder:opacity-40 mt-1" />
            </div>

            {/* AI Grammar Check */}
            <div className="border-2 border-primary/30 p-4 md:p-6 bg-primary/5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-inter font-black uppercase tracking-widest text-primary">AI Grammar Assistant</span>
                </div>
                <button onClick={handleGrammarCheck} disabled={checking || wordCount < 50} className="flex items-center gap-2 bg-primary text-white px-4 py-2 text-[10px] font-inter font-black uppercase tracking-widest hover:bg-primary/80 disabled:opacity-40 transition-colors">
                  {checking ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  {checking ? "Checking..." : "Run Grammar Check"}
                </button>
              </div>

              {grammarResult && (
                <div className="space-y-3">
                  <div className="flex gap-4 text-sm font-inter">
                    <span className={`font-bold ${grammarResult.overallScore >= 8 ? "text-green-600" : grammarResult.overallScore >= 5 ? "text-orange-500" : "text-red-500"}`}>
                      Score: {grammarResult.overallScore}/10
                    </span>
                    <span className="opacity-60">Level: {grammarResult.readabilityGrade}</span>
                    <span className="opacity-60">{grammarResult.wordCount} words</span>
                  </div>

                  {grammarResult.corrections.length > 0 && (
                    <div>
                      <p className="text-[9px] font-inter font-bold uppercase tracking-widest opacity-60 mb-2">Corrections</p>
                      {grammarResult.corrections.map((c, i) => (
                        <div key={i} className="flex gap-2 text-xs font-inter py-1.5 border-b border-black/10 dark:border-white/10">
                          <span className="text-red-500 line-through">{c.original}</span>
                          <span>→</span>
                          <span className="text-green-600 font-bold">{c.corrected}</span>
                          <span className="opacity-40 ml-auto">{c.reason}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {grammarResult.suggestions.length > 0 && (
                    <div>
                      <p className="text-[9px] font-inter font-bold uppercase tracking-widest opacity-60 mb-2">Suggestions</p>
                      {grammarResult.suggestions.map((s, i) => (
                        <p key={i} className="text-xs font-inter opacity-60 flex gap-2"><AlertTriangle className="w-3 h-3 text-orange-500 shrink-0 mt-0.5" /> {s}</p>
                      ))}
                    </div>
                  )}

                  {grammarResult.corrections.length === 0 && (
                    <p className="text-xs font-inter text-green-600 flex gap-2"><CheckCircle className="w-3 h-3" /> No errors found. Well written!</p>
                  )}
                </div>
              )}
              {grammarError && (
                <p className="mt-3 text-xs font-inter text-orange-700 dark:text-orange-300">
                  {grammarError}
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 dark:bg-red-500/10 border-2 border-red-200 dark:border-red-500/30 p-4 text-sm font-inter text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <div className="flex items-center justify-between border-t-2 border-black dark:border-white/20 pt-6">
              <p className="text-[9px] font-inter opacity-40 dark:text-white/40">
                Articles go through editorial review before publishing.
              </p>
              <button onClick={handleSubmit} disabled={submitting} className="flex items-center gap-2 bg-black text-white px-8 py-4 text-xs font-inter font-black uppercase tracking-widest hover:bg-primary disabled:opacity-40 transition-colors dark:bg-white dark:text-black dark:hover:bg-primary dark:hover:text-white">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {submitting ? "Submitting..." : "Submit for Review"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </AuthorWorkspace>
  );
}
