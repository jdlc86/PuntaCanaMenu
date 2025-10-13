import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { signTableToken } from "@/lib/edge-jwt"
import { getTranslations } from "@/lib/i18n"

export const runtime = "edge"

/**
 * Determina el order_type basándose en el table_number
 *
 * Convención:
 * - "Mesa: ONLINE" → order_type = "O" (Online/Takeaway)
 * - "Mesa: CAMARERO" → order_type = "C" (Counter/Staff)
 * - Cualquier otro nombre → order_type = "R" (Restaurant/Dine-in)
 */
function getOrderTypeFromTableNumber(tableNumber: string): "R" | "O" | "C" {
  const normalized = tableNumber.trim().toUpperCase()

  if (normalized === "MESA: ONLINE") {
    return "O"
  }

  if (normalized === "MESA: CAMARERO") {
    return "C"
  }

  return "R"
}

/**
 * QR Code Redirect Route - Validates table and generates fresh JWT token
 *
 * This route receives only a qrID parameter, queries the database to get
 * table information, validates the table is available, and generates a
 * fresh JWT token with current iat and exp.
 *
 * Architecture: Subdomain-based multi-restaurant
 * - Each restaurant is a separate Vercel project with its own domain
 * - QR URL: https://puntacana.allaiso.com/menu/r?qrID=...
 * - Redirects to: https://puntacana.allaiso.com/?token=...
 * - No RESTAURANT_SLUG needed in routes (domain identifies restaurant)
 *
 * Flow:
 * 1. Receive qrID from query params
 * 2. Query database: SELECT * FROM tables WHERE qr_id = qrID
 * 3. Validate table exists and status = 'available'
 * 4. Determine order_type from table_number (ONLINE→O, CAMARERO→C, others→R)
 * 5. Generate fresh JWT token with table_number and order_type
 * 6. Redirect to app root with token
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const qrID = searchParams.get("qrID")

  // Get preferred language from Accept-Language header
  const acceptLanguage = request.headers.get("accept-language") || "en"
  const preferredLang = acceptLanguage.split(",")[0].split("-")[0] as "en" | "es" | "fr"
  const t = getTranslations(preferredLang)

  // Validate qrID parameter
  if (!qrID) {
    return new NextResponse(generateErrorPage(t.qrMissing, t.qrMissingDesc, preferredLang), {
      status: 400,
      headers: { "content-type": "text/html; charset=utf-8" },
    })
  }

  // Validate environment variables (server-side only)
  const jwtSecret = process.env.JWT_SECRET
  const appUrl = process.env.APP_URL
  const ttlSeconds = Number.parseInt(process.env.TOKEN_TTL_SECONDS || "86400", 10)

  if (!jwtSecret) {
    console.error("[v0] JWT_SECRET not configured")
    return new NextResponse(generateErrorPage(t.configError, t.configErrorDesc, preferredLang), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    })
  }

  if (!appUrl) {
    console.error("[v0] APP_URL not configured")
    return new NextResponse(generateErrorPage(t.configError, t.configErrorDesc, preferredLang), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    })
  }

  try {
    const supabase = await createClient()
    const { data: table, error } = await supabase
      .from("tables")
      .select("table_number, status")
      .eq("qr_id", qrID)
      .single()

    // Handle table not found
    if (error || !table) {
      console.error("[v0] Table not found for qrID:", qrID, error)
      return new NextResponse(generateErrorPage(t.tableNotFound, t.tableNotFoundDesc, preferredLang), {
        status: 404,
        headers: { "content-type": "text/html; charset=utf-8" },
      })
    }

    // Validate table is available
    if (table.status !== "available") {
      console.error("[v0] Table not available:", table.table_number, "status:", table.status)
      return new NextResponse(
        generateErrorPage(
          t.tableNotAvailable,
          t.tableNotAvailableDesc.replace("{status}", table.status),
          preferredLang,
        ),
        {
          status: 403,
          headers: { "content-type": "text/html; charset=utf-8" },
        },
      )
    }

    const orderType = getOrderTypeFromTableNumber(table.table_number)

    // Generate fresh JWT token with table information
    const { token } = await signTableToken(
      {
        JWT_SECRET: jwtSecret,
        TOKEN_TTL_SECONDS: ttlSeconds.toString(),
      },
      table.table_number,
      orderType,
      ttlSeconds,
    )

    const redirectUrl = new URL(appUrl)
    redirectUrl.searchParams.set("token", token)

    console.log("[v0] QR Redirect: Redirecting to:", redirectUrl.toString())

    return NextResponse.redirect(redirectUrl.toString(), 302)
  } catch (error) {
    console.error("[v0] Error processing QR:", error)
    return new NextResponse(
      generateErrorPage(t.systemError, error instanceof Error ? error.message : t.systemErrorDesc, preferredLang),
      {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      },
    )
  }
}

/**
 * Generates a multilingual error page matching the app's "NO AUTORIZADO" style
 */
function generateErrorPage(title: string, description: string, lang: string): string {
  const t = getTranslations(lang as "en" | "es" | "fr")

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            border: 'hsl(var(--border))',
            background: 'hsl(var(--background))',
            foreground: 'hsl(var(--foreground))',
            card: 'hsl(var(--card))',
            'card-foreground': 'hsl(var(--card-foreground))',
            destructive: 'hsl(var(--destructive))',
            'destructive-foreground': 'hsl(var(--destructive-foreground))',
            muted: 'hsl(var(--muted))',
            'muted-foreground': 'hsl(var(--muted-foreground))',
          }
        }
      }
    }
  </script>
  <style>
    :root {
      --background: 0 0% 100%;
      --foreground: 240 10% 3.9%;
      --card: 0 0% 100%;
      --card-foreground: 240 10% 3.9%;
      --border: 240 5.9% 90%;
      --destructive: 0 84.2% 60.2%;
      --destructive-foreground: 0 0% 98%;
      --muted: 240 4.8% 95.9%;
      --muted-foreground: 240 3.8% 46.1%;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --background: 240 10% 3.9%;
        --foreground: 0 0% 98%;
        --card: 240 10% 3.9%;
        --card-foreground: 0 0% 98%;
        --border: 240 3.7% 15.9%;
        --destructive: 0 62.8% 30.6%;
        --destructive-foreground: 0 0% 98%;
        --muted: 240 3.7% 15.9%;
        --muted-foreground: 240 5% 64.9%;
      }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }
  </style>
</head>
<body class="min-h-screen bg-background flex items-center justify-center p-4">
  <div class="max-w-md w-full bg-card border border-destructive rounded-lg p-6 text-center space-y-4">
    <div class="flex justify-center">
      <div class="bg-destructive/10 rounded-full p-4">
        <svg class="h-12 w-12 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
    </div>
    <h2 class="text-2xl font-bold text-foreground">${title}</h2>
    <p class="text-muted-foreground">${description}</p>
    <div class="pt-4 space-y-2 text-sm text-muted-foreground">
      <p>${t.qrErrorInstructions}:</p>
      <ul class="list-disc list-inside text-left space-y-1">
        <li>${t.qrErrorScanAgain}</li>
        <li>${t.qrErrorAskStaff}</li>
        <li>${t.qrErrorCheckLink}</li>
      </ul>
    </div>
    <button onclick="window.location.reload()" class="mt-4 inline-flex items-center justify-center rounded-md text-sm font-medium border border-border bg-background hover:bg-muted hover:text-foreground h-10 px-4 py-2 transition-colors">
      ${t.qrErrorRetry}
    </button>
  </div>
</body>
</html>`
}
