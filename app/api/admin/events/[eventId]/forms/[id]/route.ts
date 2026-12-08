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
  if (!eventId || !id) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  try {
    const upstream = await fetch(
      `${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(id)}`,
      { method: "GET", headers: { Accept: "application/json", Authorization: authorization }, cache: "no-store" },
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
  if (!eventId || !id) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ code: "INVALID_JSON" }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }
  const payload = body as Record<string, unknown>;
  const passTypeIds = payload.passTypeIds;
  const fields = payload.fields;
  const consents = payload.consents;
  if ((payload.name !== undefined && (typeof payload.name !== "string" || payload.name.trim().length < 1 || payload.name.length > 160))
    || (passTypeIds !== undefined && (!Array.isArray(passTypeIds) || passTypeIds.length > 50))
    || (fields !== undefined && (!Array.isArray(fields) || fields.length > 100))
    || (consents !== undefined && (!Array.isArray(consents) || consents.length > 10))) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstream = await fetch(
      `${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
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
  if (!eventId || !id) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  try {
    const upstream = await fetch(
      `${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(id)}`,
      { method: "DELETE", headers: { Accept: "application/json", Authorization: authorization }, cache: "no-store" },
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
