// app/puntacana/menu/token/route.ts
import { buildCorsHeaders, okOptions, badRequest } from "@/lib/cors"
import { normalizeOrderTypeCode } from "@/lib/edge-jwt"

export const runtime = "edge"

export async function OPTIONS(req: Request) {
  const headers = buildCorsHeaders(req, { ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS })
  return okOptions(headers)
}

export async function GET(req: Request) {
  const env = {
    JWT_SECRET: process.env.JWT_SECRET,
    APP_URL: process.env.APP_URL,
    TOKEN_TTL_SECONDS: process.env.TOKEN_TTL_SECONDS,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  }
  if (!env.JWT_SECRET) return new Response(JSON.stringify({ error: "JWT_SECRET not configured" }), { status: 500 })
  if (!env.APP_URL) return new Response(JSON.stringify({ error: "APP_URL not configured" }), { status: 500 })

  const headers = buildCorsHeaders(req, env)
  const url = new URL(req.url)
  const table = url.searchParams.get("table")
  if (!table) return badRequest("Missing table", headers)

  const qrId = url.searchParams.get("qrID")
  if (!qrId) return badRequest("Missing qrID", headers)

  const orderType = normalizeOrderTypeCode(url.searchParams.get("order_type"))
  const ttl = url.searchParams.get("ttl")
  const ttlNum = ttl ? Number(ttl) : undefined

  const { signQRToken } = await import("@/lib/edge-jwt")
  const { token, payload } = await signQRToken(env, table, orderType, qrId, ttlNum)
  const dest = new URL(env.APP_URL!)
  dest.searchParams.set("token", token)

  return new Response(JSON.stringify({ token, payload, url: dest.toString() }), { headers })
}

export async function POST(req: Request) {
  const env = {
    JWT_SECRET: process.env.JWT_SECRET,
    APP_URL: process.env.APP_URL,
    TOKEN_TTL_SECONDS: process.env.TOKEN_TTL_SECONDS,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  }
  if (!env.JWT_SECRET) return new Response(JSON.stringify({ error: "JWT_SECRET not configured" }), { status: 500 })
  if (!env.APP_URL) return new Response(JSON.stringify({ error: "APP_URL not configured" }), { status: 500 })

  const headers = buildCorsHeaders(req, env)
  const body = await req.json().catch(() => ({}) as any)
  const table = body.table_id || body.table
  if (!table) return badRequest("Missing table_id", headers)

  const qrId = body.qr_id || body.qrID
  if (!qrId) return badRequest("Missing qr_id or qrID", headers)

  const orderType = normalizeOrderTypeCode(body.order_type || null)
  const ttlNum = typeof body.ttl === "number" ? body.ttl : undefined

  const { signQRToken } = await import("@/lib/edge-jwt")
  const { token, payload } = await signQRToken(env, table, orderType, qrId, ttlNum)
  const dest = new URL(env.APP_URL!)
  dest.searchParams.set("token", token)

  return new Response(JSON.stringify({ token, payload, url: dest.toString() }), { headers })
}
