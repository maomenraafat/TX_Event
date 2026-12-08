const queryFields = ["page", "pageSize", "q", "passTypeId", "ticketStatus", "consent"] as const;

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
  if ((incoming.get("q")?.length ?? 0) > 100) return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  const page = Number(incoming.get("page") ?? 1);
  const pageSize = Number(incoming.get("pageSize") ?? 25);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 200) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstreamUrl = new URL(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/attendees`);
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
