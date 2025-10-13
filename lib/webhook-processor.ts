import { stripe } from "@/lib/stripe"
import type Stripe from "stripe"
import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Shared webhook processing logic
 * Used by both immediate processing (webhook endpoint) and batch processing (worker)
 */
export async function processWebhookEvent(event: Stripe.Event, supabase: SupabaseClient) {
  console.log("[v0] Processor: processWebhookEvent called for:", event.type)
  const paymentIntent = event.data.object as Stripe.PaymentIntent

  const orderId = paymentIntent.metadata?.orderId
  console.log("[v0] Processor: Metadata orderId:", orderId)

  let actualPaymentMethod = "card" // Default fallback

  try {
    // First, try to get the payment method from the PaymentIntent's payment_method field
    if (paymentIntent.payment_method && typeof paymentIntent.payment_method === "string") {
      console.log(
        "[v0] Processor: Fetching payment method details from payment_method ID:",
        paymentIntent.payment_method,
      )

      const paymentMethod = await stripe.paymentMethods.retrieve(paymentIntent.payment_method)
      actualPaymentMethod = paymentMethod.type
      console.log("[v0] Processor: Payment method type from PaymentMethod:", actualPaymentMethod)
    } else {
      // If no payment_method, try to get from latest_charge (for completed payments)
      console.log("[v0] Processor: No payment_method ID, trying latest_charge...")

      const fullPaymentIntent = await stripe.paymentIntents.retrieve(paymentIntent.id, {
        expand: ["latest_charge.payment_method_details"],
      })

      if (fullPaymentIntent.latest_charge && typeof fullPaymentIntent.latest_charge !== "string") {
        const charge = fullPaymentIntent.latest_charge as Stripe.Charge
        if (charge.payment_method_details) {
          actualPaymentMethod = charge.payment_method_details.type
          console.log("[v0] Processor: Payment method type from charge:", actualPaymentMethod)
        }
      } else {
        // Last resort: use payment_method_types array
        actualPaymentMethod = paymentIntent.payment_method_types?.[0] || "card"
        console.log("[v0] Processor: Using payment_method_types fallback:", actualPaymentMethod)
      }
    }
  } catch (error) {
    console.error("[v0] Processor: Error fetching payment method details:", error)
    // Use payment_method_types as final fallback
    actualPaymentMethod = paymentIntent.payment_method_types?.[0] || "card"
    console.log("[v0] Processor: Using fallback payment method:", actualPaymentMethod)
  }

  switch (event.type) {
    case "payment_intent.succeeded": {
      console.log("[v0] Processor: Processing payment_intent.succeeded for:", paymentIntent.id)

      const { data: currentPayment } = await supabase
        .from("payments")
        .select("status, order_id")
        .eq("stripe_payment_intent_id", paymentIntent.id)
        .single()

      console.log("[v0] Processor: Current payment:", JSON.stringify(currentPayment, null, 2))

      if (currentPayment?.status === "succeeded") {
        console.log("[v0] Processor: Payment already marked as succeeded, skipping update")
      } else {
        const paymentUpdate: any = {
          status: "succeeded",
          payment_method: actualPaymentMethod,
          updated_at: new Date().toISOString(),
        }

        if (orderId && orderId !== "pending" && !currentPayment?.order_id) {
          const { data: orderData } = await supabase.from("orders").select("id").eq("order_number", orderId).single()

          if (orderData) {
            paymentUpdate.order_id = orderData.id
            console.log("[v0] Processor: Linking payment to order_id:", orderData.id)
          }
        }

        const { error: paymentError } = await supabase
          .from("payments")
          .update(paymentUpdate)
          .eq("stripe_payment_intent_id", paymentIntent.id)

        if (paymentError) {
          console.error("[v0] Processor: ❌ Error updating payment:", paymentError)
          throw paymentError
        }
        console.log("[v0] Processor: ✅ Payment updated to succeeded")
      }

      if (!orderId || orderId === "pending") {
        console.warn("[v0] Processor: ⚠️ No valid orderId in metadata, cannot update order")
        break
      }

      console.log("[v0] Processor: Querying order with order_number:", orderId)

      const { data: orderCheck, error: orderCheckError } = await supabase
        .from("orders")
        .select("id, order_number, payment_status, status")
        .eq("order_number", orderId)
        .single()

      console.log("[v0] Processor: Order found:", orderCheck ? "YES" : "NO")
      console.log("[v0] Processor: Order data:", JSON.stringify(orderCheck, null, 2))

      if (orderCheckError) {
        console.error("[v0] Processor: Order query error:", JSON.stringify(orderCheckError, null, 2))
      }

      if (!orderCheck) {
        console.warn("[v0] Processor: ⚠️ No order found with order_number:", orderId)
        break
      }

      console.log("[v0] Processor: Updating order ID:", orderCheck.id, "to confirmed...")

      const { data: updatedOrder, error: orderError } = await supabase
        .from("orders")
        .update({
          payment_status: "succeeded",
          status: "confirmed",
          updated_at: new Date().toISOString(),
        })
        .eq("order_number", orderId)
        .select("id, order_number, payment_status, status")
        .single()

      if (orderError) {
        console.error("[v0] Processor: ❌ Error updating order:", JSON.stringify(orderError, null, 2))
        throw orderError
      }

      console.log("[v0] Processor: ✅ Order updated successfully")
      console.log("[v0] Processor: Updated order data:", JSON.stringify(updatedOrder, null, 2))
      break
    }

    case "payment_intent.processing": {
      console.log("[v0] Processor: Processing payment_intent.processing for:", paymentIntent.id)

      await supabase
        .from("payments")
        .update({
          status: "processing",
          payment_method: actualPaymentMethod,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_payment_intent_id", paymentIntent.id)

      if (orderId && orderId !== "pending") {
        await supabase
          .from("orders")
          .update({
            payment_status: "processing",
            updated_at: new Date().toISOString(),
          })
          .eq("order_number", orderId)
      }

      console.log("[v0] Processor: ✅ Payment and order updated to processing")
      break
    }

    case "payment_intent.payment_failed": {
      console.log("[v0] Processor: Processing payment_intent.payment_failed for:", paymentIntent.id)

      const errorMessage =
        paymentIntent.last_payment_error?.message || paymentIntent.last_payment_error?.code || "Payment failed"

      await supabase
        .from("payments")
        .update({
          status: "failed",
          payment_method: actualPaymentMethod,
          error_message: errorMessage,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_payment_intent_id", paymentIntent.id)

      if (orderId && orderId !== "pending") {
        await supabase
          .from("orders")
          .update({
            payment_status: "failed",
            updated_at: new Date().toISOString(),
          })
          .eq("order_number", orderId)
      }

      console.log("[v0] Processor: ✅ Payment and order updated to failed")
      break
    }

    case "payment_intent.canceled": {
      console.log("[v0] Processor: Processing payment_intent.canceled for:", paymentIntent.id)

      await supabase
        .from("payments")
        .update({
          status: "canceled",
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_payment_intent_id", paymentIntent.id)

      if (orderId && orderId !== "pending") {
        await supabase
          .from("orders")
          .update({
            payment_status: "canceled",
            status: "canceled",
            updated_at: new Date().toISOString(),
          })
          .eq("order_number", orderId)
      }

      console.log("[v0] Processor: ✅ Payment and order updated to canceled")
      break
    }

    default:
      console.log("[v0] Processor: ⚠️ Unhandled event type:", event.type)
  }
}
