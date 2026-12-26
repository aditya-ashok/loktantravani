import { NextRequest, NextResponse } from "next/server";
import { getDoc } from "@/lib/firestore-rest";
import { EDITION_DOWNLOAD_BASELINE } from "@/lib/editions";

/** GET /api/editions/[slug] — returns public download stats (count + baseline-adjusted display). */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const doc = await getDoc(`editions/${slug}`);
  const raw = Number(doc?.downloads) || 0;
  return NextResponse.json(
    { slug, downloads: raw, display: raw + EDITION_DOWNLOAD_BASELINE },
    { headers: { "Cache-Control": "public, max-age=30, s-maxage=30" } }
  );
}
