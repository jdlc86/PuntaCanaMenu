import { NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { extractToken, validateTableToken } from "@/lib/jwt"
import { createServiceClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    console.log("[v0] Create Payment Intent: Request received")
    const body = await request.json()
    const { amount, orderId, orderType, customerEmail } = body

    console.log("[v0] Create Payment Intent: Received body:", JSON.stringify(body))
    console.log("[v0] Create Payment Intent: orderId type:", typeof orderId)
    console.log("[v0] Create Payment Intent: orderId value:", JSON.stringify(orderId))
    console.log("[v0] Create Payment Intent: amount:", amount)
    console.log("[v0] Create Payment Intent: orderType:", orderType)
    console.log("[v0] Create Payment Intent: customerEmail:", customerEmail)

    console.log("[v0] Create Payment Intent: Body:", { amount, orderId, orderType, customerEmail })

    const requirePaymentR = process.env.NEXT_PUBLIC_REQUIRE_PAYMENT_R === "true"
    const requiresPayment = orderType === "O" || (orderType === "R" && requirePaymentR)

    if (!requiresPayment) {
      return NextResponse.json(
        {
          error: "Payment is not required for this order type",
        },
        { status: 400 },
      )
    }

    const requireJWT =
      process.env.NEXT_PUBLIC_REQUIRE_JWT?.toLowerCase() === "true" || process.env.NEXT_PUBLIC_REQUIRE_JWT === "1"

    let tableId = "dev-table"

    if (requireJWT) {
      const token = extractToken(request)
      if (!token) {
        return NextResponse.json(
          {
            error: "Authentication required",
          },
          { status: 401 },
        )
      }

      const validation = await validateTableToken(token)
      if (!validation.valid) {
        return NextResponse.json(
          {
            error: "Invalid or expired session",
          },
          { status: 401 },
        )
      }

      tableId = validation.payload?.table_id || "unknown"
    } else {
      console.log("[v0] Create Payment Intent: JWT validation skipped (development mode)")
    }

    if (!amount || amount < 50) {
      return NextResponse.json(
        {
          error: "Invalid amount",
        },
        { status: 400 },
      )
    }

    const metadata = {
      orderId: orderId || "pending",
      orderType: orderType,
      tableId: tableId,
      customerEmail: customerEmail || undefined,
    }
    console.log("[v0] Create Payment Intent: Metadata to be used:", JSON.stringify(metadata))

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // Amount in cents
      currency: "eur",
      automatic_payment_methods: {
        enabled: true,
      },
      receipt_email: customerEmail || undefined,
      metadata: metadata,
    })

    console.log("[v0] Create Payment Intent: Created successfully:", paymentIntent.id)
    console.log("[v0] Create Payment Intent: Payment Intent metadata:", JSON.stringify(paymentIntent.metadata))
    console.log(
      "[v0] Create Payment Intent: Receipt will be sent to:",
      paymentIntent.receipt_email || "no email provided",
    )

    const supabase = createServiceClient()
    const { error: dbError } = await supabase.from("payments").insert({
      stripe_payment_intent_id: paymentIntent.id,
      amount: Math.round(amount),
      currency: "eur",
      status: "pending",
      payment_method: "card",
      order_id: null, // Will be updated when order is created
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })

    if (dbError) {
      console.error("[v0] Create Payment Intent: Error creating payment record:", dbError)
    } else {
      console.log("[v0] Create Payment Intent: Payment record created in database")
    }

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (error) {
    console.error("[v0] Create Payment Intent: Error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to create payment intent",
      },
      { status: 500 },
    )
  }
}
