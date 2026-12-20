/**
 * POST /api/auth/check-role
 * Lightweight role check using Firestore REST API (no heavy SDK)
 * Body: { email: string, uid: string, name?: string, avatar?: string }
 */

import { NextRequest, NextResponse } from "next/server";

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "loktantravani-2d159";
const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

async function firestoreGet(path: string) {
  const res = await fetch(`${FIRESTORE_URL}/${path}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

async function firestoreQuery(collectionPath: string, fieldPath: string, value: string) {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: collectionPath }],
          where: {
            fieldFilter: {
              field: { fieldPath },
              op: "EQUAL",
              value: { stringValue: value },
            },
          },
          limit: 5,
        },
      }),
      cache: "no-store",
    }
  );
  if (!res.ok) return [];
  const results = await res.json();
  return results.filter((r: Record<string, unknown>) => r.document);
}

async function firestoreSet(path: string, fields: Record<string, unknown>) {
  const firestoreFields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v === null || v === undefined) {
      firestoreFields[k] = { nullValue: null };
    } else if (typeof v === "string") {
      firestoreFields[k] = { stringValue: v };
    } else if (typeof v === "number") {
      firestoreFields[k] = { integerValue: String(v) };
    }
  }
  // Use PATCH with updateMask for merge behavior
  const fieldPaths = Object.keys(fields).join("&updateMask.fieldPaths=");
  await fetch(
    `${FIRESTORE_URL}/${path}?updateMask.fieldPaths=${fieldPaths}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: firestoreFields }),
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    const { email, uid, name, avatar } = await req.json();
    if (!uid) {
      return NextResponse.json({ role: "guest" });
    }

    let resolvedRole = "guest";

    // 1. Check by UID
    const uidDoc = await firestoreGet(`users/${uid}`);
    if (uidDoc?.fields?.role?.stringValue) {
      resolvedRole = uidDoc.fields.role.stringValue;
    }

    // 2. If still guest, check by email
    if (resolvedRole === "guest") {
      const results = await firestoreQuery("users", "email", email);
      for (const r of results) {
        const role = r.document?.fields?.role?.stringValue;
        if (role === "admin" || role === "author") {
          resolvedRole = role;
          break;
        }
      }
    }

    // 3. Upsert profile under real UID — but NEVER overwrite an existing
    // role or name: a transient read failure above must not demote a
    // registered contributor back to guest ("Access Required" bug).
    const docExists = !!uidDoc?.fields;
    const upsert: Record<string, unknown> = {};
    if (email) upsert.email = email;
    if (!docExists) {
      upsert.role = resolvedRole;
      upsert.name = name || email?.split("@")[0] || "Contributor";
      upsert.avatar = avatar || "";
    } else {
      if (!uidDoc.fields?.name?.stringValue && name) upsert.name = name;
      if (!uidDoc.fields?.avatar?.stringValue && avatar) upsert.avatar = avatar;
      // Promote from email-matched admin/author docs, never demote
      if (resolvedRole !== "guest" && uidDoc.fields?.role?.stringValue !== resolvedRole) upsert.role = resolvedRole;
    }
    await firestoreSet(`users/${uid}`, upsert);

    // Return interests if available
    const interestValues = uidDoc?.fields?.interests?.arrayValue?.values as Array<{ stringValue?: string }> | undefined;
    const interests = interestValues?.map((value) => value.stringValue || "").filter(Boolean) || [];
    const storedPremiumPlan = uidDoc?.fields?.premiumPlan?.stringValue;
    const storedPremiumUntil = uidDoc?.fields?.premiumUntil?.stringValue;
    const premiumActive = (storedPremiumPlan === "ultra" || storedPremiumPlan === "ultra-pro")
      && (!storedPremiumUntil || new Date(storedPremiumUntil).getTime() > Date.now());

    return NextResponse.json({
      role: resolvedRole,
      interests,
      premiumPlan: premiumActive ? storedPremiumPlan : "free",
      premiumUntil: premiumActive ? storedPremiumUntil || null : null,
    }, {
      headers: {
        "Cache-Control": "private, max-age=60, s-maxage=60",
      }
    });
  } catch (error) {
    console.error("check-role error:", error);
    return NextResponse.json({ role: "guest", error: String(error) });
  }
}
