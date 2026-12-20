"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, User, Sparkles, Loader2, Maximize2, Minimize2, RotateCcw, Square } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface VaniBotProps {
  articleContext?: string;
  articleTitle?: string;
}

function toPlainText(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function VaniBot({ articleContext, articleTitle }: VaniBotProps) {
  const { lang, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: t(
        articleTitle
          ? `Hi! I'm Vani AI. I've read "${articleTitle}". Ask me anything about it or today's news!`
          : `Hi! I'm Vani AI, your editorial assistant. Ask me about any of today's articles or news!`,
        articleTitle
          ? `नमस्ते! मैं वाणी एआई हूँ। मैंने "${articleTitle}" पढ़ लिया है। इसके बारे में या आज की किसी भी खबर के बारे में पूछें!`
          : `नमस्ते! मैं वाणी एआई हूँ। आज के किसी भी लेख या समाचार के बारे में मुझसे पूछें!`
      )
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [headlines, setHeadlines] = useState("");
  const [contextReady, setContextReady] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const articleText = useMemo(() => articleContext ? toPlainText(articleContext).slice(0, 2600) : "", [articleContext]);
  const suggestions = articleTitle
    ? [t("What are the key points?", "मुख्य बातें क्या हैं?"), t("Why does this matter?", "यह क्यों महत्वपूर्ण है?")]
    : [t("What are today's top stories?", "आज की प्रमुख खबरें क्या हैं?"), t("Explain the biggest India story", "भारत की सबसे बड़ी खबर समझाइए")];

  // Load broader context only after the reader opens the assistant. This keeps
  // the floating widget out of the page's initial network work.
  useEffect(() => {
    if (!isOpen || contextReady) return;
    const controller = new AbortController();
    (async () => {
      try {
        const cached = sessionStorage.getItem("lv_vani_headlines");
        if (cached) {
          setHeadlines(cached);
          setContextReady(true);
          return;
        }
        const res = await fetch("/api/admin/list-posts?limit=15", { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (data.posts) {
          const context = data.posts.slice(0, 8).map((p: { title: string; summary?: string; category?: string }) =>
            `- [${p.category || "News"}] ${p.title}${p.summary ? ` — ${p.summary.slice(0, 60)}` : ""}`
          ).join("\n");
          sessionStorage.setItem("lv_vani_headlines", context);
          setHeadlines(context);
        }
      } catch { /* Context is helpful, but never blocks a question. */
      } finally {
        if (!controller.signal.aborted) setContextReady(true);
      }
    })();
    return () => controller.abort();
  }, [isOpen, contextReady]);

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (rawMessage: string) => {
    if (!rawMessage.trim() || loading) return;
    const userMsg = rawMessage.trim();
    setInput("");
    setError("");
    const nextMessages = [...messages, { role: "user" as const, content: userMsg }];
    setMessages(nextMessages);
    setLoading(true);
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const firstUser = nextMessages.findIndex((message) => message.role === "user");
      const res = await fetch("/api/vani-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language: lang,
          article: articleTitle ? { title: articleTitle, content: articleText } : undefined,
          headlines,
          messages: nextMessages.slice(firstUser).slice(-6),
        }),
      });
      const data = await res.json();
      if (res.ok && data.result) {
        setMessages(prev => [...prev, { role: "assistant", content: data.result }]);
      } else {
        throw new Error(data.error || "No answer returned");
      }
    } catch (requestError) {
      if (requestError instanceof DOMException && requestError.name === "AbortError") return;
      setError(requestError instanceof Error ? requestError.message : t("I couldn't reach Vani AI. Please try again.", "वाणी एआई से संपर्क नहीं हो पाया। कृपया फिर कोशिश करें।"));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
      requestRef.current = null;
    }
  };

  const handleSend = (event: React.FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const cancelRequest = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setLoading(false);
    setError(t("Response stopped.", "उत्तर रोक दिया गया।"));
  };

  const resetConversation = () => {
    if (loading) return;
    setMessages([{ role: "assistant", content: t(
      articleTitle ? `Let's talk about "${articleTitle}".` : "What would you like to know?",
      articleTitle ? `आइए "${articleTitle}" के बारे में बात करें।` : "आप क्या जानना चाहेंगे?"
    ) }]);
    setError("");
  };

  return (
    <>
      {/* Floating Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t("Open Vani AI assistant", "वाणी एआई सहायक खोलें")}
        className={cn(
          "fixed bottom-6 right-6 z-[100] w-14 h-14 bg-black text-white border-2 border-primary flex items-center justify-center hover:scale-110 transition-all shadow-[8px_8px_0px_0px_rgba(255,153,51,0.3)]",
          isOpen && "scale-0 opacity-0"
        )}
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            className={cn(
              "fixed right-6 bottom-6 z-[110] bg-white dark:bg-[#0d0d0d] border-4 border-black dark:border-white shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] dark:shadow-[20px_20px_0px_0px_rgba(255,255,255,0.1)] flex flex-col",
              isExpanded ? "w-full max-w-2xl h-[80vh]" : "w-80 md:w-96 h-[500px]"
            )}
          >
            {/* Header */}
            <div className="bg-black text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={resetConversation} disabled={loading} aria-label="Start a new conversation" className="opacity-40 hover:opacity-100 disabled:opacity-20 transition-opacity">
                  <RotateCcw className="w-4 h-4" />
                </button>
                <div className="w-8 h-8 bg-primary text-white flex items-center justify-center font-newsreader font-black text-lg">V</div>
                <div>
                   <h4 className="text-[10px] font-inter font-black uppercase tracking-widest leading-none">Vani AI Assistant</h4>
                   <p className="text-[8px] font-inter opacity-60 uppercase mt-1 leading-none">Editorial Expert</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsExpanded(!isExpanded)} aria-label={isExpanded ? "Minimize Vani AI" : "Expand Vani AI"} className="opacity-40 hover:opacity-100 transition-opacity">
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button onClick={() => setIsOpen(false)} aria-label="Close Vani AI" className="opacity-40 hover:opacity-100 transition-opacity">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Context Badge */}
            {articleTitle && (
                <div className="px-4 py-2 bg-primary/5 border-b border-black/5 flex items-center gap-2 overflow-hidden">
                    <Sparkles className="w-3 h-3 text-primary shrink-0" />
                    <span className="text-[8px] font-inter font-bold uppercase truncate opacity-60">Discussing: {articleTitle}</span>
                </div>
            )}

            {/* Messages */}
            <div 
              ref={scrollRef}
              aria-live="polite"
              className="flex-1 overflow-y-auto p-4 space-y-4 font-inter text-sm"
            >
              {messages.map((m, i) => (
                <div key={i} className={cn(
                    "flex gap-3",
                    m.role === "user" ? "flex-row-reverse" : ""
                )}>
                    <div className={cn(
                        "w-6 h-6 shrink-0 flex items-center justify-center text-[10px] font-bold",
                        m.role === "assistant" ? "bg-primary/20 text-primary" : "bg-black text-white"
                    )}>
                        {m.role === "assistant" ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>
                    <div className={cn(
                        "max-w-[82%] whitespace-pre-wrap p-3 rounded-none border leading-relaxed",
                        m.role === "assistant" ? "bg-gray-50 dark:bg-white/5 border-black/5 dark:border-white/5" : "bg-black text-white border-black"
                    )}>
                        {m.content}
                    </div>
                </div>
              ))}
              {loading && (
                  <div className="flex gap-3">
                      <div className="w-6 h-6 bg-primary/20 text-primary flex items-center justify-center">
                          <Loader2 className="w-3 h-3 animate-spin" />
                      </div>
                      <div className="p-3 bg-gray-50 border border-black/5 italic text-xs dark:bg-white/5">
                          Vani is writing...
                      </div>
                  </div>
              )}
              {error && <p className="text-xs font-inter text-red-600 dark:text-red-400">{error}</p>}
              {!loading && messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} onClick={() => void sendMessage(suggestion)} className="border border-primary/40 px-2.5 py-2 text-left text-[10px] font-inter font-bold text-primary transition-colors hover:bg-primary hover:text-white">
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 border-t-2 border-black/10 dark:border-white/10 flex gap-2">
              <input 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={t("Ask Vani AI...", "वाणी से पूछें...")}
                className="flex-1 border-2 border-black dark:border-white/50 bg-white dark:bg-[#1a1a1a] p-2.5 text-xs font-inter font-bold outline-none focus:border-primary transition-colors"
                autoFocus
              />
              {loading ? (
                <button type="button" onClick={cancelRequest} aria-label={t("Stop response", "उत्तर रोकें")} className="bg-red-600 px-4 text-white transition-colors hover:bg-red-700">
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button 
                  type="submit"
                  disabled={!input.trim()}
                  aria-label={t("Send message", "संदेश भेजें")}
                  className="bg-black dark:bg-white text-white dark:text-black px-4 font-inter font-black text-[10px] uppercase tracking-widest hover:bg-primary transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
