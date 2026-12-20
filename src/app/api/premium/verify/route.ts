import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { getDoc, queryByField, setDoc } from "@/lib/firestore-rest";
import { unauthorized, verifyAuth } from "@/lib/api-auth";

const PLAN_DURATION_DAYS: Record<string, number> = { monthly: 30, annual: 365 };

function signaturesMatch(expected: string, supplied: string) {
  const expectedBuffer = Buffer.from(expected, "hex");
  const suppliedBuffer = Buffer.from(supplied, "hex");
  return expectedBuffer.length === suppliedBuffer.length && crypto.timingSafeEqual(expectedBuffer, suppliedBuffer);
}

export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth.authorized || !auth.uid) return unauthorized("Sign in before verifying payment.");

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json().catch(() => ({}));
  if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((value) => typeof value === "string" && value.length > 0)) {
    return NextResponse.json({ success: false, error: "The payment response was incomplete." }, { status: 400 });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return NextResponse.json({ success: false, error: "Payments are not configured yet." }, { status: 503 });

  const orders = await queryByField("premiumOrders", "razorpayOrderId", razorpay_order_id, 1);
  const order = orders[0];
  if (!order || order.uid !== auth.uid || order.status === "verified") {
    return NextResponse.json({ success: false, error: "This payment order is not available for this account." }, { status: 400 });
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
    .digest("hex");
  if (!signaturesMatch(expectedSignature, razorpay_signature)) {
    return NextResponse.json({ success: false, error: "We could not verify this payment." }, { status: 400 });
  }

  const planId = String(order.planId);
  const days = PLAN_DURATION_DAYS[planId];
  if (!days) return NextResponse.json({ success: false, error: "This plan is invalid." }, { status: 400 });

  try {
    const existingUser = await getDoc(`users/${auth.uid}`);
    const currentUntil = typeof existingUser?.premiumUntil === "string" ? new Date(existingUser.premiumUntil).getTime() : 0;
    const startsAt = Math.max(Date.now(), currentUntil);
    const premiumUntil = new Date(startsAt + days * 24 * 60 * 60 * 1000).toISOString();
    const premiumPlan = order.premiumPlan === "ultra-pro" ? "ultra-pro" : "ultra";

    await Promise.all([
      setDoc(`users/${auth.uid}`, {
        premiumPlan,
        premiumStatus: "active",
        premiumSince: new Date().toISOString(),
        premiumUntil,
        premiumPaymentId: razorpay_payment_id,
        premiumOrderId: razorpay_order_id,
      }),
      setDoc(`premiumOrders/${order.id}`, {
        status: "verified",
        razorpayPaymentId: razorpay_payment_id,
        verifiedAt: new Date().toISOString(),
      }),
      setDoc(`subscriptions/sub_${razorpay_payment_id}`, {
        uid: auth.uid,
        email: auth.email || String(order.email || ""),
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        planId,
        premiumPlan,
        amount: order.amount,
        status: "active",
        expiresAt: premiumUntil,
      }),
    ]);

    return NextResponse.json({ success: true, premiumPlan, premiumUntil });
  } catch (error) {
    console.error("premium verify error", error);
    return NextResponse.json({ success: false, error: "Payment was received but membership activation failed. Contact support with your payment ID." }, { status: 500 });
  }
}
