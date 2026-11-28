import { revokeSession } from "@/lib/auth";
import { errorResponse } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    await revokeSession();
    return Response.json({ success: true });
  } catch (error) {
    console.error("Logout failed", error);
    return errorResponse("Unable to sign out.");
  }
}
