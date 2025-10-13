/**
 * Helper script para generar URLs de QR con qrID de alta entropía
 *
 * Este script genera URLs simples con solo el parámetro qrID (128 bits).
 * La información de la mesa (table_number, status) se obtiene de la base de datos.
 * El order_type se determina por el nombre de la mesa:
 *   - "Mesa: ONLINE" → order_type = "O"
 *   - "Mesa: CAMARERO" → order_type = "C"
 *   - Cualquier otro nombre → order_type = "R"
 *
 * Arquitectura: Subdominios por restaurante
 * - Cada restaurante es un proyecto separado en Vercel con su propio dominio
 * - Ejemplo Punta Cana: https://puntacana.allaiso.com/menu/r?qrID=...
 * - Ejemplo Madrid: https://madrid.allaiso.com/menu/r?qrID=...
 * - El dominio identifica el restaurante (no se necesita slug en la ruta)
 *
 * Ventajas:
 * - ✅ Los QRs impresos son PERMANENTES y nunca expiran
 * - ✅ URL visible y simple (no codificada)
 * - ✅ qrID de 128 bits (alta entropía) previene QRs falsos
 * - ✅ La fuente de verdad es la base de datos
 * - ✅ El token JWT se genera fresco en cada escaneo
 * - ✅ Cada restaurante tiene su propio dominio profesional
 * - ✅ Código reutilizable (solo cambia APP_URL por proyecto)
 *
 * Uso:
 *   node scripts/generate-qr-url.ts <table_number>
 *
 * Ejemplos:
 *   node scripts/generate-qr-url.ts "Mesa: 5"
 *   node scripts/generate-qr-url.ts "Mesa: ONLINE"
 *   node scripts/generate-qr-url.ts "Mesa: CAMARERO"
 */

import { randomBytes } from "crypto"

// Example: https://puntacana.allaiso.com or https://madrid.allaiso.com
const API_BASE_URL = process.env.APP_URL || "https://puntacana.allaiso.com"

/**
 * Genera un qrID único de 128 bits (32 caracteres hexadecimales)
 * Este ID debe guardarse en la base de datos (tabla tables, columna qr_id)
 */
export function generateQRId(): string {
  // Genera 128 bits = 16 bytes = 32 caracteres hex
  return randomBytes(16).toString("hex")
}

/**
 * Crea una URL permanente para código QR (solo con qrID)
 *
 * @param qrId - ID único del QR de 128 bits
 * @returns URL permanente para el código QR
 */
export function createQRUrl(qrId: string): string {
  const qrUrl = new URL(`${API_BASE_URL}/menu/r`)
  qrUrl.searchParams.set("qrID", qrId)
  return qrUrl.toString()
}

/**
 * Determina el order_type basándose en el table_number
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
 * Guarda el qrID en la base de datos (implementación de ejemplo)
 * IMPORTANTE: Debes implementar esta función según tu configuración de Supabase
 */
