export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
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

  const { eventId } = await params;
  if (!eventId) return Response.json({ code: "EVENT_ID_REQUIRED" }, { status: 400 });

  const query = new URL(request.url).searchParams;
  const upstreamUrl = new URL(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/team`);
  const q = query.get("q")?.trim();
  const role = query.get("role")?.trim();
  if (q) upstreamUrl.searchParams.set("q", q);
  if (role) upstreamUrl.searchParams.set("role", role);

  try {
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

export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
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

  const { eventId } = await params;
  if (!eventId) return Response.json({ code: "EVENT_ID_REQUIRED" }, { status: 400 });

  let body: string;
  try {
    body = await request.text();
    JSON.parse(body);
  } catch {
    return Response.json({ code: "INVALID_REQUEST_BODY" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/team`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: authorization,
      },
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
