export async function GET(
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

  try {
    const upstream = await fetch(
      `${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/attendees/${encodeURIComponent(userId)}`,
      { method: "GET", headers: { Accept: "application/json", Authorization: authorization }, cache: "no-store" },
    );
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

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ code: "INVALID_REQUEST_BODY" }, { status: 400 });
  }

  const allowedFields = new Set(["reason", "fullName", "phone", "headline", "preferredLanguage", "answers"]);
  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    return Response.json({ code: "INVALID_PROFILE_FIELDS" }, { status: 400 });
  }
  if (typeof body.reason !== "string" || body.reason.trim().length < 3 || body.reason.length > 300) {
    return Response.json({ code: "VALIDATION_FAILED", field: "reason" }, { status: 400 });
  }
  if ("fullName" in body && (typeof body.fullName !== "string" || body.fullName.length < 1 || body.fullName.length > 160)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "fullName" }, { status: 400 });
  }
  if ("phone" in body && !(body.phone === null || typeof body.phone === "string" && body.phone.length <= 40)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "phone" }, { status: 400 });
  }
  if ("headline" in body && !(body.headline === null || typeof body.headline === "string" && body.headline.length <= 160)) {
    return Response.json({ code: "VALIDATION_FAILED", field: "headline" }, { status: 400 });
  }
  if ("preferredLanguage" in body && body.preferredLanguage !== "en" && body.preferredLanguage !== "ar") {
    return Response.json({ code: "VALIDATION_FAILED", field: "preferredLanguage" }, { status: 400 });
  }
  if ("answers" in body && (!body.answers || typeof body.answers !== "object" || Array.isArray(body.answers))) {
    return Response.json({ code: "VALIDATION_FAILED", field: "answers" }, { status: 400 });
  }

  try {
    const upstream = await fetch(
      `${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/attendees/${encodeURIComponent(userId)}`,
      {
        method: "PATCH",
        headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
        body: JSON.stringify(body),
        cache: "no-store",
      },
    );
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
