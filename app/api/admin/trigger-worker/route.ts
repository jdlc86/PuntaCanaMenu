import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

/**
 * Admin endpoint to manually trigger the webhook worker
 * POST /api/admin/trigger-worker
 */
export async function POST(request: Request) {
  try {
    console.log("[v0] Trigger Worker: Manual trigger requested")

    // Get the base URL
    const url = new URL(request.url)
    const baseUrl = `${url.protocol}//${url.host}`

    // Call the worker endpoint
    const response = await fetch(`${baseUrl}/api/workers/process-webhooks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    console.log("[v0] Trigger Worker: Worker response:", data)

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      workerResponse: data,
    })
  } catch (error) {
    console.error("[v0] Trigger Worker: Error triggering worker:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to trigger worker",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
