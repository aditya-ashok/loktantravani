/**
 * POST /api/write/grammar-check
 * AI grammar + clarity check using Gemini
 */
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const GEMINI_KEY = () => (process.env.GEMINI_API_KEY || "").trim();

function advisoryResult(wordCount: number, suggestion: string) {
  return {
    success: true,
    overallScore: 0,
    corrections: [],
    suggestions: [suggestion],
    readabilityGrade: "Not assessed",
    wordCount,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { content, title } = await req.json();
    if (!content) {
      return NextResponse.json({ error: "content required" }, { status: 400 });
    }

    const key = GEMINI_KEY();
    if (!key) {
      const wordCount = content.replace(/<[^>]*>/g, "").trim().split(/\s+/).filter(Boolean).length;
      return NextResponse.json(advisoryResult(wordCount, "AI grammar review is not configured. You can still submit your article for editorial review."));
    }

    const plainText = content.replace(/<[^>]*>/g, "").slice(0, 5000);
    const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;

    const prompt = `You are a professional newspaper copy editor. Proofread this article.

TITLE: ${title || "Untitled"}
CONTENT:
${plainText}

Check for:
1. Grammar and spelling errors
2. Clarity and readability
3. Sentence structure
4. Punctuation
5. Factual consistency (flag claims that seem unverifiable)

Return ONLY valid JSON:
{
  "overallScore": 8,
  "corrections": [
    {"original": "exact text with error", "corrected": "fixed version", "reason": "brief explanation"}
  ],
  "suggestions": ["tip 1", "tip 2"],
  "readabilityGrade": "College level",
  "wordCount": 1200
}

If the article is well-written with no errors, return an empty corrections array and high score.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 2000,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(advisoryResult(wordCount, "AI grammar review is temporarily unavailable. You can still submit your article for editorial review."));
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";

    // Parse JSON
    const clean = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
    let result: Record<string, unknown>;
    try { result = JSON.parse(clean) as Record<string, unknown>; } catch {
      const m = text.match(/\{[\s\S]*\}/);
      if (m) {
        try { result = JSON.parse(m[0]) as Record<string, unknown>; }
        catch { return NextResponse.json(advisoryResult(wordCount, "AI grammar review could not be parsed. You can still submit your article for editorial review.")); }
      } else {
        return NextResponse.json(advisoryResult(wordCount, "AI grammar review could not be parsed. You can still submit your article for editorial review."));
      }
    }

    return NextResponse.json({
      success: true,
      overallScore: typeof result.overallScore === "number" ? result.overallScore : 0,
      corrections: Array.isArray(result.corrections) ? result.corrections : [],
      suggestions: Array.isArray(result.suggestions) ? result.suggestions : [],
      readabilityGrade: typeof result.readabilityGrade === "string" ? result.readabilityGrade : "Not assessed",
      wordCount: typeof result.wordCount === "number" ? result.wordCount : wordCount,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
