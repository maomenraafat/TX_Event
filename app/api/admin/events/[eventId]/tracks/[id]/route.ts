export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string; id: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId, id } = await params;
  if (!eventId || !id) return Response.json({ code: "TRACK_ID_REQUIRED" }, { status: 400 });

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/tracks/${encodeURIComponent(id)}`, {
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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ eventId: string; id: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId, id } = await params;
  if (!eventId || !id) return Response.json({ code: "TRACK_ID_REQUIRED" }, { status: 400 });

  let body: string;
  try {
    body = await request.text();
    JSON.parse(body);
  } catch {
    return Response.json({ code: "INVALID_REQUEST_BODY" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/tracks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
      body,
      cache: "no-store",
    });
    if (upstream.status === 204) return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ eventId: string; id: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId, id } = await params;
  if (!eventId || !id) return Response.json({ code: "TRACK_ID_REQUIRED" }, { status: 400 });

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/tracks/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: authorization },
      cache: "no-store",
    });
    if (upstream.status === 204) return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    return new Response(await upstream.text(), {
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
