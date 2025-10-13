"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react"
import type { CartItem, MenuDish } from "@/types/menu"

interface CartContextType {
  cart: CartItem[]
  addToCart: (
    dish: MenuDish,
    quantity?: number,
    variant?: string,
    personalizations?: Array<{ name: string; price: number; free?: boolean }>,
    notes?: string,
  ) => void
  updateQuantity: (index: number, newQuantity: number) => void
  removeItem: (index: number) => void
  clearCart: () => void
  totalItems: number
  subtotal: number
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const isUpdatingFromStorage = useRef(false)

  useEffect(() => {
    console.log("[v0] CartContext: Loading cart from localStorage on mount")
    const savedCart = localStorage.getItem("restaurant-cart")
    console.log("[v0] CartContext: localStorage raw value:", savedCart)

    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        console.log("[v0] CartContext: Parsed cart from localStorage:", parsedCart.length, "items")
        console.log("[v0] CartContext: Cart items:", JSON.stringify(parsedCart, null, 2))
        if (Array.isArray(parsedCart)) {
          setCart(parsedCart)
          console.log("[v0] CartContext: Cart state set to", parsedCart.length, "items")
        }
      } catch (error) {
        console.error("[v0] CartContext: Error loading cart from localStorage:", error)
        setCart([])
      }
    } else {
      console.log("[v0] CartContext: No saved cart found in localStorage, setting empty cart")
      setCart([])
    }
  }, [])

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "restaurant-cart") {
        console.log("[v0] CartContext: Storage event detected for restaurant-cart")
        console.log("[v0] CartContext: Old value:", e.oldValue)
        console.log("[v0] CartContext: New value:", e.newValue)

        isUpdatingFromStorage.current = true

        if (e.newValue) {
          try {
            const parsedCart = JSON.parse(e.newValue)
            console.log("[v0] CartContext: Parsed cart from storage event:", parsedCart.length, "items")
            if (Array.isArray(parsedCart)) {
              setCart(parsedCart)
              console.log("[v0] CartContext: Cart updated from storage event")
            }
          } catch (error) {
            console.error("[v0] CartContext: Error parsing cart from storage event:", error)
            isUpdatingFromStorage.current = false
          }
        } else {
          console.log("[v0] CartContext: Cart cleared from storage event")
          setCart([])
        }
      }
    }

    window.addEventListener("storage", handleStorageChange)
    console.log("[v0] CartContext: Storage event listener added")

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      console.log("[v0] CartContext: Storage event listener removed")
    }
  }, [])

  useEffect(() => {
    if (isUpdatingFromStorage.current) {
      console.log("[v0] CartContext: Skipping localStorage save (updating from storage event)")
      isUpdatingFromStorage.current = false
      return
    }

    console.log("[v0] CartContext: Cart changed, saving to localStorage:", cart.length, "items")
    console.log("[v0] CartContext: Cart items to save:", JSON.stringify(cart, null, 2))

    try {
      localStorage.setItem("restaurant-cart", JSON.stringify(cart))
      console.log("[v0] CartContext: localStorage.setItem completed")

      const saved = localStorage.getItem("restaurant-cart")
      console.log("[v0] CartContext: Verified localStorage raw value:", saved)

      if (saved) {
        const parsedSaved = JSON.parse(saved)
        console.log("[v0] CartContext: Verified localStorage:", parsedSaved.length, "items")
        console.log("[v0] CartContext: Verified items:", JSON.stringify(parsedSaved, null, 2))
      } else {
        console.log("[v0] CartContext: WARNING - localStorage is empty after saving!")
      }
    } catch (error) {
      console.error("[v0] CartContext: Error saving cart to localStorage:", error)
    }
  }, [cart])

  const addToCart = (
    dish: MenuDish,
    quantity = 1,
    variant?: string,
    personalizations: Array<{ name: string; price: number; free?: boolean }> = [],
    notes?: string,
  ) => {
    console.log("[v0] CartContext: addToCart called for dish:", dish.name, "quantity:", quantity)

    const basePrice = typeof dish.price === "number" && !isNaN(dish.price) ? dish.price : 0
    const variantPrice = variant && dish.variants ? dish.variants.find((v) => v.name === variant)?.price || 0 : 0
    const persosPrice = personalizations.reduce((sum, p) => {
      const price = typeof p.price === "number" && !isNaN(p.price) ? p.price : 0
      return sum + (p.free ? 0 : price)
    }, 0)
    const unitPrice = basePrice + variantPrice + persosPrice

    const cartItem: CartItem = {
      id: dish.id,
      name: dish.name,
      category: dish.category,
      variantName: variant,
      unitPrice,
      qty: quantity,
      persos: personalizations,
      img: Array.isArray(dish.images) ? dish.images[0] : dish.images.main,
      note: notes,
      dish: dish,
      quantity: quantity,
      notes: notes,
      personalizations: personalizations,
    }

    setCart((prev) => {
      console.log("[v0] CartContext: Current cart before adding:", prev.length, "items")

      const existingIndex = prev.findIndex(
        (item) =>
          item.id === dish.id &&
          item.variantName === variant &&
          JSON.stringify(item.persos) === JSON.stringify(personalizations) &&
          item.note === notes,
      )

      if (existingIndex >= 0) {
        console.log("[v0] CartContext: Item already exists at index:", existingIndex, "updating quantity")
        const updated = [...prev]
        updated[existingIndex].qty += quantity
        updated[existingIndex].quantity = updated[existingIndex].qty
        console.log("[v0] CartContext: Updated cart:", updated.length, "items")
        return updated
      } else {
        console.log("[v0] CartContext: Adding new item to cart")
        const newCart = [...prev, cartItem]
        console.log("[v0] CartContext: New cart:", newCart.length, "items")
        return newCart
      }
    })
  }

  const updateQuantity = (index: number, newQuantity: number) => {
    console.log("[v0] CartContext: updateQuantity called for index:", index, "new quantity:", newQuantity)

    if (newQuantity <= 0) {
      console.log("[v0] CartContext: Quantity is 0 or less, removing item")
      removeItem(index)
      return
    }

    setCart((prev) => {
      console.log("[v0] CartContext: Current cart before updating quantity:", prev.length, "items")
      const updated = [...prev]
      updated[index].qty = newQuantity
      console.log("[v0] CartContext: Updated cart:", updated.length, "items")
      return updated
    })
  }

  const removeItem = (index: number) => {
    console.log("[v0] CartContext: removeItem called for index:", index)

    setCart((prev) => {
      console.log("[v0] CartContext: Current cart before removing:", prev.length, "items")
      const updated = prev.filter((_, i) => i !== index)
      console.log("[v0] CartContext: Updated cart after removing:", updated.length, "items")
      return updated
    })
  }

  const clearCart = () => {
    console.log("[v0] CartContext: clearCart called")
    console.log("[v0] CartContext: Current cart before clearing:", cart.length, "items")
    console.log("[v0] CartContext: Current localStorage before clearing:", localStorage.getItem("restaurant-cart"))

    try {
      localStorage.removeItem("restaurant-cart")
      console.log("[v0] CartContext: localStorage cleared successfully")

      const verified = localStorage.getItem("restaurant-cart")
      console.log("[v0] CartContext: Verified localStorage after clearing:", verified)
    } catch (error) {
      console.error("[v0] CartContext: Error clearing localStorage:", error)
    }

    setCart([])
    console.log("[v0] CartContext: Cart state set to empty array")
  }

  const totalItems = cart.reduce((total, item) => {
    const qty = typeof item.qty === "number" && !isNaN(item.qty) ? item.qty : 0
    return total + qty
  }, 0)

  const subtotal = cart.reduce((total, item) => {
    const unitPrice = typeof item.unitPrice === "number" && !isNaN(item.unitPrice) ? item.unitPrice : 0
    const qty = typeof item.qty === "number" && !isNaN(item.qty) ? item.qty : 0
    return total + unitPrice * qty
  }, 0)

  const value: CartContextType = {
    cart,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    subtotal,
    setCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
