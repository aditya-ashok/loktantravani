/**
 * POST /api/admin/social-captions
 * Body: { id: string }
 *
 * Loads a published post, asks Gemini to write per-platform captions
 * (Instagram / LinkedIn / X), and stores them in socialQueue/{postId}
 * for the admin Social Queue review UI.
 */

import { NextRequest, NextResponse } from "next/server";
import { getDoc, setDoc } from "@/lib/firestore-rest";
import { verifyAuth, unauthorized } from "@/lib/api-auth";

const SITE_URL = "https://loktantravani.in";

async function callGemini(prompt: string): Promise<string> {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingLevel: "minimal" },
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = await res.json();
  const parts = data.candidates?.[0]?.content?.parts as Array<{ text?: string }> | undefined;
  return parts?.map(p => p.text || "").join("") || "";
}

function parseJSON(text: string): Record<string, unknown> | null {
  try {
    const clean = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
    return JSON.parse(clean);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch { return null; }
    }
    return null;
  }
}

function articleUrl(category: string, slug: string): string {
  const cat = (category || "india").toLowerCase().replace(/\s+/g, "-");
  return `${SITE_URL}/${cat}/${slug}`;
}

export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth.authorized) return unauthorized(auth.error);

  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const post = await getDoc(`posts/${id}`);
    if (!post) return NextResponse.json({ error: "post not found" }, { status: 404 });

    const title = (post.title as string) || "";
    const summary = (post.summary as string) || "";
    const category = (post.category as string) || "";
    const slug = (post.slug as string) || "";
    const author = (post.author as string) || "LoktantraVani";
    const imageUrl = (post.imageUrl as string) || "";
    const url = articleUrl(category, slug);

    const prompt = `You are the social editor for "LoktantraVani" — India's Neo Bharat digital newspaper.
Write short, sharp social captions for a newly-published article. Ground everything in the summary; do not invent facts.

ARTICLE
- Title: ${title}
- Summary: ${summary}
- Category: ${category}
- Author: ${author}
- Article URL: ${url}

Return ONLY valid JSON, no markdown fences, matching this schema exactly:
{
  "instagram": "Hook first line. Then 2–3 tight sentences. End with 'Read more — link in bio.' Then a line of 6–10 relevant Indian-news hashtags. No article URL (Instagram kills links in captions). Under 2000 chars.",
  "reel": "A 30-second vertical-video script with HOOK, 3 short FACT beats, WHY IT MATTERS, and CTA. About 70–90 spoken words. No invented visuals or facts.",
  "carousel": "A 7-slide carousel plan. Format exactly as Slide 1: ... through Slide 7: ... Slide 1 is the hook, slides 2–5 are facts, slide 6 is Why It Matters, slide 7 is the website CTA.",
  "facebook": "A conversational 60–100 word post suited to a broad Indian news audience. State the development, ask one substantive discussion question, and include the article URL.",
  "linkedin": "Professional 90–160 word take. Lead with a hook line. One-line summary of what the article argues. Add one 'why this matters' sentence. End with the article URL on its own line, then 3–5 hashtags.",
  "x": "Under 260 characters TOTAL including URL and hashtags. Punchy one-liner or thread-opener. End with the article URL and 1–2 hashtags."
}`;

    const text = await callGemini(prompt);
    const parsed = parseJSON(text);
    if (!parsed) return NextResponse.json({ error: "caption parse failed" }, { status: 502 });

    const captions = {
      instagram: (parsed.instagram as string) || "",
      reel: (parsed.reel as string) || "",
      carousel: (parsed.carousel as string) || "",
      facebook: (parsed.facebook as string) || "",
      linkedin: (parsed.linkedin as string) || "",
      x: (parsed.x as string) || "",
    };

    await setDoc(`socialQueue/${id}`, {
      postId: id,
      title,
      summary,
      category,
      slug,
      author,
      imageUrl,
      url,
      captions,
      status: "pending",
      posted: { instagram: false, reel: false, carousel: false, facebook: false, linkedin: false, x: false },
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, captions });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
