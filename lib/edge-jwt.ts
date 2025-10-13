// lib/edge-jwt.ts — HS256 (Web Crypto) + helpers
const enc = new TextEncoder()

/* ===== Base64URL ===== */
function toBase64Url(bytes: ArrayBuffer | Uint8Array) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let bin = ""
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i])
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}
function fromBase64UrlToUint8Array(b64url: string) {
  const base64 = b64url
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(b64url.length / 4) * 4, "=")
  const bin = atob(base64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/* ===== order_type: R (default), O, C ===== */
export function normalizeOrderTypeCode(q: string | null | undefined) {
  const v = (q || "R").toUpperCase()
  if (v === "R" || v === "O" || v === "C") return v
  if (v === "DINE-IN") return "R"
  if (v === "TAKEAWAY" || v === "DELIVERY") return "O"
  if (v === "STAFF" || v === "WAITER") return "C"
  return "R"
}

/* ===== HS256 ===== */
async function importHmacKey(secret: string) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ])
}
async function signHS256(secret: string, data: string) {
  const key = await importHmacKey(secret)
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data))
  return toBase64Url(sig)
}
async function verifyHS256(secret: string, signatureB64u: string, data: string) {
  const key = await importHmacKey(secret)
  const sig = fromBase64UrlToUint8Array(signatureB64u)
  return crypto.subtle.verify("HMAC", key, sig, enc.encode(data))
}
function b64u(obj: unknown) {
  return toBase64Url(enc.encode(JSON.stringify(obj)))
}

export async function createJWT(payload: Record<string, unknown>, secret: string) {
  const h = b64u({ alg: "HS256", typ: "JWT" })
  const p = b64u(payload)
  const signingInput = `${h}.${p}`
  const sig = await signHS256(secret, signingInput)
  return `${signingInput}.${sig}`
}

export async function parseAndVerifyJWT(token: string, secret: string, clockToleranceSec = 30) {
  const parts = token.split(".")
  if (parts.length !== 3) throw new Error("Invalid token format")
  const [h, p, s] = parts
  const ok = await verifyHS256(secret, s, `${h}.${p}`)
  if (!ok) throw new Error("Invalid token signature")

  const bytes = fromBase64UrlToUint8Array(p)
  const payload = JSON.parse(new TextDecoder().decode(bytes))

  const now = Math.floor(Date.now() / 1000)
  if (typeof payload.exp === "number" && now - clockToleranceSec >= payload.exp) {
    const e: any = new Error("Token expired")
    e.code = "ERR_JWT_EXPIRED"
    throw e
  }
  if (typeof payload.iat === "number" && payload.iat - clockToleranceSec > now) {
    throw new Error("Token used before issued (iat in future)")
  }
  if (!payload.table_id || typeof payload.iat !== "number" || typeof payload.exp !== "number") {
    throw new Error("Invalid payload shape")
  }
  payload.order_type = normalizeOrderTypeCode(String(payload.order_type || "R"))
  return payload
}

export async function signTableToken(
  env: Record<string, string | undefined>,
  tableId: string,
  orderType: string,
  ttlSec?: number,
) {
  const now = Math.floor(Date.now() / 1000)
  const ttlDefault = Number(env.TOKEN_TTL_SECONDS || 86400)
  const ttl = Number.isFinite(ttlSec as number) && (ttlSec as number) > 0 ? (ttlSec as number) : ttlDefault
  const payload = { table_id: String(tableId), order_type: orderType, iat: now, exp: now + ttl }
  const token = await createJWT(payload, env.JWT_SECRET as string)
  return { token, payload }
}

export async function signQRToken(
  env: Record<string, string | undefined>,
  tableId: string,
  orderType: string,
  qrId: string,
  ttlSec?: number,
) {
  const now = Math.floor(Date.now() / 1000)
  const ttlDefault = Number(env.TOKEN_TTL_SECONDS || 86400)
  const ttl = Number.isFinite(ttlSec as number) && (ttlSec as number) > 0 ? (ttlSec as number) : ttlDefault
  const payload = {
    table_id: String(tableId),
    order_type: orderType,
    qr_id: String(qrId),
    iat: now,
    exp: now + ttl,
  }
  const token = await createJWT(payload, env.JWT_SECRET as string)
  return { token, payload }
}
