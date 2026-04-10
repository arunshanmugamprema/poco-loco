// src/app/(store)/checkout/success/page.tsx
import { Suspense } from 'react'
import CheckoutSuccessClient from '@/components/checkout/CheckoutSuccessClient'

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-20 h-20 bg-brand-100 dark:bg-brand-800 rounded-full animate-pulse mx-auto" />
      </div>
    }>
      <CheckoutSuccessClient />
    </Suspense>
  )
}
