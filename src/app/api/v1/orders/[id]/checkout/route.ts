import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to continue to checkout.", 401);
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return errorResponse("Secure payment checkout is not configured yet.", 503);
    const { id } = await params;
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT o.id, o.order_number, o.total_paise, o.currency, o.status,
              p.provider_order_id, p.status AS payment_status
       FROM orders o LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.id = ? AND o.user_id = ? LIMIT 1`,
      [id, session.id],
    );
    const order = (rows as Array<{ id: string; order_number: string; total_paise: number; currency: string; status: string; provider_order_id: string | null; payment_status: string | null }>)[0];
    if (!order) return errorResponse("Order not found.", 404);
    if (order.status === "paid") return errorResponse("This order is already paid.", 409);
    if (order.provider_order_id && order.payment_status === "created") return Response.json({ keyId, providerOrderId: order.provider_order_id, amount: order.total_paise, currency: order.currency });

    const providerResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount: order.total_paise, currency: order.currency, receipt: order.order_number, notes: { rankbook_order_id: order.id } }),
      cache: "no-store",
    });
    const providerData = await providerResponse.json() as { id?: string; amount?: number; currency?: string; error?: { description?: string } };
    if (!providerResponse.ok || !providerData.id || providerData.amount !== order.total_paise || providerData.currency !== order.currency) {
      console.error("Payment provider order creation failed", providerData.error?.description ?? providerResponse.status);
      return errorResponse("Payment provider could not start checkout. Your order remains unpaid.", 502);
    }
    await pool.execute(
      `INSERT INTO payments (id, order_id, provider, provider_order_id, amount_paise, currency, status, created_at)
       VALUES (?, ?, 'razorpay', ?, ?, ?, 'created', UTC_TIMESTAMP(3))
       ON DUPLICATE KEY UPDATE provider_order_id = VALUES(provider_order_id), status = 'created'`,
      [crypto.randomUUID(), order.id, providerData.id, order.total_paise, order.currency],
    );
    return Response.json({ keyId, providerOrderId: providerData.id, amount: order.total_paise, currency: order.currency });
  } catch (error) {
    console.error("Checkout initialization failed", error);
    return errorResponse("Unable to start secure checkout.");
  }
}
