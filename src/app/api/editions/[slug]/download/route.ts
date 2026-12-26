import { NextRequest, NextResponse } from "next/server";
import { getDoc, setDoc } from "@/lib/firestore-rest";
import { EDITION_DOWNLOAD_BASELINE } from "@/lib/editions";

/**
 * POST /api/editions/[slug]/download — increment download counter on button click.
 * GET-then-PATCH (not strictly atomic; fine for a display counter — losing 1-2 is harmless).
 * Returns the baseline-adjusted display number so the client can update in place.
 */
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const path = `editions/${slug}`;
  const current = await getDoc(path);
  const next = (Number(current?.downloads) || 0) + 1;
  try {
    await setDoc(path, { downloads: next });
  } catch {
    return NextResponse.json({ ok: false, display: next + EDITION_DOWNLOAD_BASELINE - 1 }, { status: 200 });
  }
  return NextResponse.json({ ok: true, downloads: next, display: next + EDITION_DOWNLOAD_BASELINE });
}
