const statuses = ["draft", "on_sale", "paused", "sold_out", "archived"];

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
  const q = incoming.get("q")?.trim();
  if ((status && !statuses.includes(status)) || (q && q.length > 100)) {
    return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });
  }

  try {
    const upstreamUrl = new URL(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/passes`);
    if (status) upstreamUrl.searchParams.set("status", status);
    if (q) upstreamUrl.searchParams.set("q", q);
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

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validLocalized(value: unknown, max: number, optional = true): boolean {
  if (!isObject(value)) return false;
  return ["en", "ar"].every((language) => {
    const text = value[language];
    return text === undefined ? optional : text === null || (typeof text === "string" && text.length <= max);
  });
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

  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ code: "INVALID_JSON" }, { status: 400 }); }
  if (!isObject(body)) return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });

  const { key, name, description, priceMinor, currency, quota, status, applicationRequired, allocated, days, benefits, upgradeMessage, meetingEligible, allowReentry, popular, maxPerOrder, gate, saleStartsAt, saleEndsAt, sortOrder } = body;
  const validDate = (value: unknown) => value === null || value === undefined || (typeof value === "string" && Number.isFinite(Date.parse(value)) && /^\d{4}-\d{2}-\d{2}T/.test(value));
  const invalid = typeof key !== "string" || !/^[a-z][a-z0-9_]{0,39}$/.test(key)
    || !validLocalized(name, 120)
    || (description !== undefined && !validLocalized(description, 1000))
    || (priceMinor !== undefined && (!Number.isInteger(priceMinor) || (priceMinor as number) < 0 || (priceMinor as number) > 100000000))
    || (currency !== undefined && (typeof currency !== "string" || currency.length !== 3))
    || (quota !== undefined && quota !== null && (!Number.isInteger(quota) || (quota as number) < 0))
    || (status !== undefined && (typeof status !== "string" || !statuses.includes(status)))
    || [applicationRequired, allocated, meetingEligible, allowReentry, popular].some((value) => value !== undefined && typeof value !== "boolean")
    || (days !== undefined && (!Array.isArray(days) || days.length < 1 || days.length > 30 || days.some((day) => !Number.isInteger(day))))
    || (benefits !== undefined && (!Array.isArray(benefits) || benefits.length > 20 || benefits.some((benefit) => !validLocalized(benefit, 200))))
    || (upgradeMessage !== undefined && !validLocalized(upgradeMessage, 300))
    || (maxPerOrder !== undefined && (!Number.isInteger(maxPerOrder) || (maxPerOrder as number) < 1 || (maxPerOrder as number) > 100))
    || (gate !== undefined && gate !== null && (typeof gate !== "string" || gate.length < 1 || gate.length > 20))
    || !validDate(saleStartsAt) || !validDate(saleEndsAt)
    || (sortOrder !== undefined && (!Number.isInteger(sortOrder) || (sortOrder as number) < 0 || (sortOrder as number) > 10000));
  if (invalid) return Response.json({ code: "VALIDATION_FAILED" }, { status: 400 });

  try {
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/passes`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: authorization },
      body: JSON.stringify(body),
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
