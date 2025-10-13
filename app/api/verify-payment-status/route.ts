import { NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { paymentIntentId } = body

    if (!paymentIntentId) {
      return NextResponse.json(
        {
          error: "Payment Intent ID is required",
        },
        { status: 400 },
      )
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    return NextResponse.json({
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    })
  } catch (error) {
    console.error("[v0] Verify Payment Status: Error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to verify payment status",
      },
      { status: 500 },
    )
  }
}
