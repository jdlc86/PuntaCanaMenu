"use client"

import { useEffect } from "react"

/**
 * Hook to handle iOS keyboard appearance and adjust bottom bars accordingly
 * Uses the Visual Viewport API to detect when the keyboard appears
 */
export function useIOSKeyboardFix(selector = ".bottom-bar") {
  useEffect(() => {
    // Only run on client side and if Visual Viewport API is available
    if (typeof window === "undefined" || !window.visualViewport) {
      return
    }

    const handleResize = () => {
      const bars = document.querySelectorAll<HTMLElement>(selector)

      if (bars.length === 0) return

      // Calculate how much the viewport has been reduced by the keyboard
      const overlap = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop)

      // Move the bottom bars up by the overlap amount
      bars.forEach((bar) => {
        bar.style.transform = `translateY(-${overlap}px)`
      })
    }

    // Listen for viewport resize events (triggered when keyboard appears/disappears)
    window.visualViewport.addEventListener("resize", handleResize)
    window.visualViewport.addEventListener("scroll", handleResize)

    // Cleanup
    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", handleResize)
        window.visualViewport.removeEventListener("scroll", handleResize)
      }
    }
  }, [selector])
}
