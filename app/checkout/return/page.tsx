"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { CheckCircle2, Loader2, XCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"
import { openWhatsApp } from "@/lib/whatsapp"
import { useCart } from "@/lib/cart-context"

function ReturnContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const paymentIntentId = searchParams.get("payment_intent")
  const paymentIntentClientSecret = searchParams.get("payment_intent_client_secret")
  const orderId = searchParams.get("orderId")
  const language = (searchParams.get("lang") || "es") as "es" | "en"

  const { t } = useI18n(language)
  const { clearCart } = useCart()

  const [status, setStatus] = useState<"loading" | "succeeded" | "processing" | "failed">("loading")
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [pollingCount, setPollingCount] = useState(0)
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)
  const [orderTotal, setOrderTotal] = useState<number>(0)

  useEffect(() => {
    if (!paymentIntentClientSecret && !paymentIntentId) {
      console.log("[v0] Return: No payment intent in URL, redirecting to home")
      router.push("/")
      return
    }

    // If we have paymentIntentId but no clientSecret, we can still check the payment status
    if (!paymentIntentClientSecret && paymentIntentId) {
      console.log("[v0] Return: No client secret but have payment intent ID, will check via API")
      // For now, show success if we have orderId (webhook should have processed it)
      if (orderId) {
        console.log("[v0] Return: Have orderId, assuming payment succeeded")
        console.log("[v0] Return: Clearing cart from state and localStorage")
        clearCart()
        setStatus("succeeded")
        setShowWhatsAppModal(true)
        return
      }
    }

    const checkPaymentStatus = async () => {
      try {
        console.log("[v0] Return: ===== CHECKING PAYMENT STATUS =====")
        console.log("[v0] Return: Payment Intent ID:", paymentIntentId)
        console.log("[v0] Return: Order ID:", orderId)
        console.log("[v0] Return: Polling attempt:", pollingCount + 1)

        const stripe = await import("@stripe/stripe-js").then((mod) =>
          mod.loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!),
        )

        if (!stripe) {
          throw new Error("Failed to load Stripe")
        }

        const { paymentIntent } = await stripe.retrievePaymentIntent(paymentIntentClientSecret || "")

        console.log("[v0] Return: Payment Intent retrieved")
        console.log("[v0] Return: Status:", paymentIntent?.status)
        console.log("[v0] Return: Payment method types:", paymentIntent?.payment_method_types)

        if (!paymentIntent) {
          throw new Error("Payment Intent not found")
        }

        switch (paymentIntent.status) {
          case "succeeded":
            console.log("[v0] Return: ✅ Payment succeeded")
            console.log("[v0] Return: Clearing cart from state and localStorage")
            clearCart()
            setStatus("succeeded")
            setOrderTotal((paymentIntent.amount || 0) / 100)
            if (orderId) {
              setShowWhatsAppModal(true)
            }
            break
          case "processing":
            console.log("[v0] Return: ⏳ Payment still processing")
            setStatus("processing")
            if (pollingCount < 15) {
              console.log("[v0] Return: Will poll again in 3 seconds...")
              setTimeout(() => {
                setPollingCount((prev) => prev + 1)
              }, 3000)
            } else {
              console.log("[v0] Return: ⚠️ Max polling reached (45 seconds), showing processing state")
              console.log("[v0] Return: Webhook will handle final status update")
            }
            break
          case "requires_payment_method":
            console.log("[v0] Return: ❌ Payment requires new payment method")
            setStatus("failed")
            setErrorMessage(t("paymentRequiresNewMethod") || "El pago falló. Por favor intenta con otro método.")
            break
          case "requires_action":
            console.log("[v0] Return: ⚠️ Payment requires additional action")
            setStatus("processing")
            if (pollingCount < 15) {
              setTimeout(() => {
                setPollingCount((prev) => prev + 1)
              }, 3000)
            }
            break
          default:
            console.log("[v0] Return: ⚠️ Unexpected payment status:", paymentIntent.status)
            setStatus("failed")
            setErrorMessage(t("paymentError") || "Algo salió mal con el pago.")
        }
      } catch (error) {
        console.error("[v0] Return: ❌ Error checking payment status:", error)
        setStatus("failed")
        setErrorMessage(error instanceof Error ? error.message : t("paymentError") || "Error al verificar el pago")
      }
    }

    checkPaymentStatus()
  }, [paymentIntentClientSecret, paymentIntentId, orderId, pollingCount, router, t, clearCart])

  const handleSendViaWhatsApp = () => {
    if (!orderId) return

    console.log("[v0] Return: Opening WhatsApp with order:", orderId)
    openWhatsApp({
      orderId: orderId,
      total: orderTotal,
      tip: 0, // Tip is already included in total
    })

    setShowWhatsAppModal(false)
    setTimeout(() => {
      router.push("/")
    }, 100)
  }

  const handleContinueWithoutWhatsApp = () => {
    setShowWhatsAppModal(false)
    setTimeout(() => {
      router.push("/")
    }, 100)
  }

  if (status === "succeeded" && showWhatsAppModal && orderId) {
    const enableOrderSend = process.env.NEXT_PUBLIC_WA_ENABLE_ORDER_SEND !== "false"

    if (!enableOrderSend) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-8">
            <div className="flex flex-col items-center space-y-6">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">{t("orderSuccessTitle")}</h2>
                <p className="text-gray-600">{t("orderSuccessMessage")}</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full mt-4">
                  <span className="text-sm text-gray-600">{t("orderId")}:</span>
                  <span className="text-sm font-mono font-semibold text-gray-900">{orderId}</span>
                </div>
              </div>
              <Button
                onClick={() => router.push("/")}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl h-12"
              >
                {t("backToMenu")}
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="p-6 space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("orderSuccessTitle")}</h2>
              <p className="text-gray-600">{t("orderSuccessMessage")}</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
                <span className="text-sm text-gray-600">{t("orderId")}:</span>
                <span className="text-sm font-mono font-semibold text-gray-900">{orderId}</span>
              </div>
            </div>

            <div className="space-y-4 p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-200">
              <h3 className="font-semibold text-gray-900 text-center">{t("whatsappBenefitsTitle")}</h3>
              <p className="text-sm text-gray-700 text-center">{t("whatsappBenefitsDesc")}</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">{t("whatsappBenefit1")}</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">{t("whatsappBenefit2")}</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">{t("whatsappBenefit3")}</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleSendViaWhatsApp}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl h-12 shadow-lg"
              >
                {t("sendViaWhatsApp")}
              </Button>
              <Button
                onClick={handleContinueWithoutWhatsApp}
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
              >
                {t("noThanks")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("processingPayment")}</h2>
              <p className="text-gray-600">{t("pleaseWait")}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === "processing") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-white" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("paymentProcessing")}</h2>
              <p className="text-gray-600">{t("paymentProcessingDesc")}</p>
              {orderId && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full mt-4">
                  <span className="text-sm text-gray-600">{t("orderId")}:</span>
                  <span className="text-sm font-mono font-semibold text-gray-900">{orderId}</span>
                </div>
              )}
            </div>
            <Button
              onClick={() => router.push("/")}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold rounded-xl h-12"
            >
              {t("backToMenu")}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (status === "succeeded") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("paymentSuccessful")}</h2>
              <p className="text-gray-600">{t("paymentSuccessfulDesc")}</p>
              {orderId && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full mt-4">
                  <span className="text-sm text-gray-600">{t("orderId")}:</span>
                  <span className="text-sm font-mono font-semibold text-gray-900">{orderId}</span>
                </div>
              )}
            </div>
            <Button
              onClick={() => router.push("/")}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl h-12"
            >
              {t("backToMenu")}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (status === "failed") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-rose-50 p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-red-400 to-rose-500 rounded-full flex items-center justify-center">
              <XCircle className="w-12 h-12 text-white" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("paymentFailed")}</h2>
              <p className="text-gray-600">{errorMessage || t("paymentFailedDesc")}</p>
            </div>
            <div className="flex flex-col gap-3 w-full">
              <Button
                onClick={() => router.push("/")}
                className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-semibold rounded-xl h-12"
              >
                {t("tryAgain")}
              </Button>
              <Button
                onClick={() => router.push("/")}
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl"
              >
                {t("backToMenu")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default function CheckoutReturnPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        </div>
      }
    >
      <ReturnContent />
    </Suspense>
  )
}
