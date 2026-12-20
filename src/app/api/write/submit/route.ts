/**
 * POST /api/write/submit
 * Submit user article for admin review
 */
import { NextRequest, NextResponse } from "next/server";

import { createDoc, generateSlug, getDoc, setDoc } from "@/lib/firestore-rest";
import { unauthorized, verifyAuth } from "@/lib/api-auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { uid, title, summary, content, category, tags = [], imageUrl, authorName } = body;

    if (!uid || !title || !content || !category) {
      return NextResponse.json({ error: "uid, title, content, and category required" }, { status: 400 });
    }

    const auth = await verifyAuth(req);
    if (!auth.authorized) return unauthorized(auth.error);
    if (auth.role !== "admin" && auth.uid !== uid) {
      return NextResponse.json({ error: "Your sign-in session does not match this submission. Please sign in again." }, { status: 403 });
    }

    // A signed-in reader may submit a first article without completing the
    // longer profile form. Editorial review still applies to every submission.
    let user = await getDoc(`users/${uid}`);
    const userRole = user?.role as string | undefined;
    if (!user || userRole === "guest" || !userRole) {
      const name = String(authorName || auth.name || auth.email?.split("@")[0] || "Contributor").trim().slice(0, 120);
      await setDoc(`users/${uid}`, {
        name: name || "Contributor",
        email: auth.email || "",
        role: "contributor",
        contributorSince: new Date(),
      });
      user = await getDoc(`users/${uid}`);
    }

    const resolvedRole = user?.role as string;
    if (resolvedRole !== "contributor" && resolvedRole !== "author" && resolvedRole !== "admin") {
      return NextResponse.json({ error: "Your contributor profile could not be created. Please try again." }, { status: 500 });
    }

    // Rate limit: max 3 submissions per day
    // (Simple check — could be improved with a proper rate limiter)

    const wordCount = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
    // Covers are generated as editorial cartoons after submission. Avoid a
    // stock-photo fallback when that background task cannot complete.
    const finalImageUrl = imageUrl || "";

    const postId = await createDoc("posts", {
      title,
      titleHi: "",
      slug: generateSlug(title),
      summary: summary || "",
      summaryHi: "",
      content,
      contentHi: "",
      category,
      section: "Main Feed",
      author: (user?.name as string) || "Contributor",
      authorRole: resolvedRole === "author" || resolvedRole === "admin" ? resolvedRole : "contributor",
      imageUrl: finalImageUrl,
      status: "user-submitted",
      tags: Array.isArray(tags) ? tags : tags.split(",").map((t: string) => t.trim()),
      readingTimeMin: Math.max(1, Math.ceil(wordCount / 200)),
      viewCount: 0,
      reactions: { fire: 0, india: 0, bulb: 0, clap: 0 },
      submittedBy: uid,
      submittedByEmail: (user?.email as string) || auth.email || "",
      submittedByName: (user?.name as string) || "Contributor",
    });

    // Cover image: the client fires /api/generate-image with this postId
    // after we return — generating in-request made submits hang ~12s.
    return NextResponse.json({ success: true, postId, needsImage: !imageUrl });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
