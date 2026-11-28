import { createHmac, timingSafeEqual } from "node:crypto";
import { getPool } from "@/lib/db";

function failure(message: string, status = 400) {
  return Response.json({ error: { code: "WEBHOOK_REJECTED", message } }, { status });
}

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return failure("Webhook verification is not configured.", 503);
  const signature = request.headers.get("x-razorpay-signature");
  const eventId = request.headers.get("x-razorpay-event-id");
  if (!signature || !eventId || eventId.length > 160) return failure("Webhook signature or event identifier is missing.");
  const rawBody = await request.text();
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  let received: Buffer;
  try { received = Buffer.from(signature, "hex"); }
  catch { return failure("Invalid webhook signature."); }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return failure("Invalid webhook signature.");

  let payload: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; currency?: string; status?: string } } };
  };
  try { payload = JSON.parse(rawBody) as typeof payload; }
  catch { return failure("Invalid webhook body."); }
  if (payload.event !== "payment.captured") return Response.json({ received: true, ignored: true });
  const payment = payload.payload?.payment?.entity;
  if (!payment?.id || !payment.order_id || !payment.amount || !payment.currency || payment.status !== "captured") return failure("Captured payment details are incomplete.");

  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [events] = await connection.execute(
      "SELECT id FROM payment_webhook_events WHERE provider = 'razorpay' AND provider_event_id = ? LIMIT 1 FOR UPDATE",
      [eventId],
    );
    if ((events as unknown[]).length) {
      await connection.commit();
      return Response.json({ received: true, duplicate: true });
    }
    await connection.execute(
      "INSERT INTO payment_webhook_events (id, provider, provider_event_id, status, received_at) VALUES (?, 'razorpay', ?, 'received', UTC_TIMESTAMP(3))",
      [crypto.randomUUID(), eventId],
    );
    const [payments] = await connection.execute(
      `SELECT p.id AS payment_id, p.order_id, p.amount_paise, p.currency, o.status AS order_status
       FROM payments p JOIN orders o ON o.id = p.order_id
       WHERE p.provider = 'razorpay' AND p.provider_order_id = ? FOR UPDATE`,
      [payment.order_id],
    );
    const localPayment = (payments as Array<{ payment_id: string; order_id: string; amount_paise: number; currency: string; order_status: string }>)[0];
    if (!localPayment || Number(localPayment.amount_paise) !== payment.amount || localPayment.currency !== payment.currency || localPayment.order_status === "cancelled") {
      await connection.execute("UPDATE payment_webhook_events SET status = 'failed', processed_at = UTC_TIMESTAMP(3) WHERE provider = 'razorpay' AND provider_event_id = ?", [eventId]);
      await connection.commit();
      return failure("Payment does not match an eligible local order.", 409);
    }
    await connection.execute(
      `UPDATE payments SET provider_payment_id = ?, status = 'captured', verified_at = UTC_TIMESTAMP(3)
       WHERE id = ?`,
      [payment.id, localPayment.payment_id],
    );
    await connection.execute("UPDATE orders SET status = 'paid' WHERE id = ?", [localPayment.order_id]);
    await connection.execute(
      `INSERT IGNORE INTO entitlements (id, user_id, product_id, source_order_id, valid_from, valid_until)
       SELECT ?, o.user_id, oi.product_id, o.id, UTC_TIMESTAMP(3),
              CASE WHEN p.validity_days IS NULL THEN NULL ELSE DATE_ADD(UTC_TIMESTAMP(3), INTERVAL p.validity_days DAY) END
       FROM orders o JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id WHERE o.id = ?`,
      [crypto.randomUUID(), localPayment.order_id],
    );
    await connection.execute("UPDATE payment_webhook_events SET status = 'processed', processed_at = UTC_TIMESTAMP(3) WHERE provider = 'razorpay' AND provider_event_id = ?", [eventId]);
    await connection.commit();
    return Response.json({ received: true, processed: true });
  } catch (error) {
    await connection.rollback();
    console.error("Payment webhook processing failed", error);
    return failure("Webhook processing failed; provider may retry.", 500);
  } finally {
    connection.release();
  }
}
