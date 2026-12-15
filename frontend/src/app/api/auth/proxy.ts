type AuthEndpoint = "login" | "me" | "logout" | "forgot-password" | "verify-code" | "reset-password";
type HttpMethod = "GET" | "POST";

const backendUrl = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:8001").replace(/\/$/, "");

export async function forwardAuthRequest(
  request: Request,
  endpoint: AuthEndpoint,
  method: HttpMethod,
): Promise<Response> {
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);

  let body: ArrayBuffer | undefined;
  if (method === "POST") {
    headers.set("content-type", "application/json");
    body = await request.arrayBuffer();
  }

  try {
    const upstream = await fetch(`${backendUrl}/api/v1/auth/${endpoint}`, {
      method,
      headers,
      body,
      cache: "no-store",
    });
    const responseHeaders = new Headers({
      "cache-control": "no-store",
      "content-type": upstream.headers.get("content-type") ?? "application/json",
    });
    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) responseHeaders.set("set-cookie", setCookie);

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { detail: "Le serveur de connexion est indisponible. Vérifiez que le backend FastAPI fonctionne." },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}
