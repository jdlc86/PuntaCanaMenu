"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Edit3, Minus, Plus, Trash2, MessageSquare, CheckCircle2, Mail, CreditCard } from "lucide-react"
import { AlertCircle } from "lucide-react"
// </CHANGE>
import { useI18n, translateCategory } from "@/lib/i18n"
import { moneyEUR } from "@/lib/money"
import { openWhatsApp } from "@/lib/whatsapp"
import { createOrder } from "@/lib/api"
import type { CartItem, MenuDish, OrderType } from "@/types/menu"
import DishModal from "@/components/dish-modal"
import { useOnlineStatus, isNetworkError } from "@/hooks/use-online-status"
import { useIOSKeyboardFix } from "@/hooks/use-ios-keyboard-fix"
import { loadStripe } from "@stripe/stripe-js"
import { Elements } from "@stripe/react-stripe-js"
import PaymentForm from "@/components/payment-form"

interface OrderReviewProps {
  cart: CartItem[]
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>
  language: "es" | "en"
  tableNumber: string
  onBack: () => void
  menu: MenuDish[]
  token: string | null
  orderType: OrderType
  isInSheet?: boolean // Added prop to detect if rendered inside Sheet
  onPaymentSuccess?: () => void
  onCloseSheet?: () => void
  // </CHANGE>
}

interface OrderSuccessData {
  orderId: string
  total: number
  tip: number
}