async function saveQRIdToDatabase(tableNumber: string, qrId: string): Promise<void> {
  const orderType = getOrderTypeFromTableNumber(tableNumber)

  console.log(`\n⚠️  IMPORTANTE: Guarda este qrID en la base de datos:`)
  console.log(`   UPDATE tables`)
  console.log(`   SET qr_id = '${qrId}',`)
  console.log(`       status = 'available'`)
  console.log(`   WHERE table_number = '${tableNumber}';`)
  console.log(`\n📋 Información:`)
  console.log(`   Mesa: ${tableNumber}`)
  console.log(
    `   Order Type: ${orderType} (${orderType === "O" ? "Online/Takeaway" : orderType === "C" ? "Counter/Staff" : "Restaurant/Dine-in"})`,
  )
  console.log(`   qrID: ${qrId}`)
  console.log(`   Dominio: ${API_BASE_URL}`)
  console.log(`   Redirige a: ${API_BASE_URL}/?token=...`)
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const tableNumber = process.argv[2]

  if (!tableNumber) {
    console.error("❌ Error: Debes proporcionar el nombre de la mesa")
    console.log("\nUso:")
    console.log('  node scripts/generate-qr-url.ts "<table_number>"')
    console.log("\nEjemplos:")
    console.log('  node scripts/generate-qr-url.ts "Mesa: 5"         # Mesa 5, dine-in (R)')
    console.log('  node scripts/generate-qr-url.ts "Mesa: ONLINE"    # Online/Takeaway (O)')
    console.log('  node scripts/generate-qr-url.ts "Mesa: CAMARERO"  # Counter/Staff (C)')
    console.log("\nConvención de nombres:")
    console.log('  "Mesa: ONLINE"    → order_type = "O" (Online/Takeaway)')
    console.log('  "Mesa: CAMARERO"  → order_type = "C" (Counter/Staff)')
    console.log('  Cualquier otro    → order_type = "R" (Restaurant/Dine-in)')
    console.log("\n🔐 Seguridad con qrID de 128 bits:")
    console.log("  El qrID es un identificador único de alta entropía (128 bits).")
    console.log("  Previene QRs falsos y valida la autenticidad del QR.")
    console.log("  Debe guardarse en la base de datos (tabla tables, columna qr_id).")
    console.log("\n📊 Fuente de verdad:")
    console.log("  La base de datos es la fuente de verdad.")
    console.log("  El edge consulta la BD con qrID para obtener table_number y status.")
    console.log("  El order_type se determina automáticamente del table_number.")
    console.log("\n⏰ QR Permanente:")
    console.log("  Este QR NUNCA EXPIRA.")
    console.log("  El token JWT se genera automáticamente cuando el cliente escanea el QR.")
    process.exit(1)
  }

  console.log(`\n🔄 Generando URL de QR permanente para "${tableNumber}"...`)

  try {
    // Generar qrID de 128 bits
    const qrId = generateQRId()
    console.log(`   qrID (128 bits): ${qrId}`)

    // Generar URL permanente (solo con qrID)
    const url = createQRUrl(qrId)

    const orderType = getOrderTypeFromTableNumber(tableNumber)

    console.log("\n✅ URL generada exitosamente:\n")
    console.log(url)
    console.log("\n📱 Usa esta URL para generar el código QR impreso")
    console.log("⏰ Este QR es PERMANENTE y NUNCA EXPIRA")
    console.log("🔓 La URL es VISIBLE (no codificada)")
    console.log("🔐 El qrID de 128 bits previene QRs falsos")
    console.log("📊 La fuente de verdad es la base de datos")
    console.log(`🍽️  Order Type: ${orderType} (determinado automáticamente del nombre de mesa)`)
    console.log(`🏢 Dominio: ${API_BASE_URL} (de variable de entorno APP_URL)`)
    console.log(`🔄 Redirige a: ${API_BASE_URL}/?token=...`)

    // Intentar guardar en base de datos (o mostrar instrucciones)
    await saveQRIdToDatabase(tableNumber, qrId)

    console.log("\n📋 Flujo de escaneo:")
    console.log("  1. Cliente escanea QR")
    console.log("  2. Edge recibe: qrID=" + qrId)
    console.log("  3. Edge consulta BD: SELECT table_number, status FROM tables WHERE qr_id='" + qrId + "'")
    console.log("  4. Edge valida:")
    console.log("     - Mesa existe")
    console.log("     - status = 'available'")
    console.log("  5. Edge determina order_type del table_number:")
    console.log(`     - "${tableNumber}" → order_type = "${orderType}"`)
    console.log("  6. Edge genera token JWT fresco con:")
    console.log("     - table_id (de la BD)")
    console.log("     - order_type (determinado del table_number)")
    console.log("     - iat (actual)")
    console.log("     - exp (actual + TOKEN_TTL_SECONDS)")
    console.log("  7. Redirige 302 a: " + API_BASE_URL + "/?token=eyJ...")
    console.log("  8. App muestra menú")
  } catch (error) {
    console.error("❌ Error:", error instanceof Error ? error.message : error)
    process.exit(1)
  }
}
