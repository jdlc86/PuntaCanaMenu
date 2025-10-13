import { NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { paymentIntentId, status, errorMessage } = body

    if (!paymentIntentId || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = createServiceClient()

    const { error } = await supabase
      .from("payments")
      .update({
        status,
        error_message: errorMessage || null,
        updated_at: new Date().toISOString(),
      })
      .eq("stripe_payment_intent_id", paymentIntentId)

    if (error) {
      console.error("[v0] Update payment status: Database error:", error)
      return NextResponse.json({ error: "Failed to update payment status" }, { status: 500 })
    }

    console.log("[v0] Update payment status: Success", { paymentIntentId, status })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Update payment status: Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
