const backendUrl = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:8001").replace(/\/$/, "");

async function forward(request: Request, path: string[] | undefined, method: "GET" | "POST") {
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  const contentType = request.headers.get("content-type");
  if (cookie) headers.set("cookie", cookie);
  if (contentType) headers.set("content-type", contentType);

  const suffix = path?.map(encodeURIComponent).join("/") ?? "";
  const query = new URL(request.url).search;
  try {
    const upstream = await fetch(`${backendUrl}/api/v1/reserves${suffix ? `/${suffix}` : ""}${query}`, {
      method,
      headers,
      body: method === "POST" ? await request.arrayBuffer() : undefined,
      cache: "no-store",
    });
    const responseHeaders = new Headers({
      "cache-control": "no-store",
      "content-type": upstream.headers.get("content-type") ?? "application/json",
    });
    const disposition = upstream.headers.get("content-disposition");
    if (disposition) responseHeaders.set("content-disposition", disposition);
    return new Response(await upstream.arrayBuffer(), { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json(
      { detail: "Le serveur des réserves est indisponible. Vérifiez que le backend fonctionne." },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}

type Context = { params: Promise<{ path?: string[] }> };

export async function GET(request: Request, { params }: Context) {
  return forward(request, (await params).path, "GET");
}

export async function POST(request: Request, { params }: Context) {
  return forward(request, (await params).path, "POST");
}
