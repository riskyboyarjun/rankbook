import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { z } from "zod";
import { rejectCrossOrigin } from "@/lib/request-security";

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(120).optional(),
  locale: z.enum(["en", "hi"]).optional(),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to continue.", 401);
    const [rows] = await getPool().execute("SELECT locale FROM users WHERE id = ?", [session.id]);
    const locale = (rows as Array<{ locale: string }>)[0]?.locale ?? "en";
    return Response.json({ user: { id: session.id, name: session.display_name, phone: session.phone_e164, locale } });
  } catch (error) {
    console.error("Session lookup failed", error);
    return errorResponse("Unable to load account.");
  }
}

export async function PATCH(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to update your profile.", 401);
    const input = profileSchema.safeParse(await request.json());
    if (!input.success || (!input.data.displayName && !input.data.locale)) return errorResponse("Provide a valid profile update.", 400);
    await getPool().execute(
      "UPDATE users SET display_name = COALESCE(?, display_name), locale = COALESCE(?, locale), updated_at = UTC_TIMESTAMP(3) WHERE id = ?",
      [input.data.displayName ?? null, input.data.locale ?? null, session.id],
    );
    return Response.json({ updated: true });
  } catch (error) {
    console.error("Profile update failed", error);
    return errorResponse("Unable to update your profile.");
  }
}
