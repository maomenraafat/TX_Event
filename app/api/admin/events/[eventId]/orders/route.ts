const queryFields = ["page", "pageSize", "status", "passTypeId", "from", "to", "q"] as const;
const statuses = ["pending", "paid", "failed", "cancelled", "refunded", "partially_refunded"];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId } = await params;
  if (!eventId) return Response.json({ code: "EVENT_ID_REQUIRED" }, { status: 400 });

  const incoming = new URL(request.url).searchParams;
  const page = Number(incoming.get("page") ?? 1);
  const pageSize = Number(incoming.get("pageSize") ?? 25);
  const status = incoming.get("status")?.trim();
  const passTypeId = incoming.get("passTypeId")?.trim();
  const from = incoming.get("from")?.trim();
  const to = incoming.get("to")?.trim();
  const q = incoming.get("q")?.trim();
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 200
    || (status && !statuses.includes(status))
    || (passTypeId && !uuidPattern.test(passTypeId))
    || (from && (!Number.isFinite(Date.parse(from)) || !/^\d{4}-\d{2}-\d{2}T/.test(from)))
    || (to && (!Number.isFinite(Date.parse(to)) || !/^\d{4}-\d{2}-\d{2}T/.test(to)))
    || (q && q.length > 100)) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstreamUrl = new URL(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/orders`);
    for (const field of queryFields) {
      const value = incoming.get(field)?.trim();
      if (value) upstreamUrl.searchParams.set(field, value);
    }
    const upstream = await fetch(upstreamUrl, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: authorization },
      cache: "no-store",
    });
    return new Response(await upstream.text(), {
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
