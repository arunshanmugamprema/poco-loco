'use client'
// src/components/layout/SearchModal.tsx
import { useEffect, useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowRight, Loader2 } from 'lucide-react'
import { useUIStore } from '@/store'
import { useDebounce } from '@/hooks/useDebounce'
import { formatPrice } from '@/lib/utils/currency'
import { useCurrencyStore } from '@/store'

export default function SearchModal() {
  const { searchOpen, setSearchOpen } = useUIStore()
  const { currency } = useCurrencyStore()
  const router  = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const debouncedQ = useDebounce(query, 300)

  // Auto-focus on open
  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 100)
    else { setQuery(''); setResults([]) }
  }, [searchOpen])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSearchOpen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setSearchOpen])

  // Search
  useEffect(() => {
    if (!debouncedQ.trim()) { setResults([]); return }
    setLoading(true)
    fetch(`/api/products?q=${encodeURIComponent(debouncedQ)}&limit=6`)
      .then(r => r.json())
      .then(d => { setResults(d.products ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [debouncedQ])

  function handleSelect(slug: string) {
    setSearchOpen(false)
    router.push(`/products/${slug}`)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setSearchOpen(false)
    router.push(`/products?q=${encodeURIComponent(query)}`)
  }

  return (
    <AnimatePresence>
      {searchOpen && (
        <>
          <motion.div key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />
          <motion.div key="modal"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-brand-950
                       border-b border-black/10 dark:border-white/10 shadow-2xl"
          >
            {/* Search input */}
            <form onSubmit={handleSearch} className="container-wide">
              <div className="flex items-center gap-4 py-4 md:py-5">
                <Search size={20} className="text-brand-400 flex-shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search products…"
                  className="flex-1 text-lg md:text-xl outline-none bg-transparent
                             placeholder:text-brand-300 dark:placeholder:text-brand-600"
                />
                {loading && <Loader2 size={18} className="text-brand-300 animate-spin" />}
                <button type="button" onClick={() => setSearchOpen(false)}
                  className="btn-icon flex-shrink-0">
                  <X size={20} />
                </button>
              </div>
            </form>

            {/* Results */}
            {results.length > 0 && (
              <div className="container-wide pb-6">
                <p className="text-xs text-brand-400 uppercase tracking-wider mb-4">
                  {results.length} results
                </p>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {results.map((p: any) => (
                    <button key={p.id} onClick={() => handleSelect(p.slug)}
                      className="flex items-center gap-3 p-3 hover:bg-brand-50
                                 dark:hover:bg-brand-800 transition text-left group">
                      <div className="w-12 h-14 bg-brand-100 dark:bg-brand-700 flex-shrink-0 overflow-hidden">
                        {p.images[0] && (
                          <Image src={p.images[0]} alt={p.name} width={48} height={56}
                            className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-accent transition">
                          {p.name}
                        </p>
                        <p className="text-xs text-brand-400 capitalize mt-0.5">{p.category}</p>
                        <p className="text-xs font-medium mt-0.5">
                          {formatPrice(p.basePrice, currency === 'INR' ? 'USD' : currency)}
                        </p>
                      </div>
                      <ArrowRight size={14} className="text-brand-300 group-hover:text-accent
                                                         group-hover:translate-x-1 transition" />
                    </button>
                  ))}
                </div>

                <button onClick={handleSearch as any}
                  className="mt-4 text-sm text-brand-500 hover:text-brand-900 dark:hover:text-white
                             transition flex items-center gap-1.5">
                  See all results for "{query}"
                  <ArrowRight size={13} />
                </button>
              </div>
            )}

            {/* No results */}
            {debouncedQ && !loading && results.length === 0 && (
              <div className="container-wide pb-6 text-sm text-brand-400">
                No products found for "{debouncedQ}"
              </div>
            )}

            {/* Popular searches (empty state) */}
            {!query && (
              <div className="container-wide pb-6">
                <p className="text-xs text-brand-400 uppercase tracking-wider mb-3">Popular</p>
                <div className="flex flex-wrap gap-2">
                  {['Essential Tee', 'Oversized', 'Graphic', 'Premium', 'Heavyweight'].map(s => (
                    <button key={s} onClick={() => setQuery(s)}
                      className="px-3 py-1.5 border border-black/10 dark:border-white/10 text-sm
                                 hover:border-brand-900 dark:hover:border-white transition">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
