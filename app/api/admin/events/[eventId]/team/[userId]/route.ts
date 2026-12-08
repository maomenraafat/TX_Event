export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ eventId: string; userId: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");

  if (!baseUrl) {
    return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { eventId, userId } = await params;
  if (!eventId || !userId) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/team/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: authorization },
      cache: "no-store",
    });

    if (upstream.status === 204) return new Response(null, { status: 204 });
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
  { params }: { params: Promise<{ eventId: string; userId: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");

  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });

  const { eventId, userId } = await params;
  if (!eventId || !userId) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  let body: string;
  try {
    body = await request.text();
    const parsed: unknown = JSON.parse(body);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid JSON object");
  } catch {
    return Response.json({ code: "INVALID_REQUEST_BODY" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/team/${encodeURIComponent(userId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: authorization },
      body,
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
