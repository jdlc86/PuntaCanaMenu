// lib/cors.ts — CORS helpers (como en el Worker)
function parseAllowedOrigins(ALLOWED_ORIGINS?: string) {
  const csv = (ALLOWED_ORIGINS || "").trim()
  return csv ? csv.split(",").map(s => s.trim()).filter(Boolean) : []
}
function isOriginAllowed(origin: string, allowed: string[]) {
  if (!origin) return true // navegación directa (QR) sin Origin
  if (allowed.length === 0) return true
  return allowed.includes(origin)
}

export function buildCorsHeaders(req: Request, env: Record<string, string | undefined>) {
  const origin = req.headers.get("origin") || ""
  const allowedList = parseAllowedOrigins(env.ALLOWED_ORIGINS)
  const allow = isOriginAllowed(origin, allowedList) ? origin : ""
  return {
    "access-control-allow-origin": allow || "null",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "authorization,content-type",
    "access-control-allow-credentials": "true",
    "vary": "Origin",
    "content-type": "application/json; charset=utf-8",
  }
}
export function okOptions(headers: Record<string, string>) {
  return new Response(null, { status: 204, headers })
}
export function badRequest(message: string, headers: Record<string, string>) {
  return new Response(JSON.stringify({ error: message }), { status: 400, headers })
}
export function unauthorized(message: string, headers: Record<string, string>) {
  return new Response(JSON.stringify({ error: message }), { status: 401, headers })
}
