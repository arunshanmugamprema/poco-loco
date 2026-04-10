'use client'
// src/components/layout/CurrencyDetector.tsx
import { useEffect } from 'react'
import { detectCurrency } from '@/lib/utils/currency'
import { useCurrencyStore } from '@/store'

export default function CurrencyDetector() {
  const setCurrency = useCurrencyStore(s => s.setCurrency)

  useEffect(() => {
    // Only auto-detect if no preference stored
    const stored = localStorage.getItem('th-currency')
    if (!stored || stored === '{}') {
      detectCurrency().then(setCurrency)
    }
  }, [setCurrency])

  return null
}
