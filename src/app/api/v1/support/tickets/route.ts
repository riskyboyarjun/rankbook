import { z } from "zod";
import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

const ticketSchema = z.object({
  subject: z.string().trim().min(4).max(200),
  category: z.enum(["account", "test", "payment", "content", "other"]),
  message: z.string().trim().min(10).max(5000),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to view support requests.", 401);
    const [rows] = await getPool().execute(
      "SELECT id, subject, category, status, created_at AS createdAt, updated_at AS updatedAt FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
      [session.id],
    );
    return Response.json({ tickets: rows });
  } catch (error) {
    console.error("Support ticket list failed", error);
    return errorResponse("Unable to load support requests.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to contact support.", 401);
    const input = ticketSchema.safeParse(await request.json());
    if (!input.success) return errorResponse("Check the subject and message and try again.", 400);
    const connection = await getPool().getConnection();
    const ticketId = crypto.randomUUID();
    try {
      await connection.beginTransaction();
      await connection.execute(
        "INSERT INTO support_tickets (id, user_id, category, status, subject, created_at, updated_at) VALUES (?, ?, ?, 'open', ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))",
        [ticketId, session.id, input.data.category, input.data.subject],
      );
      await connection.execute(
        "INSERT INTO support_messages (id, ticket_id, sender_user_id, body, created_at) VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3))",
        [crypto.randomUUID(), ticketId, session.id, input.data.message],
      );
      await connection.commit();
      return Response.json({ ticketId, status: "open" }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Support ticket creation failed", error);
    return errorResponse("Unable to create a support request.");
  }
}
