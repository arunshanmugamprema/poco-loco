'use client'
// src/components/product/ProductCard.tsx
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ShoppingBag, Eye } from 'lucide-react'
import { useWishlistStore, useGuestCart, useUIStore } from '@/store'
import { useCurrencyStore } from '@/store'
import { formatPrice, convertPrice } from '@/lib/utils/currency'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'
import toast from 'react-hot-toast'

type Props = {
  product: Product
  priority?: boolean
}

export default function ProductCard({ product, priority = false }: Props) {
  const { currency } = useCurrencyStore()
  const { toggle, has } = useWishlistStore()
  const { addItem } = useGuestCart()
  const { setCartOpen } = useUIStore()
  const isWishlisted = has(product.id)
  const [hovered, setHovered] = useState(false)
  const [imageIdx, setImageIdx] = useState(0)
  const [adding, setAdding] = useState(false)

  // Price
  const price    = convertPrice(product.basePrice, currency, product.basePriceInr)
  const priceStr = formatPrice(price, currency)

  // Default variant (first active, first size in stock)
  const defaultVariant = product.variants?.find(v => v.stock > 0)

  // Unique colors
  const colors = Array.from(
    new Map(product.variants?.map(v => [v.color, v.colorHex])).entries()
  )

  const isNew      = Date.now() - new Date(product.createdAt).getTime() < 30 * 864e5
  const isLowStock = defaultVariant && defaultVariant.stock <= 5 && defaultVariant.stock > 0
  const isSoldOut  = !defaultVariant

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault()
    if (!defaultVariant || adding) return
    setAdding(true)
    addItem({
      productId: product.id,
      variantId: defaultVariant.id,
      name:      product.name,
      image:     product.images[0] ?? '',
      price:     product.basePrice,
      priceInr:  product.basePriceInr ?? undefined,
      color:     defaultVariant.color,
      size:      defaultVariant.size,
      slug:      product.slug,
      quantity:  1,
      stock:     defaultVariant.stock,
    })
    toast.success(`${product.name} added to cart`)
    setCartOpen(true)
    setTimeout(() => setAdding(false), 1200)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      onMouseEnter={() => { setHovered(true); setImageIdx(1) }}
      onMouseLeave={() => { setHovered(false); setImageIdx(0) }}
      className="group relative"
    >
      <Link href={`/products/${product.slug}`}>
        {/* Image container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-brand-100 dark:bg-brand-800 mb-3">

          {/* Product image */}
          <AnimatePresence mode="wait">
            <motion.div key={imageIdx} className="absolute inset-0"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {product.images[imageIdx] ? (
                <Image
                  src={product.images[imageIdx]}
                  alt={product.name}
                  fill
                  sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
                  className="object-cover object-top transition-transform duration-700
                             group-hover:scale-105"
                  priority={priority}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-brand-300">
                  <ShoppingBag size={40} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {isNew     && <span className="badge-new">New</span>}
            {isLowStock && <span className="badge-low">Low Stock</span>}
            {isSoldOut  && <span className="badge bg-brand-400 text-white">Sold Out</span>}
          </div>

          {/* Wishlist */}
          <button
            onClick={e => { e.preventDefault(); toggle(product.id) }}
            className={cn(
              'absolute top-3 right-3 w-8 h-8 flex items-center justify-center',
              'bg-white/90 dark:bg-brand-900/90 backdrop-blur-sm',
              'opacity-0 group-hover:opacity-100 transition-all duration-200',
              'hover:scale-110 active:scale-95'
            )}
            aria-label="Toggle wishlist"
          >
            <Heart size={15}
              className={isWishlisted ? 'fill-accent text-accent' : 'text-brand-700 dark:text-brand-300'}
            />
          </button>

          {/* Quick add / view */}
          <AnimatePresence>
            {hovered && !isSoldOut && (
              <motion.div
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-0 inset-x-0 p-3 flex gap-2"
              >
                <button
                  onClick={handleQuickAdd}
                  className="flex-1 flex items-center justify-center gap-2 bg-brand-900 text-white
                             text-xs font-medium py-2.5 tracking-wide
                             hover:bg-brand-800 transition disabled:opacity-60"
                  disabled={adding || isSoldOut}
                >
                  {adding ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShoppingBag size={13} />
                      Quick Add
                    </>
                  )}
                </button>
                <Link
                  href={`/products/${product.slug}`}
                  onClick={e => e.stopPropagation()}
                  className="w-10 flex items-center justify-center bg-white dark:bg-brand-800
                             hover:bg-brand-100 transition"
                >
                  <Eye size={14} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Product info */}
        <div className="space-y-1.5">
          {/* Color swatches */}
          {colors.length > 1 && (
            <div className="flex gap-1.5">
              {colors.slice(0, 5).map(([color, hex]) => (
                <div
                  key={color}
                  title={color}
                  className="w-3 h-3 rounded-full border border-black/10"
                  style={{ background: hex }}
                />
              ))}
              {colors.length > 5 && (
                <span className="text-[10px] text-brand-400">+{colors.length - 5}</span>
              )}
            </div>
          )}

          <h3 className="text-sm font-medium leading-tight group-hover:text-accent transition">
            {product.name}
          </h3>

          <div className="flex items-center gap-2">
            <span className="price text-sm">{priceStr}</span>
            {/* Show avg rating */}
            {product.reviews && product.reviews.length > 0 && (
              <span className="text-[11px] text-brand-400">
                ★ {(product.reviews.reduce((a: number, r: any) => a + r.rating, 0) / product.reviews.length).toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
