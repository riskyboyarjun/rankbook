export function rejectCrossOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return Response.json({ error: { code: "REQUEST_ERROR", message: "Request origin is required." } }, { status: 403 });
  try {
    if (new URL(origin).origin === new URL(request.url).origin) return null;
  } catch {
    return Response.json({ error: { code: "REQUEST_ERROR", message: "Invalid request origin." } }, { status: 403 });
  }
  return Response.json({ error: { code: "REQUEST_ERROR", message: "Cross-origin request rejected." } }, { status: 403 });
}
