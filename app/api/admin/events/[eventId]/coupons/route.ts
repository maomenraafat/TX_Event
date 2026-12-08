const queryFields = ["status", "page", "pageSize"] as const;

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
  const status = incoming.get("status")?.trim();
  if (status && !["active", "disabled"].includes(status)) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }
  const page = Number(incoming.get("page") ?? 1);
  const pageSize = Number(incoming.get("pageSize") ?? 25);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstreamUrl = new URL(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/coupons`);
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

export async function POST(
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

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ code: "INVALID_REQUEST_BODY" }, { status: 400 });
  }

  const allowedFields = new Set(["code", "description", "percentOff", "amountOffMinor", "maxRedemptions", "startsAt", "endsAt", "status"]);
  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    return Response.json({ code: "INVALID_COUPON_FIELDS" }, { status: 400 });
  }
  if (typeof body.code !== "string" || !/^[A-Za-z0-9_-]{2,40}$/.test(body.code)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "code" }, { status: 400 });
  }
  if ("description" in body && !(body.description === null || typeof body.description === "string" && body.description.length <= 200)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "description" }, { status: 400 });
  }

  const hasPercent = body.percentOff !== undefined && body.percentOff !== null;
  const hasAmount = body.amountOffMinor !== undefined && body.amountOffMinor !== null;
  if (hasPercent === hasAmount) return Response.json({ code: "VALIDATION_FAILED", field: "discount" }, { status: 400 });
  if (hasPercent && (!Number.isInteger(body.percentOff) || Number(body.percentOff) < 1 || Number(body.percentOff) > 100)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "percentOff" }, { status: 400 });
  }
  if (hasAmount && (!Number.isInteger(body.amountOffMinor) || Number(body.amountOffMinor) < 1 || Number(body.amountOffMinor) > 100000000)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "amountOffMinor" }, { status: 400 });
  }
  if ("maxRedemptions" in body && !(body.maxRedemptions === null || Number.isInteger(body.maxRedemptions) && Number(body.maxRedemptions) >= 1)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "maxRedemptions" }, { status: 400 });
  }
  for (const field of ["startsAt", "endsAt"] as const) {
    const value = body[field];
    if (field in body && !(value === null || typeof value === "string" && !Number.isNaN(Date.parse(value)))) {
      return Response.json({ code: "VALIDATION_FAILED", field }, { status: 400 });
    }
  }
  if ("status" in body && body.status !== "active" && body.status !== "disabled") {
    return Response.json({ code: "VALIDATION_FAILED", field: "status" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/coupons`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
      body: JSON.stringify({ ...body, code: body.code.toUpperCase() }),
      cache: "no-store",
    });
    const responseText = await upstream.text();
    return new Response(upstream.status === 204 ? null : responseText, {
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
