import { refreshSession } from "@/lib/auth";
import { errorResponse } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";

export async function POST(request: Request) {
  const originFailure = rejectCrossOrigin(request);
  if (originFailure) return originFailure;
  try {
    const refreshed = await refreshSession();
    if (!refreshed) return errorResponse("Session expired. Sign in again.", 401);
    return Response.json({ refreshed: true });
  } catch (error) {
    console.error("Session refresh failed", error);
    return errorResponse("Unable to refresh your session.");
  }
}
