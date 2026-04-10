'use client'
// src/components/product/ProductSortBar.tsx
import { useRouter, usePathname, useSearchParams } from 'next/navigation'

const OPTIONS = [
  { value: 'newest',     label: 'Newest' },
  { value: 'popular',    label: 'Most Popular' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
]

export default function ProductSortBar({ total, current }: { total: number; current?: string }) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  function setSort(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', value)
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-brand-500">{total} results</p>
      <div className="flex items-center gap-2">
        <label className="text-xs text-brand-400 hidden sm:block">Sort:</label>
        <select
          value={current ?? 'newest'}
          onChange={e => setSort(e.target.value)}
          className="border border-black/15 dark:border-white/15 bg-transparent text-sm px-3 py-1.5
                     outline-none focus:border-brand-900 dark:focus:border-white transition"
        >
          {OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
