"use client"

import { useEffect, useState } from "react"
import { detectBrowser, getBrowserDisplayName, type BrowserInfo } from "@/lib/browser-detection"
import { AlertTriangle, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useI18n } from "@/lib/i18n"

export function BrowserCompatibilityCheck() {
  const [browserInfo, setBrowserInfo] = useState<BrowserInfo | null>(null)
  const { t: tEs } = useI18n("es")
  const { t: tEn } = useI18n("en")

  useEffect(() => {
    console.log("[v0] BrowserCompatibilityCheck: Component mounted")
    const info = detectBrowser()
    console.log("[v0] BrowserCompatibilityCheck: Detected browser:", info)
    setBrowserInfo(info)

    if (info && !info.isCompatible) {
      console.log("[v0] BrowserCompatibilityCheck: Browser is INCOMPATIBLE")
    } else if (info) {
      console.log("[v0] BrowserCompatibilityCheck: Browser is compatible ✅")
    }
  }, [])

  if (!browserInfo || browserInfo.isCompatible) {
    if (!browserInfo) {
      console.log("[v0] BrowserCompatibilityCheck: Not rendering - no browser info yet")
    } else if (browserInfo.isCompatible) {
      console.log("[v0] BrowserCompatibilityCheck: Not rendering - browser is compatible")
    }
    return null
  }

  console.log("[v0] BrowserCompatibilityCheck: RENDERING WARNING MODAL")

  const handleUpdate = () => {
    console.log("[v0] BrowserCompatibilityCheck: User clicked update button, opening:", browserInfo.updateUrl)
    window.open(browserInfo.updateUrl, "_blank")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <Card className="max-w-md w-full p-6 space-y-6">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-16 w-16 text-yellow-500" />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">{tEs("browserOutdated")}</h2>
              <p className="text-base text-muted-foreground">{tEs("browserOutdatedDesc")}</p>
              <p className="text-sm text-muted-foreground">{tEs("browserOutdatedAction")}</p>
            </div>
            <div className="border-t border-gray-200 my-3" />
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">{tEn("browserOutdated")}</h2>
              <p className="text-base text-muted-foreground">{tEn("browserOutdatedDesc")}</p>
              <p className="text-sm text-muted-foreground">{tEn("browserOutdatedAction")}</p>
            </div>
          </div>
        </div>
        <Button onClick={handleUpdate} className="w-full" size="lg">
          <ExternalLink className="h-4 w-4 mr-2" />
          {tEs("updateBrowser")} / {tEn("updateBrowser")}
        </Button>
        <div className="text-xs text-center text-muted-foreground space-y-1">
          <p>
            {tEs("currentVersion")}: {getBrowserDisplayName(browserInfo.name)} {browserInfo.version}
          </p>
          <p>
            {tEs("requiredVersion")}: {browserInfo.minVersion} {tEs("orHigher")}
          </p>
          <div className="border-t border-gray-200 my-2" />
          <p>
            {tEn("currentVersion")}: {getBrowserDisplayName(browserInfo.name)} {browserInfo.version}
          </p>
          <p>
            {tEn("requiredVersion")}: {browserInfo.minVersion} {tEn("orHigher")}
          </p>
        </div>
      </Card>
    </div>
  )
}
