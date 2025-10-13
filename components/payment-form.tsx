"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/lib/i18n"
import { Loader2, AlertCircle } from "lucide-react"

interface PaymentFormProps {
  language: "es" | "en"
  onSuccess: () => void
  onError: (error: string) => void
  paymentIntentId?: string
  orderId?: string
}

export default function PaymentForm({ language, onSuccess, onError, paymentIntentId, orderId }: PaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const { t } = useTranslation(language)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)

  useEffect(() => {
    if (elements) {
      setIsReady(true)
    }
  }, [elements])

  const updatePaymentStatus = async (status: string, errorMessage?: string) => {
    if (!paymentIntentId) return

    try {
      await fetch("/api/payments/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentIntentId,
          status,
          errorMessage,
        }),
      })
    } catch (error) {
      console.error("[v0] Failed to update payment status:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setPaymentError(null)
    setIsProcessing(true)

    try {
      const currentUrl = new URL(window.location.href)
      const returnUrl = `${currentUrl.origin}/checkout/return?lang=${language}${orderId ? `&orderId=${orderId}` : ""}${paymentIntentId ? `&paymentIntentId=${paymentIntentId}` : ""}`

      console.log("[v0] PaymentForm: Confirming payment with return_url:", returnUrl)

      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: returnUrl,
        },
        redirect: "if_required",
      })

      if (error) {
        console.error("[v0] Payment error:", error.message)
        await updatePaymentStatus("failed", error.message)
        setPaymentError(error.message || t.paymentError)
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        console.log("[v0] Payment succeeded:", paymentIntent.id)
        await updatePaymentStatus("succeeded")
        onSuccess()
      } else {
        console.log("[v0] Payment status:", paymentIntent?.status)
        setPaymentError(t.paymentError)
      }
    } catch (error) {
      console.error("[v0] Payment exception:", error)
      await updatePaymentStatus("failed", error instanceof Error ? error.message : "Unknown error")
      setPaymentError(t.paymentError)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {paymentError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-red-900 mb-1">
              {language === "es" ? "Error en el pago" : "Payment error"}
            </h4>
            <p className="text-sm text-red-700">{paymentError}</p>
            <p className="text-xs text-red-600 mt-2">
              {language === "es"
                ? "Por favor, verifica los datos de tu tarjeta e intenta de nuevo."
                : "Please check your card details and try again."}
            </p>
          </div>
        </div>
      )}

      <div className="p-4 bg-gray-50 rounded-xl">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      <Button
        type="submit"
        disabled={!stripe || !isReady || isProcessing}
        className="w-full h-12 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 !text-white font-semibold text-base rounded-xl disabled:opacity-50"
      >
        <span className="text-white">
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
              {t.processingPayment}
            </>
          ) : (
            t.payNow
          )}
        </span>
      </Button>

      <p className="text-xs text-center text-gray-500">{t.securePayment}</p>
    </form>
  )
}
