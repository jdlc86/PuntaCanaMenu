// app/puntacana/menu/validate/route.ts
import { buildCorsHeaders, badRequest, unauthorized } from "@/lib/cors"
import { parseAndVerifyJWT } from "@/lib/edge-jwt"

export const runtime = "edge"

function extractBearer(req: Request) {
  const a = req.headers.get("authorization") || req.headers.get("Authorization")
  return a && a.startsWith("Bearer ") ? a.slice(7) : null
}

export async function OPTIONS(req: Request) {
  const headers = buildCorsHeaders(req, { ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS })
  return new Response(null, { status: 204, headers })
}

export async function GET(req: Request) {
  const env = {
    JWT_SECRET: process.env.JWT_SECRET,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  }
  if (!env.JWT_SECRET) return new Response(JSON.stringify({ error: "JWT_SECRET not configured" }), { status: 500 })

  const headers = buildCorsHeaders(req, env)
  const url = new URL(req.url)
  const tok = url.searchParams.get("token") || extractBearer(req)
  if (!tok) return badRequest("Missing token", headers)

  try {
    const payload = await parseAndVerifyJWT(tok, env.JWT_SECRET!, 30)
    return new Response(JSON.stringify({ valid: true, payload }), { headers })
  } catch (e: any) {
    const msg = e?.code === "ERR_JWT_EXPIRED" ? "Token expired" : (e?.message || "Invalid token")
    return unauthorized(msg, headers)
  }
}
