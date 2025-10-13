import { NextResponse } from "next/server"
import { getQueueStats } from "@/lib/redis-queue"

export const dynamic = "force-dynamic"
export const revalidate = 0

/**
 * Admin endpoint to check queue statistics
 * GET /api/admin/queue-stats
 */
export async function GET() {
  try {
    const stats = await getQueueStats()

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      queue: stats,
    })
  } catch (error) {
    console.error("[v0] Queue Stats: Error fetching stats:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch queue stats",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
