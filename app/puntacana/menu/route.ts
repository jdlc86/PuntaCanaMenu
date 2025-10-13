// app/puntacana/menu/route.ts
export const runtime = "edge"

export async function GET() {
  return new Response(JSON.stringify({ ok: true, service: "puntacana-menu-edge" }), {
    headers: { "content-type": "application/json; charset=utf-8" },
  })
}
