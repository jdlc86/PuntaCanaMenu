"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Download } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export default function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // Check if PWA is enabled via environment variable
    const pwaEnabled = process.env.NEXT_PUBLIC_PWA_ENABLED === "true"
    console.log("[v0] PWAInstaller: PWA enabled:", pwaEnabled)
    if (!pwaEnabled) return

    // Check if already installed
    const isInStandaloneMode = window.matchMedia("(display-mode: standalone)").matches
    setIsStandalone(isInStandaloneMode)

    // Check if iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    // Don't show prompt if already installed
    if (isInStandaloneMode) return

    const visitCount = Number.parseInt(localStorage.getItem("pwa-visit-count") || "0")
    const dismissed = localStorage.getItem("pwa-install-dismissed")
    const neverShow = localStorage.getItem("pwa-never-show") === "true"
    const dismissCount = Number.parseInt(localStorage.getItem("pwa-dismiss-count") || "0")

    // Never show again if user selected that option
    if (neverShow) return

    // Increment visit count
    localStorage.setItem("pwa-visit-count", (visitCount + 1).toString())

    // Check if dismissed recently (within 7 days)
    if (dismissed) {
      const dismissedTime = Number.parseInt(dismissed)
      const sevenDays = 7 * 24 * 60 * 60 * 1000
      if (Date.now() - dismissedTime < sevenDays) {
        return
      }
    }

    // Show prompt only after 3 visits
    if (visitCount + 1 < 3) return

    // Listen for beforeinstallprompt event (Android/Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    // For iOS, show prompt if not installed
    if (iOS && !isInStandaloneMode) {
      setShowInstallPrompt(true)
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === "accepted") {
      console.log("[PWA] User accepted the install prompt")
      // Reset visit count and dismiss count on successful install
      localStorage.removeItem("pwa-visit-count")
      localStorage.removeItem("pwa-dismiss-count")
      localStorage.removeItem("pwa-install-dismissed")
    } else {
      console.log("[PWA] User dismissed the install prompt")
      handleDismiss()
    }

    setDeferredPrompt(null)
    setShowInstallPrompt(false)
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
    const dismissCount = Number.parseInt(localStorage.getItem("pwa-dismiss-count") || "0")
    localStorage.setItem("pwa-dismiss-count", (dismissCount + 1).toString())
    localStorage.setItem("pwa-install-dismissed", Date.now().toString())
  }

  const handleNeverShow = () => {
    setShowInstallPrompt(false)
    localStorage.setItem("pwa-never-show", "true")
    localStorage.removeItem("pwa-visit-count")
    localStorage.removeItem("pwa-dismiss-count")
    localStorage.removeItem("pwa-install-dismissed")
  }

  if (!showInstallPrompt || isStandalone) return null

  const dismissCount = Number.parseInt(localStorage.getItem("pwa-dismiss-count") || "0")

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4">
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <Download className="h-6 w-6 text-black" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sm mb-1">
              {dismissCount === 0 && "Install App"}
              {dismissCount === 1 && "Quick Access to Our App"}
              {dismissCount >= 2 && "Last Chance to Install"}
            </h3>
            {isIOS ? (
              <div className="text-xs text-gray-600 space-y-2">
                <p>
                  {dismissCount === 0 && "Install this app on your iPhone:"}
                  {dismissCount === 1 && "Get faster access with our app:"}
                  {dismissCount >= 2 && "One-tap access to your favorite restaurant:"}
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Tap the Share button</li>
                  <li>Scroll down and tap "Add to Home Screen"</li>
                  <li>Tap "Add" in the top right</li>
                </ol>
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-600 mb-3">
                  {dismissCount === 0 &&
                    "Install our app for a better experience with offline access and faster loading."}
                  {dismissCount === 1 && "Get instant access, offline mode, and faster performance."}
                  {dismissCount >= 2 && "One-tap access to order your favorite dishes anytime."}
                </p>
                <div className="space-y-2">
                  <Button onClick={handleInstallClick} size="sm" className="w-full">
                    Install Now
                  </Button>
                  {dismissCount >= 2 && (
                    <Button
                      onClick={handleNeverShow}
                      size="sm"
                      variant="outline"
                      className="w-full text-xs bg-transparent"
                    >
                      Don't show again
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
