"use client"

import { useEffect, useState } from "react"

export default function PWAUpdatePrompt() {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false)
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null)

  useEffect(() => {
    const pwaEnabled = process.env.NEXT_PUBLIC_PWA_ENABLED === "true"
    console.log("[v0] PWAUpdatePrompt: PWA enabled:", pwaEnabled)
    if (!pwaEnabled) return

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      // Check for updates every 60 seconds
      const checkForUpdates = () => {
        navigator.serviceWorker.ready.then((registration) => {
          registration.update()
        })
      }

      const updateInterval = setInterval(checkForUpdates, 60000)

      // Listen for new service worker
      navigator.serviceWorker.ready.then((registration) => {
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing

          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                // New service worker available
                console.log("[PWA] New version available")
                setWaitingWorker(newWorker)

                // Auto-update silently after 5 seconds
                setTimeout(() => {
                  handleUpdate()
                }, 5000)
              }
            })
          }
        })
      })

      return () => {
        clearInterval(updateInterval)
      }
    }
  }, [])

  const handleUpdate = () => {
    if (waitingWorker) {
      // Tell the waiting service worker to skip waiting
      waitingWorker.postMessage({ type: "SKIP_WAITING" })

      // Reload the page to activate the new service worker
      window.location.reload()
    }
  }

  // Silent update - no UI shown
  return null
}