export default function OrderReview({
  cart,
  setCart,
  language,
  tableNumber,
  onBack,
  menu,
  token,
  orderType,
  isInSheet = false, // Default to false for mobile compatibility
  onPaymentSuccess,
  onCloseSheet,
  // </CHANGE>
}: OrderReviewProps) {
  const [editingItem, setEditingItem] = useState<{ item: CartItem; index: number } | null>(null)
  const [selectedTip, setSelectedTip] = useState<number>(0)
  const [customTipAmount, setCustomTipAmount] = useState<string>("")
  const [showNoteInput, setShowNoteInput] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccessData | null>(null)
  const [showPayment, setShowPayment] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null)
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null)
  const [customerEmail, setCustomerEmail] = useState<string>("")
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [unavailableItems, setUnavailableItems] = useState<Array<{ id: string; name: string }> | null>(null)
  // </CHANGE>
  const { t } = useI18n(language)
  const isOnline = useOnlineStatus()
  const [stripePromise] = useState(() => loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!))

  useIOSKeyboardFix(".bottom-bar")

  const tipOptions = [
    { label: t("noTip"), value: 0 },
    { label: "10%", value: 0.1 },
    { label: t("customTip"), value: -1 }, // -1 indicates custom amount
  ]

  const updateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(index)
      return
    }

    setCart((prev) => {
      const updated = [...prev]
      updated[index].qty = isNaN(newQuantity) ? 1 : Math.max(1, Math.floor(newQuantity))
      return updated
    })
  }

  const removeItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index))
  }

  const clearCart = () => {
    setCart([])
    setSelectedTip(0)
    setCustomTipAmount("")
    onBack()
  }

  const calculateSubtotal = () => {
    if (!cart || cart.length === 0) return 0
    const subtotal = cart.reduce((total, item) => {
      let itemPrice = 0
      if (typeof item.unitPrice === "number" && !isNaN(item.unitPrice)) {
        itemPrice = item.unitPrice
      } else {
        itemPrice = item.price || 0
        if (item.persos && item.persos.length > 0) {
          const persosPrice = item.persos.reduce((sum, perso) => sum + (perso.price || 0), 0)
          itemPrice += persosPrice
        }
      }

      const itemQty = typeof item.qty === "number" && !isNaN(item.qty) && item.qty > 0 ? item.qty : 1
      return total + itemPrice * itemQty
    }, 0)
    return isNaN(subtotal) ? 0 : subtotal
  }

  const calculateTip = () => {
    const subtotal = calculateSubtotal()
    let tip = 0

    if (selectedTip === -1) {
      const customAmount = Number.parseFloat(customTipAmount) || 0
      tip = Math.max(0, customAmount)
    } else {
      tip = subtotal * selectedTip
    }

    return isNaN(tip) ? 0 : tip
  }

  const calculateTotal = () => {
    const subtotal = calculateSubtotal()
    const tip = calculateTip()
    const total = subtotal + tip
    return isNaN(total) ? 0 : total
  }

  const handleEditItem = (item: CartItem, index: number) => {
    const menuDish = menu.find((dish) => dish.id === item.id)
    if (menuDish) {
      setEditingItem({ item, index })
    }
  }

  const handleUpdateItem = (updatedItem: CartItem) => {
    if (editingItem) {
      setCart((prev) => {
        const updated = [...prev]
        const originalItem = updated[editingItem.index]
        updated[editingItem.index] = {
          ...originalItem,
          ...updatedItem,
          qty: updatedItem.qty || originalItem.qty || 1,
          img: updatedItem.img || originalItem.img,
        }
        return updated
      })
      setEditingItem(null)
    }
  }

  const updateItemNote = (index: number, note: string) => {
    setCart((prev) => {
      const updated = [...prev]
      updated[index] = {
        ...updated[index],
        note: note || undefined,
      }
      return updated
    })
    setShowNoteInput(null)
  }

  const handleConfirmOrder = async () => {
    if (!isOnline) {
      const offlineMessage =
        t("networkErrorDesc") ||
        (language === "es"
          ? "No hay conexión a internet. Verifica tu WiFi o datos móviles."
          : "No internet connection. Check your WiFi or mobile data.")
      alert(offlineMessage)
      return
    }

    const requirePaymentR = process.env.NEXT_PUBLIC_REQUIRE_PAYMENT_R === "true"
    const requiresPayment = orderType === "O" || (orderType === "R" && requirePaymentR)

    // Solo mostrar modal de email si se requiere pago
    if (requiresPayment && !paymentIntentId && !createdOrderId && !showEmailModal) {
      setShowEmailModal(true)
      return
    }

    if (requiresPayment && paymentIntentId && createdOrderId && !showPayment) {
      console.log("[v0] OrderReview: Verifying payment status before proceeding...")

      try {
        const response = await fetch("/api/verify-payment-status", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentIntentId: paymentIntentId,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          console.error("[v0] OrderReview: Error verifying payment status:", data.error)
          // Si hay error verificando, mostrar pasarela de pago nuevamente
          setShowPayment(true)
          return
        }

        console.log("[v0] OrderReview: Payment status:", data.status)

        // Si el pago fue exitoso, mostrar mensaje de éxito
        if (data.status === "succeeded") {
          console.log("[v0] OrderReview: Payment completed successfully, showing success")

          const subtotal = calculateSubtotal()
          const tipAmount = calculateTip()
          const total = calculateTotal()

          console.log("[v0] OrderReview: NOT clearing cart yet, waiting for WhatsApp flow")
          // </CHANGE>

          setSelectedTip(0)
          setCustomTipAmount("")
          setShowPayment(false)
          setClientSecret(null)

          console.log("[v0] OrderReview: Calling onPaymentSuccess to prevent Sheet close")
          onPaymentSuccess?.()
          // </CHANGE>

          setOrderSuccess({
            orderId: createdOrderId,
            total: total,
            tip: tipAmount,
          })
          setPaymentIntentId(null)
          setCreatedOrderId(null)
          return
        }

        // Si el pago no fue exitoso (failed, canceled, etc.), mostrar pasarela de pago nuevamente
        console.log("[v0] OrderReview: Payment not completed, showing payment form again")
        setShowPayment(true)
        return
      } catch (error) {
        console.error("[v0] OrderReview: Error verifying payment status:", error)
        // Si hay error verificando, mostrar pasarela de pago nuevamente
        setShowPayment(true)
        return
      }
    }
    // </CHANGE>

    if (requiresPayment && !paymentIntentId && !createdOrderId) {
      try {
        setIsSending(true)
        console.log("[v0] OrderReview: Creating order and payment intent for order type:", orderType)

        const subtotal = calculateSubtotal()
        const tipAmount = calculateTip()
        const total = calculateTotal()
        const amountInCents = Math.round(total * 100)

        console.log("[v0] OrderReview: Total amount:", total, "Amount in cents:", amountInCents)

        if (amountInCents < 50) {
          console.log("[v0] OrderReview: Amount below minimum (50 cents)")
          alert(
            t("paymentMinimumAmount") ||
              "El monto mínimo para pagos online es €0.50. Por favor, agrega más artículos a tu pedido.",
          )
          setIsSending(false)
          return
        }

        // Step 1: Create order first with pending payment status
        const gasCart = cart.map((item) => {
          let unitPrice = 0
          if (typeof item.unitPrice === "number" && !isNaN(item.unitPrice)) {
            unitPrice = item.unitPrice
          } else {
            unitPrice = item.price || 0
            if (item.variantName) {
              const menuDish = menu.find((dish) => dish.id === item.id)
              const variant = menuDish?.variants?.find((v) => v.name === item.variantName)
              if (variant) {
                unitPrice += variant.price || 0
              }
            }
            if (item.persos && item.persos.length > 0) {
              const persosPrice = item.persos.reduce((sum, perso) => sum + (perso.price || 0), 0)
              unitPrice += persosPrice
            }
          }

          const priceArray: [string, number][] = [[item.name, item.price || 0]]
          if (item.persos && item.persos.length > 0) {
            item.persos.forEach((perso) => {
              priceArray.push([perso.name, perso.price])
            })
          }

          return {
            id: item.id,
            v: item.variantName || "",
            q: item.qty,
            p: priceArray,
            unitPrice: unitPrice,
            note: item.note || "",
          }
        })

        const orderPayload = {
          cart: gasCart,
          totalClient: total,
          tip: tipAmount,
          meta: {
            locale: language === "es" ? "es-ES" : "en-US",
            tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
            ua: navigator.userAgent,
            table: tableNumber,
            token: token || undefined,
            order_type: orderType,
            subtotal: subtotal,
            tipAmount: tipAmount,
            customerEmail: customerEmail || undefined,
            paymentIntentId: null, // Will be updated after payment intent creation
          },
        }

        console.log("[v0] OrderReview: Creating order first...")
        const orderResult = await createOrder(orderPayload)

        if (!orderResult.ok) {
          console.error("[v0] OrderReview: Order creation failed:", orderResult.message)
          if (orderResult.error === "unavailable_items" && orderResult.unavailableItems) {
            console.log("[v0] OrderReview: Detected unavailable items:", orderResult.unavailableItems)
            setUnavailableItems(orderResult.unavailableItems)
            setIsSending(false)
            return
          }
          // </CHANGE>
          throw new Error(orderResult.message || "Failed to create order")
        }

        console.log("[v0] OrderReview: Order created successfully:", orderResult.orderId)
        console.log("[v0] OrderReview: orderId type:", typeof orderResult.orderId)
        console.log("[v0] OrderReview: orderId value:", JSON.stringify(orderResult.orderId))
        setCreatedOrderId(orderResult.orderId)

        // Step 2: Create payment intent with order ID in metadata
        console.log("[v0] OrderReview: Creating payment intent...")
        const paymentPayload = {
          amount: amountInCents,
          orderId: orderResult.orderId,
          orderType: orderType,
          customerEmail: customerEmail || undefined,
        }
        console.log("[v0] OrderReview: Payment intent payload:", JSON.stringify(paymentPayload))

        const response = await fetch("/api/create-payment-intent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(paymentPayload),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Failed to create payment intent")
        }

        console.log("[v0] OrderReview: Payment intent created:", data.paymentIntentId)

        // Step 3: Update order with payment_intent_id
        console.log("[v0] OrderReview: Updating order with payment_intent_id...")
        const updateResponse = await fetch("/api/orders/update-payment-intent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderId: orderResult.orderId,
            paymentIntentId: data.paymentIntentId,
          }),
        })

        if (!updateResponse.ok) {
          console.error("[v0] OrderReview: Failed to update order with payment_intent_id")
        }

        setClientSecret(data.clientSecret)
        setPaymentIntentId(data.paymentIntentId)
        setShowPayment(true)
        setIsSending(false)
        return
      } catch (error) {
        console.error("[v0] OrderReview: Error creating order/payment:", error)

        const errorMessage = error instanceof Error ? error.message : "Unknown error"
        let userMessage = t("paymentError") || "Error al procesar el pago"

        if (error && typeof error === "object" && "unavailableItems" in error) {
          console.log("[v0] OrderReview: Detected unavailable items error")
          setUnavailableItems((error as any).unavailableItems)
          setIsSending(false)
          return
        }
        // </CHANGE>

        // Detectar si es un error de sesión expirada
        if (
          errorMessage.includes("expired") ||
          errorMessage.includes("expirado") ||
          errorMessage.includes("Invalid or expired table token") ||
          errorMessage.includes("Token expired") ||
          errorMessage.includes("Token expirado")
        ) {
          console.log("[v0] OrderReview: Detected session expired error in payment flow")
          const sessionExpiredAction = orderType === "R" ? t("sessionExpiredRestaurant") : t("sessionExpiredOnline")
          userMessage = `${t("sessionExpired")}\n\n${t("sessionExpiredMessage")}. ${sessionExpiredAction}`
        } else if (isNetworkError(error)) {
          console.log("[v0] OrderReview: Detected network error in payment flow")
          userMessage =
            t("networkErrorDesc") ||
            (language === "es"
              ? "No hay conexión a internet. Verifica tu WiFi o datos móviles."
              : "No internet connection. Check your WiFi or mobile data.")
        }

        alert(userMessage)
        // </CHANGE>
        setIsSending(false)
        return
      }
    }

    if (paymentIntentId && createdOrderId && !showPayment) {
      console.log("[v0] OrderReview: Payment completed, showing success")

      const subtotal = calculateSubtotal()
      const tipAmount = calculateTip()
      const total = calculateTotal()

      console.log("[v0] OrderReview: NOT clearing cart yet, waiting for WhatsApp flow")
      // </CHANGE>

      setSelectedTip(0)
      setCustomTipAmount("")
      setShowPayment(false) // Ensure showPayment is false before showing success
      setClientSecret(null)

      console.log("[v0] OrderReview: Calling onPaymentSuccess to prevent Sheet close")
      onPaymentSuccess?.()
      // </CHANGE>

      setOrderSuccess({
        orderId: createdOrderId,
        total: total,
        tip: tipAmount,
      })
      setPaymentIntentId(null)
      setCreatedOrderId(null)
      return
    }
    // </CHANGE>

    setIsSending(true)
    try {
      console.log("[v0] OrderReview: Starting order submission")
      console.log("[v0] OrderReview: Token:", token ? "present" : "missing")
      console.log("[v0] OrderReview: OrderType:", orderType)
      console.log("[v0] OrderReview: Table:", tableNumber)
      console.log("[v0] OrderReview: Cart items:", cart.length)
      console.log("[v0] OrderReview: Payment Intent ID:", paymentIntentId)

      const subtotal = calculateSubtotal()
      const tipAmount = calculateTip()
      const total = calculateTotal()

      console.log("[v0] OrderReview: Calculated totals:", { subtotal, tipAmount, total })

      const gasCart = cart.map((item, index) => {
        let unitPrice = 0
        if (typeof item.unitPrice === "number" && !isNaN(item.unitPrice)) {
          unitPrice = item.unitPrice
        } else {
          unitPrice = item.price || 0

          if (item.variantName) {
            const menuDish = menu.find((dish) => dish.id === item.id)
            const variant = menuDish?.variants?.find((v) => v.name === item.variantName)
            if (variant) {
              unitPrice += variant.price || 0
            }
          }

          if (item.persos && item.persos.length > 0) {
            const persosPrice = item.persos.reduce((sum, perso) => sum + (perso.price || 0), 0)
            unitPrice += persosPrice
          }
        }

        const priceArray: [string, number][] = [[item.name, item.price || 0]]

        if (item.persos && item.persos.length > 0) {
          item.persos.forEach((perso) => {
            priceArray.push([perso.name, perso.price])
          })
        }

        return {
          id: item.id,
          v: item.variantName || "",
          q: item.qty,
          p: priceArray,
          unitPrice: unitPrice,
          note: item.note || "",
        }
      })

      console.log("[v0] OrderReview: Formatted cart:", JSON.stringify(gasCart, null, 2))

      console.log("[v0] OrderReview: Payment Intent ID before sending:", paymentIntentId)
      console.log("[v0] OrderReview: Order type:", orderType)
      console.log("[v0] OrderReview: Requires payment:", orderType === "O" || orderType === "R")

      const orderPayload = {
        cart: gasCart,
        totalClient: total,
        tip: tipAmount,
        meta: {
          locale: language === "es" ? "es-ES" : "en-US",
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
          ua: navigator.userAgent,
          table: tableNumber,
          token: token || undefined,
          order_type: orderType,
          subtotal: subtotal,
          tipAmount: tipAmount,
          paymentIntentId: paymentIntentId || undefined,
        },
      }

      console.log("[v0] OrderReview: Order payload meta:", JSON.stringify(orderPayload.meta, null, 2))
      console.log("[v0] OrderReview: Submitting order payload:", JSON.stringify(orderPayload, null, 2))

      const result = await createOrder(orderPayload)

      console.log("[v0] OrderReview: API response:", result)

      if (!result.ok) {
        console.error("[v0] OrderReview: Order creation failed:", result.message)

        if (result.error === "unavailable_items" && result.unavailableItems) {
          console.log("[v0] OrderReview: Detected unavailable items:", result.unavailableItems)
          setUnavailableItems(result.unavailableItems)
          setIsSending(false)
          return
        }
        // </CHANGE>

        throw new Error(result.message || "Failed to create order")
      }

      console.log("[v0] OrderReview: Order saved successfully:", result.orderId)

      const orderIdToSend = result.orderId
      const totalToSend = result.serverTotal || total
      const tipToSend = tipAmount

      console.log("[v0] OrderReview: NOT clearing cart yet, waiting for WhatsApp flow")
      // </CHANGE>

      setSelectedTip(0)
      setCustomTipAmount("")
      setShowPayment(false)
      setClientSecret(null)
      setPaymentIntentId(null)

      console.log("[v0] OrderReview: Calling onPaymentSuccess to prevent Sheet close")
      onPaymentSuccess?.()
      // </CHANGE>

      setOrderSuccess({
        orderId: orderIdToSend,
        total: totalToSend,
        tip: tipToSend,
      })
    } catch (error) {
      console.error("[v0] OrderReview: Error submitting order:", error)
      console.error("[v0] OrderReview: Error stack:", error instanceof Error ? error.stack : "No stack trace")

      const errorMessage = error instanceof Error ? error.message : "Unknown error"

      console.log("[v0] OrderReview: Checking error message:", errorMessage)

      let userMessage = t("orderError") || (language === "es" ? "Error al enviar el pedido" : "Error sending order")

      if (
        errorMessage.includes("expired") ||
        errorMessage.includes("expirado") ||
        errorMessage.includes("Invalid or expired table token") ||
        errorMessage.includes("Token expired") ||
        errorMessage.includes("Token expirado")
      ) {
        console.log("[v0] OrderReview: Detected session expired error")
        const sessionExpiredAction = orderType === "R" ? t("sessionExpiredRestaurant") : t("sessionExpiredOnline")
        userMessage = `${t("sessionExpired")}\n\n${t("sessionExpiredMessage")}. ${sessionExpiredAction}`
      } else if (isNetworkError(error)) {
        console.log("[v0] OrderReview: Detected network error")
        userMessage =
          t("networkErrorDesc") ||
          (language === "es"
            ? "No hay conexión a internet. Verifica tu WiFi o datos móviles."
            : "No internet connection. Check your WiFi or mobile data.")
      } else if (
        errorMessage.includes("Mesa no encontrada") ||
        errorMessage.includes("Table not found") ||
        errorMessage.includes("Mesa requerida") ||
        errorMessage.includes("Table required") ||
        errorMessage.includes("mesa válida") ||
        errorMessage.includes("valid table")
      ) {
        console.log("[v0] OrderReview: Detected table-related error")
        userMessage =
          t("tableNotFoundDesc") ||
          (language === "es"
            ? "Estimado/a usuario, su solicitud no puede ser procesada. Por favor, consulte con el personal del restaurante."
            : "Dear user, your request cannot be processed. Please consult with the restaurant staff.")
      } else {
        console.log("[v0] OrderReview: Generic error, showing default message")
      }

      console.log("[v0] OrderReview: Displaying error to user:", userMessage)
      alert(userMessage)
    } finally {
      setIsSending(false)
      console.log("[v0] OrderReview: Order submission completed")
    }
  }

  const handlePaymentSuccess = () => {
    console.log("[v0] OrderReview: Payment successful, submitting order")
    console.log("[v0] OrderReview: Cart before clearing:", cart.length, "items")
    console.log("[v0] OrderReview: isInSheet:", isInSheet)
    console.log("[v0] OrderReview: Calling onPaymentSuccess callback BEFORE handleConfirmOrder")
    onPaymentSuccess?.()
    // </CHANGE>
    handleConfirmOrder()
  }

  const handlePaymentError = (error: string) => {
    console.error("[v0] OrderReview: Payment error:", error)
    alert(error)
    setShowPayment(false)
    setClientSecret(null)
    setPaymentIntentId(null)
    setIsSending(false)
  }

  const handleRemoveUnavailableItems = () => {
    if (!unavailableItems) return

    const unavailableIds = unavailableItems.map((item) => item.id)
    const updatedCart = cart.filter((item) => !unavailableIds.includes(item.id.toString()))

    setCart(updatedCart)
    setUnavailableItems(null)

    // Show success message
    alert(`${t("unavailableItemsRemovedDesc")}`)
  }
  // </CHANGE>

  // Added functions for the success modal
  const handleSimpleConfirmation = () => {
    setOrderSuccess(null) // Close the success modal
    onCloseSheet?.() // Close the sheet if it was open
  }

  // This function was missing and caused the lint error.
  const handleEmailModalContinue = () => {
    if (!customerEmail) {
      // If no email is provided, proceed without it
      setShowEmailModal(false)
      handleConfirmOrder()
    } else {
      // Basic email validation (can be improved)
      if (/\S+@\S+\.\S+/.test(customerEmail)) {
        setShowEmailModal(false)
        handleConfirmOrder()
      } else {
        alert(t("invalidEmail") || "Please enter a valid email address.")
      }
    }
  }

  const handleSendViaWhatsApp = async () => {
    if (!orderSuccess) return
    try {
      await openWhatsApp(
        language,
        orderSuccess.orderId,
        t,
        cart.map((item) => ({
          name: item.name,
          qty: item.qty,
          price: item.price,
          unitPrice: item.unitPrice,
          persos: item.persos,
          variantName: item.variantName,
          note: item.note,
        })),
        orderSuccess.total,
        orderSuccess.tip,
        tableNumber,
        orderType,
      )
      console.log("[v0] OrderReview: Clearing cart after WhatsApp YES")
      try {
        localStorage.setItem("restaurant-cart", JSON.stringify([]))
      } catch (error) {
        console.error("[v0] OrderReview: Error clearing localStorage:", error)
      }
      setCart([])
      setSelectedTip(0)
      setCustomTipAmount("")
      // </CHANGE>
      setOrderSuccess(null)
      onCloseSheet?.()
    } catch (error) {
      console.error("Error opening WhatsApp:", error)
      alert(t("whatsappError") || "Could not open WhatsApp. Please try again later.")
    }
  }

  const handleContinueWithoutWhatsApp = () => {
    console.log("[v0] OrderReview: Clearing cart after WhatsApp NO")
    try {
      localStorage.setItem("restaurant-cart", JSON.stringify([]))
    } catch (error) {
      console.error("[v0] OrderReview: Error clearing localStorage:", error)
    }
    setCart([])
    setSelectedTip(0)
    setCustomTipAmount("")
    // </CHANGE>
    setOrderSuccess(null)
    onCloseSheet?.()
  }

  if (editingItem) {
    const menuDish = menu.find((dish) => dish.id === editingItem.item.id)
    if (menuDish) {
      return (
        <DishModal
          dish={menuDish}
          language={language}
          onClose={() => setEditingItem(null)}
          onAddToCart={(dish, quantity, variant, personalizations, notes) => {
            const updatedItem: CartItem = {
              ...editingItem.item,
              qty: quantity,
              variantName: variant,
              persos: personalizations || [],
              note: notes,
              unitPrice:
                dish.price +
                ((variant && menuDish.variants?.find((v) => v.name === variant)?.price) || 0) +
                (personalizations?.reduce((sum, p) => sum + (p.free ? 0 : p.price), 0) || 0),
            }
            handleUpdateItem(updatedItem)
          }}
          editingItem={editingItem.item}
        />
      )
    }
  }

  const requirePaymentR = process.env.NEXT_PUBLIC_REQUIRE_PAYMENT_R === "true"
  const shouldShowPayment = orderType === "O" || (orderType === "R" && requirePaymentR)

  if (unavailableItems && unavailableItems.length > 0) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="p-6 space-y-6">
            {/* Warning Icon */}
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                <AlertCircle className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Warning Message */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("unavailableItemsTitle")}</h2>
              <p className="text-gray-600">{t("unavailableItemsMessage")}</p>
            </div>

            {/* List of unavailable items */}
            <div className="space-y-2 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-200 max-h-48 overflow-y-auto">
              {unavailableItems.map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-2 bg-white rounded-lg">
                  <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0"></div>
                  <span className="text-sm font-medium text-gray-900">{item.name}</span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleRemoveUnavailableItems}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold rounded-xl h-12 shadow-lg"
              >
                {t("removeUnavailableItems")}
              </Button>
              <Button
                onClick={() => setUnavailableItems(null)}
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
              >
                {t("backToMenu")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }
  // </CHANGE>

  if (showEmailModal) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="p-6 space-y-6">
            {/* Payment Icon */}
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center shadow-lg">
                <CreditCard className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Message */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">
                {language === "es" ? "Proceder al Pago" : "Proceed to Payment"}
              </h2>
              <p className="text-gray-600">
                {language === "es"
                  ? "Estás a punto de proceder al pago de tu pedido"
                  : "You are about to proceed to payment for your order"}
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
                <span className="text-sm text-gray-600">{t("total")}:</span>
                <span className="text-lg font-bold text-gray-900">{moneyEUR(calculateTotal())}</span>
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-3 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200">
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-semibold text-gray-900">
                  {language === "es"
                    ? "¿Deseas recibir el ticket por email?"
                    : "Would you like to receive the receipt by email?"}
                </h3>
              </div>
              <Input
                type="email"
                placeholder={
                  language === "es" ? "tu-email@ejemplo.com (opcional)" : "your-email@example.com (optional)"
                }
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="text-sm h-10 rounded-lg border-blue-200 focus:border-blue-400 focus:ring-blue-200"
              />
              <p className="text-xs text-gray-600">
                {language === "es"
                  ? "Si proporcionas tu email, recibirás un recibo profesional de Stripe"
                  : "If you provide your email, you will receive a professional receipt from Stripe"}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleEmailModalContinue}
                disabled={isSending}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl h-12 shadow-lg"
              >
                {language === "es" ? "Continuar al Pago" : "Continue to Payment"}
              </Button>
              <Button
                onClick={() => setShowEmailModal(false)}
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
              >
                {t("cancel")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (showPayment && clientSecret && shouldShowPayment) {
    return (
      <div className={`bg-white flex flex-col ${isInSheet ? "h-full" : "fixed inset-0 z-50 h-dvh"}`}>
        {/* </CHANGE> */}
        <div className="border-b border-gray-100 p-4 flex-shrink-0">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowPayment(false)
                // No borramos clientSecret, paymentIntentId ni createdOrderId
                // para poder reutilizarlos si el usuario vuelve a confirmar
              }}
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">{t("payment")}</h1>
          </div>
        </div>

        <div className="flex-1 p-4 space-y-6 overflow-y-auto overscroll-contain">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">{t("orderSummary")}</h2>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">{t("subtotal")}</span>
                <span className="text-gray-900">{moneyEUR(calculateSubtotal())}</span>
              </div>
              {(selectedTip > 0 || (selectedTip === -1 && Number.parseFloat(customTipAmount) > 0)) && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{t("tip")}</span>
                  <span className="text-gray-900">{moneyEUR(calculateTip())}</span>
                </div>
              )}
              <div className="flex justify-between items-center border-t border-blue-200 pt-2">
                <span className="text-lg font-semibold text-gray-900">{t("total")}</span>
                <span className="text-2xl font-bold text-gray-900">{moneyEUR(calculateTotal())}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">{t("paymentMethod")}</h3>
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: "stripe",
                  variables: {
                    colorPrimary: "#10b981",
                  },
                },
                locale: language === "es" ? "es" : "en",
              }}
            >
              <PaymentForm
                language={language}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
                paymentIntentId={paymentIntentId || undefined}
                orderId={createdOrderId || undefined}
              />
            </Elements>
          </div>
        </div>
      </div>
    )
  }

  if (orderSuccess) {
    console.log("[v0] OrderReview: Rendering orderSuccess modal")
    console.log("[v0] OrderReview: orderSuccess data:", orderSuccess)
    console.log("[v0] OrderReview: isInSheet:", isInSheet)
    // </CHANGE>

    const enableOrderSend = process.env.NEXT_PUBLIC_WA_ENABLE_ORDER_SEND !== "false"
    console.log("[v0] OrderReview: enableOrderSend:", enableOrderSend)
    // </CHANGE>

    if (!enableOrderSend) {
      console.log("[v0] OrderReview: Rendering simple confirmation modal (no WhatsApp)")
      // </CHANGE>
      return (
        <div className={`bg-white flex flex-col ${isInSheet ? "h-full" : "fixed inset-0 z-50 h-dvh"}`}>
          <div className={`flex-1 flex items-center justify-center p-4 ${isInSheet ? "" : "bg-black/50"}`}>
            <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-6">
              {/* Success Icon */}
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="w-12 h-12 text-white" />
                </div>
              </div>

              {/* Success Message */}
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">{t("orderSuccessTitle")}</h2>
                <p className="text-gray-600">{t("orderSuccessMessage")}</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
                  <span className="text-sm text-gray-600">{t("orderId")}:</span>
                  <span className="text-sm font-mono font-semibold text-gray-900">{orderSuccess.orderId}</span>
                </div>
              </div>

              {/* Action Button */}
              <Button
                onClick={handleSimpleConfirmation}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl h-12 shadow-lg"
              >
                {t("continue")}
              </Button>
            </div>
          </div>
        </div>
      )
    }

    console.log("[v0] OrderReview: Rendering WhatsApp modal")
    console.log("[v0] OrderReview: Modal container class:", isInSheet ? "h-full" : "fixed inset-0 z-50 h-dvh")
    // </CHANGE>
    return (
      <div className={`bg-white flex flex-col ${isInSheet ? "h-full" : "fixed inset-0 z-50 h-dvh"}`}>
        <div className={`flex-1 flex items-center justify-center p-4 ${isInSheet ? "" : "bg-black/50"}`}>
          {/* </CHANGE> */}
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-6">
            {/* Success Icon */}
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Success Message */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900">{t("orderSuccessTitle")}</h2>
              <p className="text-gray-600">{t("orderSuccessMessage")}</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
                <span className="text-sm text-gray-600">{t("orderId")}:</span>
                <span className="text-sm font-mono font-semibold text-gray-900">{orderSuccess.orderId}</span>
              </div>
            </div>

            {/* WhatsApp Benefits */}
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

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={() => {
                  console.log("[v0] OrderReview: WhatsApp YES button clicked")
                  handleSendViaWhatsApp()
                }}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl h-12 shadow-lg"
              >
                {t("sendViaWhatsApp")}
              </Button>
              <Button
                onClick={() => {
                  console.log("[v0] OrderReview: WhatsApp NO button clicked")
                  handleContinueWithoutWhatsApp()
                }}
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
  // </CHANGE>

  // </CHANGE>

  return (
    <div className={`bg-white flex flex-col ${isInSheet ? "h-full" : "fixed inset-0 z-50 h-dvh"}`}>
      <div className="border-b border-gray-100 p-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">{t("reviewOrder")}</h1>
        </div>
      </div>

      <div
        className={`flex-1 min-h-0 p-4 space-y-4 overflow-y-auto overscroll-contain ${isInSheet ? "pb-4" : "pb-96"}`}
      >
        {/* </CHANGE> */}
        {/* Cart items */}
        {(cart || []).map((item, index) => {
          const itemKey = `${item.id}-${index}`
          return (
            <Card key={itemKey} className="shadow-sm border-gray-100 rounded-2xl">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={item.img || "/placeholder.svg?height=80&width=80"}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{item.name}</h4>
                        <Badge variant="secondary" className="bg-orange-50 text-orange-600 text-xs">
                          {translateCategory(item.category, language)}
                        </Badge>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowNoteInput(showNoteInput === itemKey ? null : itemKey)}
                          className={`h-8 w-8 ${item.note ? "text-orange-500 bg-orange-50" : "text-gray-500 hover:text-orange-500 hover:bg-orange-50"}`}
                        >
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditItem(item, index)}
                          className="h-8 w-8 text-gray-500 hover:text-orange-500 hover:bg-orange-50"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {item.variantName && (
                      <div className="mb-2">
                        <Badge variant="outline" className="text-xs rounded-full">
                          {item.variantName}
                        </Badge>
                      </div>
                    )}

                    {item.persos && item.persos.length > 0 && (
                      <div className="mb-2 space-y-1">
                        {item.persos.map((perso, i) => (
                          <div key={i} className="text-xs text-gray-600 flex justify-between items-center">
                            <span className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full"></span>
                              <span className="font-medium">{perso.name}</span>
                            </span>
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                perso.free ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {perso.free ? t("free") : moneyEUR(perso.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {item.note && showNoteInput !== itemKey && (
                      <div className="mb-3 p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
                        <p className="text-xs text-amber-800 italic flex items-start gap-2">
                          <span className="text-amber-500 text-sm">💭</span>
                          <span className="flex-1 min-w-0 overflow-hidden">
                            <span className="block truncate max-w-full">
                              {item.note.length > 50 ? (
                                <>
                                  {item.note.substring(0, 50)}...
                                  <button
                                    onClick={() => setShowNoteInput(itemKey)}
                                    className="ml-1 text-amber-600 hover:text-amber-700 underline font-medium"
                                  >
                                    {t("readMore")}
                                  </button>
                                </>
                              ) : (
                                item.note
                              )}
                            </span>
                          </span>
                        </p>
                      </div>
                    )}

                    {showNoteInput === itemKey && (
                      <div className="mb-3 space-y-3 p-3 bg-white border-2 border-orange-200 rounded-xl shadow-sm">
                        <Textarea
                          placeholder={t("addSpecialNote")}
                          value={item.note || ""}
                          onChange={(e) => {
                            const newNote = e.target.value
                            setCart((prev) => {
                              const updated = [...prev]
                              updated[index] = {
                                ...updated[index],
                                note: newNote || undefined,
                              }
                              return updated
                            })
                          }}
                          className="w-full text-sm resize-none h-24 border-orange-200 focus:border-orange-400 focus:ring-orange-200 rounded-lg"
                          maxLength={200}
                          style={{
                            wordWrap: "break-word",
                            overflowWrap: "break-word",
                            whiteSpace: "pre-wrap",
                            minWidth: "0",
                            maxWidth: "100%",
                          }}
                        />
                        <div className="flex justify-between items-center text-xs text-gray-500">
                          <span>{t("maxCharacters")}: 200</span>
                          <span className={(item.note || "").length > 180 ? "text-orange-600 font-medium" : ""}>
                            {(item.note || "").length}/200
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => setShowNoteInput(null)}
                            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs h-8 px-4 rounded-lg shadow-sm"
                          >
                            {t("save")}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              // Restore original note if canceling
                              setShowNoteInput(null)
                            }}
                            className="text-xs h-8 px-4 border-gray-300 hover:bg-gray-50 rounded-lg"
                          >
                            {t("cancel")}
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-lg border-gray-200 bg-transparent"
                          onClick={() => updateQuantity(index, item.qty - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-sm font-medium w-8 text-center">{item.qty}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-lg border-gray-200 bg-transparent"
                          onClick={() => updateQuantity(index, item.qty + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-3 ml-4">
                        <span className="text-sm font-bold text-gray-900">
                          {(() => {
                            let itemPrice = 0
                            if (typeof item.unitPrice === "number" && !isNaN(item.unitPrice)) {
                              itemPrice = item.unitPrice
                            } else {
                              itemPrice = item.price || 0
                              if (item.persos && item.persos.length > 0) {
                                const persosPrice = item.persos.reduce((sum, perso) => sum + (perso.price || 0), 0)
                                itemPrice += persosPrice
                              }
                            }
                            const itemQty =
                              typeof item.qty === "number" && !isNaN(item.qty) && item.qty > 0 ? item.qty : 1
                            return moneyEUR(itemPrice * itemQty)
                          })()}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => removeItem(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {isInSheet && (
          <>
            {/* Tip section */}
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-medium text-gray-900">{t("addTip")}</h3>
              <div className="grid grid-cols-3 gap-2">
                {tipOptions.map((tip) => (
                  <Button
                    key={tip.value}
                    variant={selectedTip === tip.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setSelectedTip(tip.value)
                      if (tip.value !== -1) {
                        setCustomTipAmount("")
                      }
                    }}
                    className={`text-xs min-h-[2.5rem] h-auto py-2 px-2 rounded-lg whitespace-normal leading-tight ${
                      selectedTip === tip.value
                        ? "bg-orange-500 hover:bg-orange-600 text-white"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {tip.label}
                  </Button>
                ))}
              </div>

              {selectedTip === -1 && (
                <div className="mt-3">
                  <Input
                    type="number"
                    placeholder={t("enterCustomAmount")}
                    value={customTipAmount}
                    onChange={(e) => setCustomTipAmount(e.target.value)}
                    className="text-sm h-10 rounded-lg border-orange-200 focus:border-orange-400 focus:ring-orange-200"
                    min="0"
                    step="0.01"
                  />
                </div>
              )}
            </div>

            {/* Totals section */}
            <div className="space-y-2 pb-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">{t("subtotal")}</span>
                <span className="text-gray-900">{moneyEUR(calculateSubtotal())}</span>
              </div>
              {(selectedTip > 0 || (selectedTip === -1 && Number.parseFloat(customTipAmount) > 0)) && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    {selectedTip === -1
                      ? t("tip") + ` (${t("customTip")})`
                      : `${t("tip")} (${Math.round(selectedTip * 100)}%)`}
                  </span>
                  <span className="text-gray-900">{moneyEUR(calculateTip())}</span>
                </div>
              )}
              <div className="flex justify-between items-center border-t border-gray-100 pt-2 px-4">
                <span className="text-lg font-semibold text-gray-900">{t("total")}</span>
                <span className="text-2xl font-bold text-gray-900">{moneyEUR(calculateTotal())}</span>
              </div>
            </div>

            {/* Buttons in desktop */}
            <div className="pt-4 space-y-3">
              <Button
                variant="outline"
                onClick={clearCart}
                className="w-full h-12 border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
                disabled={isSending}
              >
                {t("clearCart")}
              </Button>
              <Button
                onClick={handleConfirmOrder}
                disabled={isSending}
                className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl disabled:opacity-50"
              >
                {isSending ? t("sending") : t("confirmAndSend")}
              </Button>
            </div>
          </>
        )}
        {/* </CHANGE> */}
      </div>

      {!isInSheet && (
        <div className="border-t border-gray-100 p-4 space-y-4 bg-white flex-shrink-0 mobile-safe-bottom bottom-bar">
          {/* Tip section */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-900">{t("addTip")}</h3>
            <div className="grid grid-cols-3 gap-2">
              {tipOptions.map((tip) => (
                <Button
                  key={tip.value}
                  variant={selectedTip === tip.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedTip(tip.value)
                    if (tip.value !== -1) {
                      setCustomTipAmount("")
                    }
                  }}
                  className={`text-xs min-h-[2.5rem] h-auto py-2 px-2 rounded-lg whitespace-normal leading-tight ${
                    selectedTip === tip.value
                      ? "bg-orange-500 hover:bg-orange-600 text-white"
                      : "border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {tip.label}
                </Button>
              ))}
            </div>

            {selectedTip === -1 && (
              <div className="mt-3">
                <Input
                  type="number"
                  placeholder={t("enterCustomAmount")}
                  value={customTipAmount}
                  onChange={(e) => setCustomTipAmount(e.target.value)}
                  className="text-sm h-10 rounded-lg border-orange-200 focus:border-orange-400 focus:ring-orange-200"
                  min="0"
                  step="0.01"
                />
              </div>
            )}
          </div>

          {/* Totals section */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">{t("subtotal")}</span>
              <span className="text-gray-900">{moneyEUR(calculateSubtotal())}</span>
            </div>
            {(selectedTip > 0 || (selectedTip === -1 && Number.parseFloat(customTipAmount) > 0)) && (
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">
                  {selectedTip === -1
                    ? t("tip") + ` (${t("customTip")})`
                    : `${t("tip")} (${Math.round(selectedTip * 100)}%)`}
                </span>
                <span className="text-gray-900">{moneyEUR(calculateTip())}</span>
              </div>
            )}
            <div className="flex justify-between items-center border-t border-gray-100 pt-2">
              <span className="text-lg font-semibold text-gray-900">{t("total")}</span>
              <span className="text-2xl font-bold text-gray-900">{moneyEUR(calculateTotal())}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={clearCart}
              className="flex-1 h-12 border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
              disabled={isSending}
            >
              {t("clearCart")}
            </Button>
            <Button
              onClick={handleConfirmOrder}
              disabled={isSending}
              className="flex-1 h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl disabled:opacity-50"
            >
              {isSending ? t("sending") : t("confirmAndSend")}
            </Button>
          </div>
        </div>
      )}
      {/* </CHANGE> */}
    </div>
  )
}
