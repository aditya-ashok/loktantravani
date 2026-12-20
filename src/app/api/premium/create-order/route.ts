import { NextRequest, NextResponse } from "next/server";

import { createDoc } from "@/lib/firestore-rest";
import { unauthorized, verifyAuth } from "@/lib/api-auth";

const PLANS = {
  monthly: { amount: 9900, label: "LoktantraVani Ultra - monthly", premiumPlan: "ultra" },
  annual: { amount: 79900, label: "LoktantraVani Ultra Pro - annual", premiumPlan: "ultra-pro" },
} as const;

export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth.authorized || !auth.uid) return unauthorized("Sign in before starting payment.");

  const { planId } = await req.json().catch(() => ({})) as { planId?: string };
  if (planId !== "monthly" && planId !== "annual") {
    return NextResponse.json({ error: "Choose a valid membership plan." }, { status: 400 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Payments are not configured yet. Please contact LoktantraVani support." }, { status: 503 });
  }

  const plan = PLANS[planId];
  const receipt = `lv_${auth.uid.slice(0, 12)}_${Date.now()}`.slice(0, 40);
  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      },
      body: JSON.stringify({
        amount: plan.amount,
        currency: "INR",
        receipt,
        notes: { uid: auth.uid, plan: planId },
      }),
      cache: "no-store",
    });
    const order = await response.json();
    if (!response.ok || !order.id) {
      console.error("Razorpay order error", order);
      return NextResponse.json({ error: "Could not start Razorpay checkout. Please try again." }, { status: 502 });
    }

    await createDoc("premiumOrders", {
      razorpayOrderId: order.id,
      uid: auth.uid,
      email: auth.email || "",
      planId,
      premiumPlan: plan.premiumPlan,
      amount: plan.amount,
      currency: "INR",
      status: "created",
    });

    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      razorpayKey: keyId,
      planName: plan.label,
    });
  } catch (error) {
    console.error("premium create-order error", error);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 500 });
  }
}
