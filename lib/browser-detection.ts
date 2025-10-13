export interface BrowserInfo {
  name: string
  version: number
  isCompatible: boolean
  minVersion: number
  updateUrl: string
}

// Características críticas: Service Workers, Visual Viewport API, dvh units, CSS custom properties
const MIN_VERSIONS = {
  chrome: 108, // dvh support desde v108 (característica más restrictiva)
  edge: 108, // Basado en Chromium, dvh support desde v108
  safari: 15.4, // dvh support desde v15.4, Visual Viewport API, Service Workers
  firefox: 101, // dvh support desde v101, Service Workers estables
  samsung: 21, // dvh support desde v21 (basado en Chromium 108+)
  opera: 94, // dvh support desde v94 (basado en Chromium 108+)
}

const UPDATE_URLS = {
  chrome: "https://www.google.com/chrome/",
  edge: "https://www.microsoft.com/edge",
  safari: "https://support.apple.com/downloads/safari",
  firefox: "https://www.mozilla.org/firefox/new/",
  samsung: "https://play.google.com/store/apps/details?id=com.sec.android.app.sbrowser",
  opera: "https://www.opera.com/download",
}

export function detectBrowser(): BrowserInfo | null {
  if (typeof window === "undefined") return null

  const userAgent = navigator.userAgent
  let browserName = "unknown"
  let version = 0

  const isIOS = /iPhone|iPad|iPod/i.test(userAgent)

  if (isIOS) {
    // Por lo tanto, la compatibilidad se basa en la versión de Safari/iOS, no en la versión del navegador específico

    // Extraer versión de iOS
    const iosMatch = userAgent.match(/OS (\d+)_(\d+)/)
    const iosMajor = iosMatch ? Number.parseInt(iosMatch[1]) : 0
    const iosMinor = iosMatch ? Number.parseInt(iosMatch[2]) : 0

    // La versión de Safari en iOS corresponde a la versión de iOS
    // iOS 15.4 = Safari 15.4, iOS 16.0 = Safari 16.0, etc.
    const safariVersion = iosMajor + iosMinor / 10

    // Detectar qué navegador específico es en iOS (para mostrar el nombre correcto)
    if (/CriOS/i.test(userAgent)) {
      browserName = "chrome"
    } else if (/FxiOS/i.test(userAgent)) {
      browserName = "firefox"
    } else if (/EdgiOS/i.test(userAgent)) {
      browserName = "edge"
    } else {
      browserName = "safari"
    }

    // porque todos usan el mismo motor WebKit
    version = safariVersion
    const minVersion = MIN_VERSIONS.safari // Siempre usar Safari como referencia en iOS
    const isCompatible = version >= minVersion

    console.log("[v0] iOS Browser Detection:", {
      browserName,
      version,
      iosMajor,
      iosMinor,
      minVersion,
      isCompatible,
      userAgent,
    })

    return {
      name: browserName,
      version,
      isCompatible,
      minVersion,
      updateUrl: UPDATE_URLS.safari, // En iOS, siempre redirigir a actualizar iOS/Safari
    }
  }
  // Samsung Internet
  else if (/SamsungBrowser/i.test(userAgent)) {
    browserName = "samsung"
    const match = userAgent.match(/SamsungBrowser\/(\d+)/)
    version = match ? Number.parseInt(match[1]) : 0
  }
  // Edge (debe ir antes de Chrome porque incluye "Chrome" en el UA)
  else if (/Edg/i.test(userAgent)) {
    browserName = "edge"
    const match = userAgent.match(/Edg\/(\d+)/)
    version = match ? Number.parseInt(match[1]) : 0
  }
  // Chrome
  else if (/Chrome/i.test(userAgent) && !/Edg/i.test(userAgent)) {
    browserName = "chrome"
    const match = userAgent.match(/Chrome\/(\d+)/)
    version = match ? Number.parseInt(match[1]) : 0
  }
  // Safari
  else if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent)) {
    browserName = "safari"
    const match = userAgent.match(/Version\/(\d+\.\d+)/)
    version = match ? Number.parseFloat(match[1]) : 0
  }
  // Firefox
  else if (/Firefox/i.test(userAgent)) {
    browserName = "firefox"
    const match = userAgent.match(/Firefox\/(\d+)/)
    version = match ? Number.parseInt(match[1]) : 0
  }
  // Opera
  else if (/OPR/i.test(userAgent)) {
    browserName = "opera"
    const match = userAgent.match(/OPR\/(\d+)/)
    version = match ? Number.parseInt(match[1]) : 0
  }

  if (browserName === "unknown") return null

  const minVersion = MIN_VERSIONS[browserName as keyof typeof MIN_VERSIONS] || 0
  const isCompatible = version >= minVersion

  return {
    name: browserName,
    version,
    isCompatible,
    minVersion,
    updateUrl: UPDATE_URLS[browserName as keyof typeof UPDATE_URLS] || "",
  }
}

export function getBrowserDisplayName(browserName: string): string {
  const names: Record<string, string> = {
    chrome: "Google Chrome",
    edge: "Microsoft Edge",
    safari: "Safari",
    firefox: "Mozilla Firefox",
    samsung: "Samsung Internet",
    opera: "Opera",
  }
  return names[browserName] || browserName
}
