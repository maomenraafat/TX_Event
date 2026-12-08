const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request, { params }: { params: Promise<{ eventId: string }> }) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)?.trim().replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  const { eventId } = await params;
  if (!eventId) return Response.json({ code: "PATH_PARAMETERS_REQUIRED" }, { status: 400 });

  const contentType = request.headers.get("content-type") ?? "application/json";
  const isCsv = contentType.toLowerCase().split(";")[0].trim() === "text/csv";
  const incomingUrl = new URL(request.url);
  const kind = incomingUrl.searchParams.get("kind");
  if (isCsv && kind !== "speakers" && kind !== "partners") {
    return Response.json({ code: "INVALID_IMPORT_KIND" }, { status: 400 });
  }

  try {
    const body = await request.arrayBuffer();
    if (body.byteLength > MAX_IMPORT_BYTES) return Response.json({ code: "IMPORT_TOO_LARGE" }, { status: 413 });
    const query = new URLSearchParams();
    if (isCsv && kind) query.set("kind", kind);
    const upstream = await fetch(`${baseUrl}/v1/admin/events/${encodeURIComponent(eventId)}/import/validate${query.size ? `?${query}` : ""}`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": contentType, Authorization: authorization },
      body,
      cache: "no-store",
    });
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
