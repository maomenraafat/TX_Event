export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const baseUrl = (process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL)
    ?.trim()
    .replace(/\/$/, "");
  if (!baseUrl) return Response.json({ code: "API_NOT_CONFIGURED" }, { status: 503 });

  const { token } = await params;
  if (!token) return Response.json({ code: "INVITE_INVALID" }, { status: 404 });

  try {
    const upstream = await fetch(`${baseUrl}/v1/auth/invite/${encodeURIComponent(token)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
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
