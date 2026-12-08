export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string; orderId: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId, orderId } = await params;
  if (!eventId || !orderId) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ code: "INVALID_JSON" }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }
  const payload = body as Record<string, unknown>;
  const amountMinor = payload.amountMinor;
  const reason = payload.reason;
  const ticketIds = payload.ticketIds;
  if ((amountMinor !== undefined && (!Number.isInteger(amountMinor) || (amountMinor as number) < 1))
    || typeof reason !== "string" || reason.trim().length < 3 || reason.length > 500
    || (ticketIds !== undefined && (!Array.isArray(ticketIds) || ticketIds.length > 100 || ticketIds.some((id) => typeof id !== "string" || !id.trim())))) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstream = await fetch(
      `${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/orders/${encodeURIComponent(orderId)}/refunds`,
      {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
        body: JSON.stringify(payload),
        cache: "no-store",
      },
    );
    return new Response(upstream.status === 204 ? null : await upstream.text(), {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json({ code: "AUTH_SERVICE_UNAVAILABLE" }, { status: 502 });
  }
}
