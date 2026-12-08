export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ eventId: string; id: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)?.trim().replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId, id } = await params;
  if (!eventId || !id) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ code: "INVALID_JSON" }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  const input = body as Record<string, unknown>;
  if (!("quota" in input) || (input.quota !== null && (!Number.isInteger(input.quota) || (input.quota as number) < 0))
    || (input.note !== undefined && (typeof input.note !== "string" || input.note.length > 300))
    || Object.keys(input).some((key) => key !== "quota" && key !== "note")) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(id)}/quota`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
      body: JSON.stringify(input),
      cache: "no-store",
    });
    const responseText = await upstream.text();
    return new Response(upstream.status === 204 ? null : responseText, {
      status: upstream.status,
      headers: {
        ...(upstream.headers.get("content-type") ? { "Content-Type": upstream.headers.get("content-type")! } : {}),
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json({ code: "AUTH_SERVICE_UNAVAILABLE" }, { status: 502 });
  }
}
