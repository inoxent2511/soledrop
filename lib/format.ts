import type { CurrencyCode } from "@/server/shared/money"

const MINOR_UNITS: Record<CurrencyCode, number> = { PKR: 100, USD: 100, AED: 100, GBP: 100 }

/** Local symbols the product page uses for its headline price ("Rs. 14,999"); other currencies keep their code. */
const SYMBOLS: Partial<Record<CurrencyCode, string>> = { PKR: "Rs." }

/**
 * Formats minor units for display with the local rupee prefix ("Rs. 28,999").
 * Other currencies keep their ISO code. Fractions only appear when the amount has them.
 */
export function formatPrice(amount: number, currency: CurrencyCode = "PKR", { symbol = true }: { symbol?: boolean } = {}): string {
  const major = amount / MINOR_UNITS[currency]
  const digits = Number.isInteger(major) ? 0 : 2
  const prefix = symbol ? (SYMBOLS[currency] ?? currency) : currency
  return `${prefix} ${major.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

/** "12 Nov 2026" — dates on orders and the account area. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" })
}

/** Keep the brand visible without repeating it when it is already part of the product title. */
export function formatProductName(brand: string, title: string): string {
  const name = title.trim()
  const label = brand.trim()
  if (!label) return name
  const titleWords = name.split(/\s+/)
  const brandWords = label.split(/\s+/)
  return brandWords.every((word, index) => word.toLowerCase() === titleWords[index]?.toLowerCase())
    ? name
    : `${label} ${name}`
}

/** Condition grade slug → label, as the Condition Guide writes it ("very-good" → "Very Good"). */
export function conditionLabel(grade: string): string {
  // Older order snapshots retain their original grade value in storage.
  if (grade === "like-new") return "Premium"
  return grade
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}
