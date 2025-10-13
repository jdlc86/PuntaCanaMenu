import { NextResponse } from "next/server"
import { extractToken, validateTableToken } from "@/lib/jwt"
import { createServiceClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    console.log("[v0] Update Payment Intent: Request received")
    const body = await request.json()
    const { orderId, paymentIntentId } = body

    console.log("[v0] Update Payment Intent:", { orderId, paymentIntentId })

    if (!orderId || !paymentIntentId) {
      return NextResponse.json(
        {
          ok: false,
          message: "orderId and paymentIntentId are required",
        },
        { status: 400 },
      )
    }

    const requireJWT = process.env.NEXT_PUBLIC_REQUIRE_JWT === "true"
    console.log("[v0] Update Payment Intent: NEXT_PUBLIC_REQUIRE_JWT:", requireJWT)

    const token = extractToken(request)
    console.log("[v0] Update Payment Intent: Token present:", !!token)

    if (requireJWT) {
      // Production mode - JWT is required
      if (!token) {
        console.error("[v0] Update Payment Intent: No token provided in production mode")
        return NextResponse.json(
          {
            ok: false,
            message: "Authentication required",
          },
          { status: 401 },
        )
      }

      const validation = await validateTableToken(token)
      if (!validation.valid) {
        console.error("[v0] Update Payment Intent: Invalid token:", validation.error)
        return NextResponse.json(
          {
            ok: false,
            message: "Invalid or expired table token",
          },
          { status: 401 },
        )
      }
      console.log("[v0] Update Payment Intent: Token validated successfully")
    } else {
      // Development mode - JWT is optional
      console.log("[v0] Update Payment Intent: Running in development mode (JWT not required)")
    }

    const supabase = createServiceClient()

    // Update order with payment_intent_id
    const { error: orderError } = await supabase
      .from("orders")
      .update({
        payment_intent_id: paymentIntentId,
        updated_at: new Date().toISOString(),
      })
      .eq("order_number", orderId)

    if (orderError) {
      console.error("[v0] Update Payment Intent: Error updating order:", orderError)
      return NextResponse.json(
        {
          ok: false,
          message: "Failed to update order",
          error: orderError.message,
        },
        { status: 500 },
      )
    }

    // Get the database order ID
    const { data: orderData } = await supabase.from("orders").select("id").eq("order_number", orderId).single()

    if (orderData) {
      // Update payment record with order_id
      const { error: paymentError } = await supabase
        .from("payments")
        .update({
          order_id: orderData.id,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_payment_intent_id", paymentIntentId)

      if (paymentError) {
        console.error("[v0] Update Payment Intent: Error updating payment:", paymentError)
      } else {
        console.log("[v0] Update Payment Intent: Payment record updated with order_id:", orderData.id)
      }
    }

    console.log("[v0] Update Payment Intent: Successfully updated order and payment")

    return NextResponse.json({
      ok: true,
    })
  } catch (error) {
    console.error("[v0] Update Payment Intent: Error:", error)
    return NextResponse.json(
      {
        ok: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
