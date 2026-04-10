'use client'
// src/components/product/ProductInfo.tsx
import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Heart, Share2, Truck, RotateCcw, Shield, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { useGuestCart, useWishlistStore, useUIStore, useCurrencyStore } from '@/store'
import { formatPrice, convertPrice } from '@/lib/utils/currency'
import { cn } from '@/lib/utils'
import type { Product, Variant } from '@/types'

type Props = { product: Product; avgRating: number }

const SIZES_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL']

export default function ProductInfo({ product, avgRating }: Props) {
  const { currency } = useCurrencyStore()
  const { addItem }  = useGuestCart()
  const { setCartOpen } = useUIStore()
  const { toggle, has }  = useWishlistStore()

  // Unique colors from variants
  const colors = useMemo(() =>
    Array.from(new Map(product.variants.map(v => [v.color, v.colorHex])).entries())
      .map(([color, hex]) => ({ color, hex })),
    [product.variants]
  )

  const [selectedColor, setSelectedColor] = useState<string>(colors[0]?.color ?? '')
  const [selectedSize,  setSelectedSize]  = useState<string | null>(null)
  const [qty,           setQty]           = useState(1)
  const [adding,        setAdding]        = useState(false)
  const [sizeError,     setSizeError]     = useState(false)

  // Variants for selected color
  const colorVariants = product.variants.filter(v => v.color === selectedColor)
  // Find selected variant
  const selected: Variant | undefined = colorVariants.find(v => v.size === selectedSize)

  const isWishlisted = has(product.id)
  const price        = convertPrice(product.basePrice, currency, product.basePriceInr)
  const priceStr     = formatPrice(price, currency)
  const inStock      = selected ? selected.stock > 0 : false
  const maxQty       = selected?.stock ?? 0

  function handleSizeSelect(size: string) {
    setSelectedSize(size)
    setSizeError(false)
  }

  async function handleAddToCart() {
    if (!selectedSize) { setSizeError(true); return }
    if (!selected || !inStock) return
    setAdding(true)
    addItem({
      productId: product.id,
      variantId: selected.id,
      name:      product.name,
      image:     product.images[0] ?? '',
      price:     product.basePrice,
      priceInr:  product.basePriceInr ?? undefined,
      color:     selected.color,
      size:      selected.size,
      slug:      product.slug,
      quantity:  qty,
      stock:     selected.stock,
    })
    toast.success('Added to cart!')
    setCartOpen(true)
    setTimeout(() => setAdding(false), 1200)
  }

  async function handleShare() {
    try {
      await navigator.share({ title: product.name, url: window.location.href })
    } catch {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied!')
    }
  }

  return (
    <div className="space-y-6">

      {/* Breadcrumb */}
      <nav className="text-xs text-brand-400 flex items-center gap-2">
        <a href="/" className="hover:text-brand-900 dark:hover:text-white transition">Home</a>
        <span>/</span>
        <a href="/products" className="hover:text-brand-900 dark:hover:text-white transition">Products</a>
        <span>/</span>
        <a href={`/products?category=${product.category}`}
          className="capitalize hover:text-brand-900 dark:hover:text-white transition"
        >
          {product.category}
        </a>
      </nav>

      {/* Name + rating */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl leading-tight mb-2">{product.name}</h1>
        {avgRating > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={13}
                  className={s <= Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-brand-200'}
                />
              ))}
            </div>
            <span className="text-xs text-brand-500">
              {avgRating.toFixed(1)} ({product.reviews?.length} reviews)
            </span>
          </div>
        )}
      </div>

      {/* Price */}
      <div className="flex items-center gap-3">
        <span className="price-large">{priceStr}</span>
        {currency === 'INR' && product.basePriceInr && (
          <span className="text-xs text-brand-400">Incl. GST</span>
        )}
      </div>

      {/* Color selector */}
      <div>
        <p className="label mb-2.5">
          Color — <span className="normal-case font-normal text-brand-700 dark:text-brand-300">{selectedColor}</span>
        </p>
        <div className="flex flex-wrap gap-2.5">
          {colors.map(({ color, hex }) => (
            <button key={color}
              onClick={() => { setSelectedColor(color); setSelectedSize(null) }}
              title={color}
              className={cn(
                'w-8 h-8 rounded-full border-2 transition hover:scale-110',
                selectedColor === color
                  ? 'border-brand-900 dark:border-white scale-110'
                  : 'border-transparent'
              )}
              style={{ background: hex }}
            />
          ))}
        </div>
      </div>

      {/* Size selector */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <p className={cn('label', sizeError && 'text-red-500')}>
            {sizeError ? '← Please select a size' : 'Size'}
          </p>
          <button className="text-xs text-brand-500 underline underline-offset-2 hover:text-brand-900 transition">
            Size guide
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {SIZES_ORDER.map(size => {
            const variant = colorVariants.find(v => v.size === size)
            const available = variant && variant.stock > 0
            const isSelected = selectedSize === size

            return (
              <button key={size}
                onClick={() => available && handleSizeSelect(size)}
                disabled={!available}
                className={cn(
                  'min-w-[48px] h-11 px-3 text-sm font-medium border transition',
                  isSelected
                    ? 'bg-brand-900 text-white border-brand-900 dark:bg-white dark:text-brand-900 dark:border-white'
                    : available
                      ? 'border-black/20 dark:border-white/20 hover:border-brand-900 dark:hover:border-white'
                      : 'border-black/10 dark:border-white/10 text-brand-300 dark:text-brand-600 cursor-not-allowed line-through',
                  sizeError && !isSelected && available && 'border-red-300'
                )}
              >
                {size}
                {variant && variant.stock <= 5 && variant.stock > 0 && (
                  <span className="block text-[9px] text-amber-500 leading-none">{variant.stock} left</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Quantity + Add to Cart */}
      <div className="flex gap-3">
        {/* Qty */}
        <div className="flex items-center border border-black/15 dark:border-white/15">
          <button onClick={() => setQty(q => Math.max(1, q - 1))}
            className="w-11 h-12 flex items-center justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition text-lg">
            −
          </button>
          <span className="w-10 text-center text-sm font-medium">{qty}</span>
          <button onClick={() => setQty(q => Math.min(maxQty, q + 1))}
            className="w-11 h-12 flex items-center justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition text-lg">
            +
          </button>
        </div>

        {/* Add to cart */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleAddToCart}
          disabled={adding || (!!selectedSize && !inStock)}
          className={cn(
            'flex-1 flex items-center justify-center gap-2.5 text-sm font-medium tracking-wide transition',
            'bg-brand-900 text-white hover:bg-brand-800 dark:bg-white dark:text-brand-900 dark:hover:bg-brand-100',
            'disabled:opacity-50 disabled:cursor-not-allowed h-12'
          )}
        >
          {adding ? (
            <span className="w-4 h-4 border-2 border-white/30 dark:border-brand-400/30 border-t-white dark:border-t-brand-900 rounded-full animate-spin" />
          ) : (
            <>
              <ShoppingBag size={16} />
              {!selectedSize ? 'Select Size' : !inStock ? 'Out of Stock' : 'Add to Cart'}
            </>
          )}
        </motion.button>

        {/* Wishlist */}
        <button onClick={() => toggle(product.id)}
          className="w-12 h-12 flex items-center justify-center border border-black/15 dark:border-white/15 hover:bg-brand-50 dark:hover:bg-brand-800 transition">
          <Heart size={18} className={isWishlisted ? 'fill-accent text-accent' : ''} />
        </button>
      </div>

      {/* Description */}
      <div className="pt-2 space-y-3 text-sm text-brand-600 dark:text-brand-400 leading-relaxed">
        <p>{product.description}</p>
        {product.details && (
          <details className="group">
            <summary className="cursor-pointer text-xs uppercase tracking-widest font-medium text-brand-900 dark:text-white list-none flex items-center gap-2">
              <span>Details & Care</span>
              <span className="group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-2">{product.details}</p>
          </details>
        )}
      </div>

      {/* Trust signals */}
      <div className="border-t border-black/10 dark:border-white/10 pt-5 grid grid-cols-3 gap-4">
        {[
          { icon: Truck,      label: 'Free Shipping', sub: 'Orders over $75' },
          { icon: RotateCcw,  label: '30-Day Returns', sub: 'No questions asked' },
          { icon: Shield,     label: 'Secure Payment', sub: 'Stripe & Razorpay' },
        ].map(({ icon: Icon, label, sub }) => (
          <div key={label} className="flex flex-col items-center text-center gap-1">
            <Icon size={18} className="text-brand-500" />
            <p className="text-xs font-medium">{label}</p>
            <p className="text-[11px] text-brand-400">{sub}</p>
          </div>
        ))}
      </div>

      {/* Share */}
      <button onClick={handleShare}
        className="flex items-center gap-2 text-xs text-brand-400 hover:text-brand-900 dark:hover:text-white transition">
        <Share2 size={13} />
        Share this product
      </button>
    </div>
  )
}
