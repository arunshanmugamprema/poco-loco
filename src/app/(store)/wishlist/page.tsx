'use client'
// src/app/(store)/wishlist/page.tsx
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Heart, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWishlistStore } from '@/store'
import ProductCard from '@/components/product/ProductCard'
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton'

export default function WishlistPage() {
  const { ids, toggle } = useWishlistStore()
  const [products, setProducts] = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)

  const fetchWishlisted = useCallback(async () => {
    if (!ids.length) { setProducts([]); setLoading(false); return }
    setLoading(true)
    try {
      const res  = await fetch(`/api/products?ids=${ids.join(',')}`)
      const data = await res.json()
      // Preserve wishlist order
      const map  = new Map((data.products ?? []).map((p: any) => [p.id, p]))
      setProducts(ids.map(id => map.get(id)).filter(Boolean))
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [ids.join(',')])  // eslint-disable-line

  useEffect(() => { fetchWishlisted() }, [fetchWishlisted])

  return (
    <div className="container-wide py-12 md:py-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-xs tracking-widest uppercase text-brand-400 mb-2">Saved</p>
          <h1 className="font-display text-4xl">Wishlist</h1>
          <p className="text-brand-400 text-sm mt-1">
            {ids.length} {ids.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        {ids.length > 0 && (
          <Link href="/products"
            className="text-sm font-medium underline underline-offset-4
                       hover:text-accent transition hidden sm:block">
            Continue Shopping
          </Link>
        )}
      </div>

      {/* Loading */}
      {loading && <ProductGridSkeleton count={ids.length || 4} />}

      {/* Products grid */}
      {!loading && products.length > 0 && (
        <AnimatePresence mode="popLayout">
          <motion.div className="product-grid">
            {products.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="relative group"
              >
                <ProductCard product={p} />
                {/* Remove from wishlist overlay */}
                <button
                  onClick={() => toggle(p.id)}
                  aria-label="Remove from wishlist"
                  className="absolute top-3 left-3 w-8 h-8 bg-white/90 dark:bg-brand-900/90
                             backdrop-blur-sm flex items-center justify-center
                             opacity-0 group-hover:opacity-100 transition
                             hover:bg-red-50 dark:hover:bg-red-900/30"
                >
                  <Trash2 size={13} className="text-red-500" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Empty state */}
      {!loading && ids.length === 0 && (
        <div className="text-center py-28">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <Heart size={56} className="text-brand-200 dark:text-brand-700 mx-auto mb-5" />
            <h2 className="font-display text-2xl mb-2">Nothing saved yet</h2>
            <p className="text-brand-400 text-sm mb-8 max-w-xs mx-auto">
              Tap the heart on any product to save it here for later.
            </p>
            <Link href="/products" className="btn-primary">
              Browse Collection
            </Link>
          </motion.div>
        </div>
      )}
    </div>
  )
}
