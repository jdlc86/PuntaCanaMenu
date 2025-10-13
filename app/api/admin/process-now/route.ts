import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

/**
 * Endpoint manual para procesar webhooks encolados
 * Llama al worker directamente sin esperar al cron
 *
 * Uso: GET /api/admin/process-now
 */
export async function GET() {
  try {
    console.log("[v0] Process Now: Manual trigger requested")

    // Llamar al worker directamente
    const workerUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}/api/workers/process-webhooks`
      : "http://localhost:3000/api/workers/process-webhooks"

    console.log("[v0] Process Now: Calling worker at:", workerUrl)

    const response = await fetch(workerUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    console.log("[v0] Process Now: Worker response:", data)

    return NextResponse.json({
      success: true,
      message: "Worker triggered successfully",
      workerResponse: data,
    })
  } catch (error) {
    console.error("[v0] Process Now: Error triggering worker:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
