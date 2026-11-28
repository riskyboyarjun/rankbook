import { z } from "zod";
import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const orderSchema = z.object({ productSlug: z.string().min(2).max(140) });

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to view your orders.", 401);
    const [rows] = await getPool().execute(
      `SELECT o.id, o.order_number AS orderNumber, o.total_paise AS totalPaise, o.currency,
              o.status, o.created_at AS createdAt, p.title AS product
       FROM orders o JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       WHERE o.user_id = ? ORDER BY o.created_at DESC LIMIT 50`,
      [session.id],
    );
    return Response.json({ orders: rows });
  } catch (error) {
    console.error("Student order list failed", error);
    return errorResponse("Unable to load your orders.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in before creating an order.", 401);
    const input = orderSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Choose a valid product.", 400);
    const idempotencyKey = request.headers.get("idempotency-key");
    if (!idempotencyKey || idempotencyKey.length > 100) return errorResponse("A valid idempotency key is required.", 400);
    const pool = getPool();
    const [existingRows] = await pool.execute(
      "SELECT id, order_number AS orderNumber, total_paise AS totalPaise, currency, status FROM orders WHERE user_id = ? AND idempotency_key = ?",
      [session.id, idempotencyKey],
    );
    const existing = (existingRows as Array<Record<string, unknown>>)[0];
    if (existing) return Response.json({ order: existing });
    const [products] = await pool.execute(
      "SELECT id, title, price_paise, currency FROM products WHERE slug = ? AND status = 'published'",
      [input.data.productSlug],
    );
    const product = (products as Array<{ id: string; title: string; price_paise: number; currency: string }>)[0];
    if (!product) return errorResponse("This product is not available for purchase.", 404);
    const orderId = crypto.randomUUID();
    const orderNumber = `RB-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        `INSERT INTO orders (id, user_id, order_number, subtotal_paise, discount_paise, tax_paise, total_paise, currency, status, idempotency_key, created_at)
         VALUES (?, ?, ?, ?, 0, 0, ?, ?, 'pending_payment', ?, UTC_TIMESTAMP(3))`,
        [orderId, session.id, orderNumber, product.price_paise, product.price_paise, product.currency, idempotencyKey],
      );
      await connection.execute(
        "INSERT INTO order_items (order_id, product_id, unit_price_paise) VALUES (?, ?, ?)",
        [orderId, product.id, product.price_paise],
      );
      await connection.commit();
      return Response.json({
        order: { id: orderId, orderNumber, title: product.title, totalPaise: product.price_paise, currency: product.currency, status: "pending_payment" },
      }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Order creation failed", error);
    return errorResponse("Unable to create the order.");
  }
}
