/**
 * GET  /api/admin/social-queue?status=pending|posted|all
 *      List queued social posts (captions awaiting review).
 * POST /api/admin/social-queue
 *      Body: { id: string, captions?, posted?, status? }
 *      Merge fields into socialQueue/{id}.
 */

import { NextRequest, NextResponse } from "next/server";
import { setDoc } from "@/lib/firestore-rest";
import { verifyAuth, unauthorized } from "@/lib/api-auth";

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "loktantravani-2d159";
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function withKey(url: string): string {
  if (!API_KEY) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}key=${API_KEY}`;
}

type FsValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { mapValue: { fields: Record<string, FsValue> } }
  | { arrayValue: { values: FsValue[] } };

function fromFsValue(v: FsValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return parseInt(v.integerValue, 10);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("mapValue" in v) {
    const obj: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) {
      obj[k] = fromFsValue(val);
    }
    return obj;
  }
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFsValue);
  return null;
}

export async function GET(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth.authorized) return unauthorized(auth.error);

  const status = req.nextUrl.searchParams.get("status") || "pending";

  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId: "socialQueue" }],
    limit: 200,
  };
  if (status !== "all") {
    structuredQuery.where = {
      fieldFilter: {
        field: { fieldPath: "status" },
        op: "EQUAL",
        value: { stringValue: status },
      },
    };
  }

  const res = await fetch(withKey(`${BASE}:runQuery`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery }),
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ items: [] });

  const results = await res.json();
  const items = results
    .filter((r: Record<string, unknown>) => r.document)
    .map((r: { document: { name: string; fields: Record<string, FsValue> } }) => {
      const id = r.document.name.split("/").pop() || "";
      const data: Record<string, unknown> = { id };
      for (const [k, v] of Object.entries(r.document.fields || {})) {
        data[k] = fromFsValue(v);
      }
      return data;
    })
    .sort((a: Record<string, unknown>, b: Record<string, unknown>) => {
      const aT = (a.createdAt as string) || "";
      const bT = (b.createdAt as string) || "";
      return bT.localeCompare(aT);
    });

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth.authorized) return unauthorized(auth.error);

  try {
    const body = await req.json();
    const { id, ...patch } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const allowed: Record<string, unknown> = {};
    if (patch.captions) allowed.captions = patch.captions;
    if (patch.posted) allowed.posted = patch.posted;
    if (patch.status) allowed.status = patch.status;
    if (Object.keys(allowed).length === 0) {
      return NextResponse.json({ error: "no fields to update" }, { status: 400 });
    }

    await setDoc(`socialQueue/${id}`, allowed);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
