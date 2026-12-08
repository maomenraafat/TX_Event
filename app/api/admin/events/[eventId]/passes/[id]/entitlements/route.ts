const subjectTypes = ["zone", "session", "session_group", "session_type", "track", "benefit", "meeting"];
const accessTypes = ["included", "booking_required", "waitlisted", "upgrade", "prohibited"];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validRule(value: unknown): boolean {
  if (!isObject(value)) return false;
  const { subjectType, subjectId, subjectKey, access, quota, note } = value;
  if (typeof subjectType !== "string" || !subjectTypes.includes(subjectType)) return false;
  if (typeof access !== "string" || !accessTypes.includes(access)) return false;
  if (subjectId !== undefined && subjectId !== null && (typeof subjectId !== "string" || !uuidPattern.test(subjectId))) return false;
  if (subjectKey !== undefined && subjectKey !== null && (typeof subjectKey !== "string" || subjectKey.length < 1 || subjectKey.length > 60)) return false;
  if ((subjectId == null) === (subjectKey == null)) return false;
  if (quota !== undefined && quota !== null && (!Number.isInteger(quota) || (quota as number) < 0)) return false;
  if (note !== undefined && (!isObject(note) || !["en", "ar"].every((language) => note[language] === undefined || note[language] === null || (typeof note[language] === "string" && (note[language] as string).length <= 300)))) return false;
  return true;
}

export async function PUT(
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
  if (!isObject(body) || !Array.isArray(body.rules) || body.rules.length > 500 || !body.rules.every(validRule)
    || (body.note !== undefined && (typeof body.note !== "string" || body.note.length > 300))
    || Object.keys(body).some((key) => key !== "rules" && key !== "note")) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(id)}/entitlements`, {
      method: "PUT",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
      body: JSON.stringify(body),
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
