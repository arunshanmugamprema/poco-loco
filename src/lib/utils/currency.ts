// src/lib/utils/currency.ts
import type { Currency, CurrencyConfig } from '@/types'

// Approximate INR/USD rate — in production, fetch from an FX API
const USD_TO_INR = 83.5

export const CURRENCIES: Record<Currency, CurrencyConfig> = {
  USD: {
    code:    'USD',
    symbol:  '$',
    locale:  'en-US',
    convert: (usd) => usd,
  },
  INR: {
    code:    'INR',
    symbol:  '₹',
    locale:  'en-IN',
    convert: (usd, inrOverride) => inrOverride ?? Math.round(usd * USD_TO_INR),
  },
}

/**
 * Format a price for display.
 * @example formatPrice(48, 'USD') → "$48.00"
 * @example formatPrice(3999, 'INR') → "₹3,999"
 */
export function formatPrice(amount: number, currency: Currency = 'USD'): string {
  const config = CURRENCIES[currency]
  return new Intl.NumberFormat(config.locale, {
    style:    'currency',
    currency: config.code,
    minimumFractionDigits: currency === 'INR' ? 0 : 2,
    maximumFractionDigits: currency === 'INR' ? 0 : 2,
  }).format(amount)
}

/**
 * Convert USD price to target currency amount.
 */
export function convertPrice(
  usdPrice: number,
  currency: Currency,
  inrOverride?: number | null
): number {
  return CURRENCIES[currency].convert(usdPrice, inrOverride)
}

/**
 * Detect currency from browser locale / IP.
 * Called client-side on mount.
 */
export async function detectCurrency(): Promise<Currency> {
  try {
    // Check browser locale first
    const locale = navigator.language
    if (locale.includes('IN') || locale === 'hi') return 'INR'

    // Fallback: IP geolocation (no API key needed for basic use)
    const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(2000) })
    const geo = await res.json()
    if (geo.country_code === 'IN') return 'INR'
  } catch {
    // Silently fall back to default
  }
  return 'USD'
}

/**
 * Calculate shipping cost based on order total and currency.
 */
export function calcShipping(subtotal: number, currency: Currency): number {
  if (currency === 'INR') {
    return subtotal >= 2999 ? 0 : 99
  }
  return subtotal >= 75 ? 0 : 5.99
}

/**
 * Calculate tax (simplified — 8% for US, 18% GST for India).
 */
export function calcTax(subtotal: number, currency: Currency): number {
  const rate = currency === 'INR' ? 0.18 : 0.08
  return Math.round(subtotal * rate * 100) / 100
}
