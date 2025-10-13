"use client"
import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { X, Minus, Plus, Trash2, ShoppingCart } from "lucide-react"
import { useI18n, translateCategory } from "@/lib/i18n"
import { moneyEUR } from "@/lib/money"
import type { MenuDish } from "@/types/menu"
import { useCart } from "@/lib/cart-context"
import { useTable } from "@/lib/table-context"
import { useIOSKeyboardFix } from "@/hooks/use-ios-keyboard-fix"
import OrderReview from "@/components/order-review"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

interface FloatingCartProps {
  language: "es" | "en"
  tableNumber: string
  menu: MenuDish[]
}

export default function FloatingCart({ language, tableNumber, menu }: FloatingCartProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showOrderReview, setShowOrderReview] = useState(false)
  const [isDesktopSheetOpen, setIsDesktopSheetOpen] = useState(false)
  const [showDesktopOrderReview, setShowDesktopOrderReview] = useState(false)
  const [preventAutoClose, setPreventAutoClose] = useState(false)
  const { t } = useI18n(language)
  const { cart, updateQuantity, removeItem, clearCart, totalItems, subtotal, setCart } = useCart()
  const { token, orderType } = useTable()

  useIOSKeyboardFix(".bottom-bar")

  const handlePaymentSuccess = useCallback(() => {
    console.log("[v0] FloatingCart: Payment successful, preventing auto-close")
    setPreventAutoClose(true)
  }, [])

  const handleCloseSheet = useCallback(() => {
    console.log("[v0] FloatingCart: Closing sheet after WhatsApp flow")
    setPreventAutoClose(false)
    setIsDesktopSheetOpen(false)
    setShowDesktopOrderReview(false)
  }, [])

  useEffect(() => {
    if (totalItems === 0 && isOpen) {
      setIsOpen(false)
    }
  }, [totalItems, isOpen])

  useEffect(() => {
    if (totalItems === 0 && isDesktopSheetOpen && !preventAutoClose) {
      console.log("[v0] FloatingCart: Auto-closing sheet (cart empty, preventAutoClose:", preventAutoClose, ")")
      setIsDesktopSheetOpen(false)
      setShowDesktopOrderReview(false)
    }
  }, [totalItems, isDesktopSheetOpen, preventAutoClose])

  useEffect(() => {
    console.log("[v0] FloatingCart: Component mounted", { totalItems })
    return () => {
      console.log("[v0] FloatingCart: Component unmounting")
    }
  }, [totalItems])

  useEffect(() => {
    if (showDesktopOrderReview) {
      console.log("[v0] FloatingCart: OrderReview is shown, callbacks should be passed")
      console.log("[v0] FloatingCart: handlePaymentSuccess defined:", typeof handlePaymentSuccess)
      console.log("[v0] FloatingCart: handleCloseSheet defined:", typeof handleCloseSheet)
    }
  }, [showDesktopOrderReview, handlePaymentSuccess, handleCloseSheet])

  if (showOrderReview) {
    return (
      <OrderReview
        cart={cart}
        setCart={setCart}
        language={language}
        tableNumber={tableNumber}
        menu={menu}
        onBack={() => setShowOrderReview(false)}
        token={token}
        orderType={orderType}
        onPaymentSuccess={handlePaymentSuccess}
        onCloseSheet={handleCloseSheet}
      />
    )
  }

  if (totalItems === 0) {
    return null
  }

  return (
    <>
      {/* Mobile bottom bar - NO TOCAR */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 p-4 pb-safe md:hidden bottom-bar"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <Button
          size="lg"
          className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl h-14 flex items-center justify-between px-6"
          onClick={() => {
            console.log("[v0] FloatingCart: Mobile cart button clicked")
            setIsOpen(true)
          }}
        >
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-5 w-5" />
            <span>{t("viewCart")}</span>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-orange-500 text-white">{totalItems}</Badge>
            <span className="font-bold">{moneyEUR(subtotal)}</span>
          </div>
        </Button>
      </div>

      {/* Mobile full-screen modal - NO TOCAR */}
      {isOpen && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col h-dvh md:hidden">
          {/* Header */}
          <div className="pb-4 pt-6 px-6 flex-shrink-0 flex items-center justify-between border-b border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900">{t("cart")}</h2>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-10 w-10 rounded-full">
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-4 overscroll-contain">
            <div className="space-y-4 pt-4">
              {cart.map((item, index) => (
                <Card key={`${item.id}-${index}`} className="shadow-sm border-gray-100 rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {/* Mini photo */}
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                        <img
                          src={item.img || "/placeholder.svg?height=64&width=64"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Name and category */}
                        <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
                        <Badge variant="secondary" className="mb-2 bg-orange-50 text-orange-600 text-xs">
                          {translateCategory(item.category, language)}
                        </Badge>

                        {/* Variant */}
                        {item.variantName && (
                          <div className="mb-2">
                            <Badge variant="outline" className="text-xs rounded-full">
                              {item.variantName}
                            </Badge>
                          </div>
                        )}

                        {/* Personalizations */}
                        {item.persos && item.persos.length > 0 && (
                          <div className="mb-2 space-y-1">
                            {item.persos.map((perso, i) => (
                              <div key={i} className="text-xs text-gray-600 flex justify-between items-center">
                                <span className="flex items-center gap-1">
                                  <span className="w-1 h-1 bg-orange-400 rounded-full"></span>
                                  {perso.name}
                                </span>
                                <span className={`font-medium ${perso.free ? "text-green-600" : "text-gray-700"}`}>
                                  {perso.free ? `(${t("free")})` : moneyEUR(perso.price)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Note */}
                        {item.note && (
                          <div className="mb-2 p-2 bg-amber-50 border border-amber-100 rounded-lg">
                            <p className="text-xs text-amber-700 italic line-clamp-2 flex items-start gap-1">
                              <span className="text-amber-500 mt-0.5">💬</span>"{item.note}"
                            </p>
                          </div>
                        )}

                        {/* Quantity controls and price */}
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

                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-gray-900">
                              {moneyEUR(
                                (typeof item.unitPrice === "number" && !isNaN(item.unitPrice) ? item.unitPrice : 0) *
                                  (typeof item.qty === "number" && !isNaN(item.qty) ? item.qty : 1),
                              )}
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
              ))}
            </div>
          </div>

          {/* Bottom buttons */}
          <div className="border-t border-gray-100 bg-white px-6 pt-4 pb-safe flex-shrink-0">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">{t("total")}</span>
                <span className="text-2xl font-bold text-gray-900">{moneyEUR(subtotal)}</span>
              </div>

              <div className="flex gap-3 pb-4">
                <Button
                  variant="outline"
                  onClick={clearCart}
                  className="flex-1 h-12 border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
                >
                  {t("clearCart")}
                </Button>
                <Button
                  onClick={() => {
                    setIsOpen(false)
                    setShowOrderReview(true)
                  }}
                  className="flex-1 h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl"
                >
                  {t("reviewOrder")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-50 hidden md:block bottom-bar">
        <Sheet open={isDesktopSheetOpen} onOpenChange={setIsDesktopSheetOpen}>
          <SheetTrigger asChild>
            <Button
              size="lg"
              className="rounded-full shadow-lg bg-gray-900 hover:bg-gray-800 text-white relative px-6 py-3"
              onClick={() => {
                console.log("[v0] FloatingCart: Desktop cart button clicked")
                setIsDesktopSheetOpen(true)
              }}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              {t("cart")}
              <Badge className="absolute -top-2 -right-2 bg-orange-500 text-white border-2 border-white">
                {totalItems}
              </Badge>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto p-0">
            {showDesktopOrderReview ? (
              <OrderReview
                cart={cart}
                setCart={setCart}
                language={language}
                tableNumber={tableNumber}
                menu={menu}
                onBack={() => setShowDesktopOrderReview(false)}
                token={token}
                orderType={orderType}
                isInSheet={true}
                onPaymentSuccess={handlePaymentSuccess}
                onCloseSheet={handleCloseSheet}
              />
            ) : (
              <>
                <SheetHeader className="p-6 pb-4">
                  <SheetTitle className="text-2xl font-bold text-gray-900">{t("cart")}</SheetTitle>
                </SheetHeader>

                <div className="px-6 space-y-4">
                  {cart.map((item, index) => (
                    <Card key={`${item.id}-${index}`} className="shadow-sm border-gray-100 rounded-2xl">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          {/* Mini photo */}
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                            <img
                              src={item.img || "/placeholder.svg?height=64&width=64"}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            {/* Name and category */}
                            <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
                            <Badge variant="secondary" className="mb-2 bg-orange-50 text-orange-600 text-xs">
                              {translateCategory(item.category, language)}
                            </Badge>

                            {/* Variant */}
                            {item.variantName && (
                              <div className="mb-2">
                                <Badge variant="outline" className="text-xs rounded-full">
                                  {item.variantName}
                                </Badge>
                              </div>
                            )}

                            {/* Personalizations */}
                            {item.persos && item.persos.length > 0 && (
                              <div className="mb-2 space-y-1">
                                {item.persos.map((perso, i) => (
                                  <div key={i} className="text-xs text-gray-600 flex justify-between items-center">
                                    <span className="flex items-center gap-1">
                                      <span className="w-1 h-1 bg-orange-400 rounded-full"></span>
                                      {perso.name}
                                    </span>
                                    <span className={`font-medium ${perso.free ? "text-green-600" : "text-gray-700"}`}>
                                      {perso.free ? `(${t("free")})` : moneyEUR(perso.price)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Note */}
                            {item.note && (
                              <div className="mb-2 p-2 bg-amber-50 border border-amber-100 rounded-lg">
                                <p className="text-xs text-amber-700 italic line-clamp-2 flex items-start gap-1">
                                  <span className="text-amber-500 mt-0.5">💬</span>"{item.note}"
                                </p>
                              </div>
                            )}

                            {/* Quantity controls and price */}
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

                              <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-gray-900">
                                  {moneyEUR(
                                    (typeof item.unitPrice === "number" && !isNaN(item.unitPrice)
                                      ? item.unitPrice
                                      : 0) * (typeof item.qty === "number" && !isNaN(item.qty) ? item.qty : 1),
                                  )}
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
                  ))}
                </div>

                {/* Bottom section */}
                <div className="mt-6 px-6 pb-6 space-y-4 border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">{t("total")}</span>
                    <span className="text-2xl font-bold text-gray-900">{moneyEUR(subtotal)}</span>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={clearCart}
                      className="flex-1 h-12 border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl bg-transparent"
                    >
                      {t("clearCart")}
                    </Button>
                    <Button
                      onClick={() => setShowDesktopOrderReview(true)}
                      className="flex-1 h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl"
                    >
                      {t("reviewOrder")}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
