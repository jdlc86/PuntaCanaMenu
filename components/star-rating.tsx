"use client"

import { useState } from "react"
import { Star, WifiOff } from "lucide-react"
import { useTable } from "@/lib/table-context"
import { useOnlineStatus } from "@/hooks/use-online-status"
import { useI18n } from "@/lib/i18n"

interface StarRatingProps {
  onRating: (rating: number) => void
  onClose: () => void
  language?: "es" | "en" | "de" | "fr" | "zh"
}

export default function StarRating({ onRating, onClose, language = "es" }: StarRatingProps) {
  const { tableNumber } = useTable()
  const [hoveredStar, setHoveredStar] = useState(0)
  const [selectedStar, setSelectedStar] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showThanks, setShowThanks] = useState(false)
  const isOnline = useOnlineStatus()
  const { t } = useI18n(language)

  const handleStarClick = async (rating: number) => {
    if (isProcessing || !isOnline) return

    setSelectedStar(rating)
    setIsProcessing(true)

    try {
      const response = await fetch("/api/service-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "rate_service",
          tableNumber: tableNumber,
          language: language,
          rating: rating,
          timestamp: Date.now(),
        }),
      })

      if (response.ok) {
        console.log("[v0] Rating sent to server successfully:", rating)
      } else {
        console.error("[v0] Error response from server:", await response.text())
      }
    } catch (error) {
      console.error("[v0] Error sending rating to server:", error)
    }

    setShowThanks(true)

    setTimeout(() => {
      const googleReviewsUrl = "https://search.google.com/local/writereview?placeid=ChIJ-z91PXUmQg0R7PD6xLl9Gjo"
      window.open(googleReviewsUrl, "_blank")

      setTimeout(() => {
        onClose()
      }, 300)
    }, 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 shadow-xl max-w-sm w-full mx-4">
        {!showThanks ? (
          <>
            <h3 className="text-lg font-semibold text-center mb-2">{t("rateServiceTitle")}</h3>
            <p className="text-sm text-gray-600 text-center mb-4">{t("rateServiceDesc")}</p>
            {!isOnline && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
                <WifiOff className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                <p className="text-sm text-yellow-800">{t("rateServiceOffline")}</p>
              </div>
            )}
            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleStarClick(star)}
                  onMouseEnter={() => !isProcessing && isOnline && setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  disabled={isProcessing || !isOnline}
                  className={`p-1 transition-transform hover:scale-110 ${
                    isProcessing || !isOnline ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                  }`}
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= (hoveredStar || selectedStar) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
            >
              {t("rateServiceCancel")}
            </button>
          </>
        ) : (
          <div className="text-center">
            <div className="mb-4">
              <div className="flex justify-center gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-6 w-6 ${star <= selectedStar ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                  />
                ))}
              </div>
              <h3 className="text-xl font-semibold text-green-600 mb-2">{t("rateServiceThanks")}</h3>
              <p className="text-sm text-gray-600 mb-2">{t("rateServiceImportant")}</p>
              <p className="text-xs text-gray-500">{t("rateServiceRedirect")}</p>
            </div>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
