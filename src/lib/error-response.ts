import { renderErrorPage } from "./error-page";

export function createErrorResponse(request: Request): Response {
  const isApi = new URL(request.url).pathname.startsWith("/api/");
  const isPage = !isApi && request.headers.get("accept")?.includes("text/html");
  const body = isPage
    ? renderErrorPage()
    : JSON.stringify({ error: "Não foi possível processar a solicitação." });

  return new Response(request.method === "HEAD" ? null : body, {
    status: 500,
    headers: {
      "content-type": isPage ? "text/html; charset=utf-8" : "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
