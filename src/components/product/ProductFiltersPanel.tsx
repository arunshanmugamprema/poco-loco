'use client'
// src/components/product/ProductFiltersPanel.tsx
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  categories: string[]
  colors:     { name: string; hex: string }[]
  sizes:      string[]
  current:    { category?: string; colors?: string; sizes?: string; minPrice?: string; maxPrice?: string }
}

export default function ProductFiltersPanel({ categories, colors, sizes, current }: Props) {
  const router      = useRouter()
  const pathname    = usePathname()
  const searchParams = useSearchParams()

  const push = useCallback((key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }, [pathname, router, searchParams])

  const toggleList = useCallback((key: string, item: string) => {
    const current = searchParams.get(key)?.split(',').filter(Boolean) ?? []
    const next = current.includes(item)
      ? current.filter(c => c !== item)
      : [...current, item]
    push(key, next.length ? next.join(',') : null)
  }, [push, searchParams])

  const activeColors = searchParams.get('colors')?.split(',').filter(Boolean) ?? []
  const activeSizes  = searchParams.get('sizes')?.split(',').filter(Boolean)  ?? []

  return (
    <div className="space-y-8 text-sm">
      {/* Clear all */}
      {searchParams.toString() && (
        <button onClick={() => router.push(pathname)}
          className="text-xs text-accent underline underline-offset-2">
          Clear all filters
        </button>
      )}

      {/* Category */}
      <div>
        <p className="label mb-3">Category</p>
        <div className="space-y-2">
          <button
            onClick={() => push('category', null)}
            className={cn('block text-sm w-full text-left py-0.5 transition',
              !searchParams.get('category') ? 'font-semibold text-brand-900 dark:text-white' : 'text-brand-500 hover:text-brand-900 dark:hover:text-white')}
          >
            All
          </button>
          {categories.map(cat => (
            <button key={cat}
              onClick={() => push('category', cat)}
              className={cn('block text-sm w-full text-left py-0.5 capitalize transition',
                searchParams.get('category') === cat
                  ? 'font-semibold text-brand-900 dark:text-white'
                  : 'text-brand-500 hover:text-brand-900 dark:hover:text-white')}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div>
        <p className="label mb-3">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map(c => {
            const active = activeColors.includes(c.name)
            return (
              <button key={c.name}
                onClick={() => toggleList('colors', c.name)}
                title={c.name}
                className={cn(
                  'w-7 h-7 rounded-full border-2 transition hover:scale-110',
                  active ? 'border-brand-900 dark:border-white scale-110' : 'border-transparent'
                )}
                style={{ background: c.hex, boxShadow: active ? `0 0 0 1px ${c.hex}` : undefined }}
              />
            )
          })}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <p className="label mb-3">Size</p>
        <div className="flex flex-wrap gap-1.5">
          {sizes.map(s => {
            const active = activeSizes.includes(s)
            return (
              <button key={s}
                onClick={() => toggleList('sizes', s)}
                className={cn(
                  'w-10 h-9 text-xs font-medium border transition',
                  active
                    ? 'bg-brand-900 text-white border-brand-900 dark:bg-white dark:text-brand-900 dark:border-white'
                    : 'border-black/15 dark:border-white/15 hover:border-brand-900 dark:hover:border-white'
                )}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>

      {/* Price range */}
      <div>
        <p className="label mb-3">Price (USD)</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={searchParams.get('minPrice') ?? ''}
            onBlur={e => push('minPrice', e.target.value || null)}
            className="input w-full py-2 text-sm"
          />
          <span className="text-brand-400">–</span>
          <input
            type="number"
            placeholder="Max"
            defaultValue={searchParams.get('maxPrice') ?? ''}
            onBlur={e => push('maxPrice', e.target.value || null)}
            className="input w-full py-2 text-sm"
          />
        </div>
      </div>
    </div>
  )
}
