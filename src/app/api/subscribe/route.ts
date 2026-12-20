/**
 * Newsletter subscriptions.
 *
 * Public signups verify ownership with a short email OTP. Signed-in accounts
 * are subscribed automatically from the auth client, while retaining a prior
 * explicit unsubscribe choice.
 */
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createDoc, getDoc, queryByField, setDoc } from "@/lib/firestore-rest";
import { unauthorized, verifyAuth } from "@/lib/api-auth";

const RESEND_KEY = () => (process.env.RESEND_API_KEY || "").trim();
const FROM = () => (process.env.RESEND_FROM_NEWSLETTER || process.env.RESEND_FROM || "LoktantraVani <noreply@loktantravani.in>").trim();
const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 60 * 1000;
const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "loktantravani-2d159";
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function cleanEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function otpDocId(email: string): string {
  return crypto.createHash("sha256").update(email).digest("hex");
}

function otpHash(email: string, code: string): string {
  return crypto.createHmac("sha256", process.env.CRON_SECRET || "loktantravani-subscription").update(`${email}:${code}`).digest("hex");
}

async function findSubscriber(email: string) {
  const matches = await queryByField("subscribers", "email", email, 5);
  return matches[0] || null;
}

async function saveSubscriber(email: string, name: string, source: string, reactivate: boolean): Promise<{ created: boolean; active: boolean }> {
  const existing = await findSubscriber(email);
  if (existing) {
    if (existing.active === false && !reactivate) return { created: false, active: false };
    await setDoc(`subscribers/${existing.id}`, {
      active: true,
      name: name || (existing.name as string) || "",
      verifiedAt: new Date(),
      source,
    });
    return { created: false, active: true };
  }

  await createDoc("subscribers", {
    email,
    name,
    active: true,
    source,
    subscribedAt: new Date(),
    verifiedAt: new Date(),
  });
  return { created: true, active: true };
}

async function sendOtp(email: string, code: string): Promise<{ ok: boolean; emailId?: string; error?: string }> {
  const key = RESEND_KEY();
  if (!key) return { ok: false, error: "Email delivery is not configured yet." };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: FROM(),
      to: email,
      subject: `${code} is your LoktantraVani verification code`,
      html: `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px 20px;color:#171717;">
        <h1 style="font-size:28px;margin:0 0 4px;">Loktantra<span style="color:#FF9933;">Vani</span></h1>
        <p style="font-size:13px;color:#666;margin:0 0 28px;">Vani Morning Brief</p>
        <p style="font-size:16px;line-height:1.6;">Use this code to confirm your free daily subscription:</p>
        <p style="font-family:monospace;font-size:32px;font-weight:bold;letter-spacing:8px;margin:24px 0;">${code}</p>
        <p style="font-size:13px;line-height:1.6;color:#666;">It expires in 10 minutes. If you did not request this, you can ignore this email.</p>
      </div>`,
    }),
  });
  const response = await res.json().catch(() => ({})) as { id?: string; message?: string };
  if (res.ok) return { ok: true, emailId: response.id };
  console.warn("Subscription OTP email rejected", response.message || res.status);
  return { ok: false, error: "We could not send the verification code. Please try again shortly." };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action || "request-otp";

    if (action === "backfill-accounts") {
      const auth = await verifyAuth(req);
      const cronAuthorized = !!process.env.CRON_SECRET && req.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}`;
      if ((!auth.authorized || auth.role !== "admin") && !cronAuthorized) return unauthorized(auth.error);
      const res = await fetch(`${FIRESTORE_BASE}/users?pageSize=300`, { cache: "no-store" });
      if (!res.ok) return NextResponse.json({ error: "Could not read account records." }, { status: 502 });
      const data = await res.json();
      let added = 0;
      let alreadyUnsubscribed = 0;
      for (const doc of data.documents || []) {
        const fields = doc.fields || {};
        const email = cleanEmail(fields.email?.stringValue);
        if (!isValidEmail(email)) continue;
        const name = typeof fields.name?.stringValue === "string" ? fields.name.stringValue : "";
        const result = await saveSubscriber(email, name, "account-backfill", false);
        if (result.active) added++;
        else alreadyUnsubscribed++;
      }
      return NextResponse.json({ success: true, subscribed: added, preservedUnsubscribes: alreadyUnsubscribed });
    }

    if (action === "account") {
      const auth = await verifyAuth(req);
      if (!auth.authorized) return unauthorized(auth.error);
      const email = cleanEmail(auth.email);
      if (!isValidEmail(email)) return NextResponse.json({ error: "This account has no email address for the daily brief." }, { status: 400 });
      const result = await saveSubscriber(email, auth.name || "", "account", false);
      return NextResponse.json({ success: true, subscribed: result.active, created: result.created });
    }

    const email = cleanEmail(body.email);
    if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

    if (action === "request-otp") {
      const id = otpDocId(email);
      const existing = await getDoc(`subscriptionOtps/${id}`);
      const lastSent = existing?.sentAt ? new Date(existing.sentAt as string).getTime() : 0;
      if (lastSent && Date.now() - lastSent < OTP_RESEND_DELAY_MS) {
        return NextResponse.json({ error: "Please wait a minute before requesting another code." }, { status: 429 });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const delivery = await sendOtp(email, code);
      if (!delivery.ok) return NextResponse.json({ error: delivery.error }, { status: 502 });

      await setDoc(`subscriptionOtps/${id}`, {
        email,
        name: typeof body.name === "string" ? body.name.trim().slice(0, 120) : "",
        codeHash: otpHash(email, code),
        sentAt: new Date(),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
        consumedAt: null,
      }, false);
      return NextResponse.json({ success: true, message: "Verification code sent.", emailId: delivery.emailId || null });
    }

    if (action === "verify-otp") {
      const code = typeof body.code === "string" ? body.code.replace(/\D/g, "") : "";
      if (code.length !== 6) return NextResponse.json({ error: "Enter the 6-digit verification code." }, { status: 400 });
      const otp = await getDoc(`subscriptionOtps/${otpDocId(email)}`);
      const expired = !otp?.expiresAt || new Date(otp.expiresAt as string).getTime() < Date.now();
      if (!otp || otp.consumedAt || expired || otp.codeHash !== otpHash(email, code)) {
        return NextResponse.json({ error: "That code is invalid or has expired. Request a new one." }, { status: 400 });
      }

      const result = await saveSubscriber(email, (otp.name as string) || "", "email-otp", true);
      await setDoc(`subscriptionOtps/${otpDocId(email)}`, { consumedAt: new Date() });
      return NextResponse.json({ success: true, subscribed: result.active, created: result.created });
    }

    return NextResponse.json({ error: "Unknown subscription action." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Subscription failed." }, { status: 500 });
  }
}
