import type React from "react"
import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { CartProvider } from "@/lib/cart-context"
import { TableProvider } from "@/lib/table-context"
import { RestaurantConfigProvider } from "@/lib/restaurant-config-context"
import { ThemeProvider } from "next-themes"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"
import OfflineIndicator from "@/components/offline-indicator"
import { BrowserCompatibilityCheck } from "@/components/browser-compatibility-check"
import PWAInstaller from "@/components/pwa-installer"
import PWAUpdatePrompt from "@/components/pwa-update-prompt"
import "./globals.css"

const pwaEnabled = process.env.NEXT_PUBLIC_PWA_ENABLED === "true"

export const metadata: Metadata = {
  title: "Restaurant Menu",
  description: "Digital restaurant menu with table ordering",
  generator: "v0.app",
  ...(pwaEnabled && {
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Restaurant Menu",
    },
    icons: {
      icon: "/icon-192.png",
      apple: "/icon-192.png",
    },
  }),
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body>
        <BrowserCompatibilityCheck />
        <RestaurantConfigProvider>
          <TableProvider>
            <CartProvider>
              <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
                <Suspense fallback={null}>
                  <OfflineIndicator />
                  {children}
                  <Toaster />
                  {pwaEnabled && <PWAInstaller />}
                  {pwaEnabled && <PWAUpdatePrompt />}
                </Suspense>
              </ThemeProvider>
            </CartProvider>
          </TableProvider>
        </RestaurantConfigProvider>
        <Analytics />
      </body>
    </html>
  )
}
