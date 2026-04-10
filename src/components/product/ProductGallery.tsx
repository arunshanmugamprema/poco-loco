'use client'
// src/components/product/ProductGallery.tsx
import { useState, useRef, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = { images: string[]; name: string }

export default function ProductGallery({ images, name }: Props) {
  const [active,  setActive]  = useState(0)
  const [zoomed,  setZoomed]  = useState(false)
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 })
  const [lightbox, setLightbox] = useState(false)

  // Touch swipe state
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  const imgs = images.length > 0 ? images : ['/placeholder-tee.jpg']

  const prev = useCallback(() => setActive(i => (i - 1 + imgs.length) % imgs.length), [imgs.length])
  const next = useCallback(() => setActive(i => (i + 1) % imgs.length), [imgs.length])

  // Keyboard navigation
  useEffect(() => {
    if (!lightbox) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape')     setLightbox(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [lightbox, prev, next])

  // Lock scroll when lightbox open
  useEffect(() => {
    document.body.style.overflow = lightbox ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [lightbox])

  // Mouse zoom
  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!zoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width)  * 100,
      y: ((e.clientY - rect.top)  / rect.height) * 100,
    })
  }

  // Touch swipe handlers
  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || touchStartY.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    const dy = e.changedTouches[0].clientY - touchStartY.current

    // Only register horizontal swipes (ignore vertical scroll)
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      dx < 0 ? next() : prev()
    }
    touchStartX.current = null
    touchStartY.current = null
  }

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:  (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  }
  const [direction, setDirection] = useState(0)

  function goTo(idx: number) {
    setDirection(idx > active ? 1 : -1)
    setActive(idx)
  }

  return (
    <>
      <div className="space-y-3">
        {/* ── Main image ─────────────────────────────────────────────── */}
        <div
          className={cn(
            'relative aspect-[4/5] overflow-hidden bg-brand-100 dark:bg-brand-800 select-none',
            zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
          )}
          onClick={() => { if (!zoomed) setZoomed(true) }}
          onDoubleClick={() => setLightbox(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setZoomed(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={active}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="absolute inset-0"
            >
              <Image
                src={imgs[active]}
                alt={`${name} — view ${active + 1}`}
                fill
                priority={active === 0}
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover object-top"
                style={zoomed ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: 'scale(2.2)',
                  transition: 'transform-origin 0s',
                } : { transition: 'transform 0.3s ease' }}
                draggable={false}
              />
            </motion.div>
          </AnimatePresence>

          {/* Top-right controls */}
          <div className="absolute top-3 right-3 flex gap-1.5">
            <button
              onClick={e => { e.stopPropagation(); setZoomed(z => !z) }}
              className="w-8 h-8 bg-white/85 dark:bg-black/60 backdrop-blur-sm
                         flex items-center justify-center hover:bg-white transition"
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
            >
              {zoomed
                ? <ZoomOut size={13} className="text-brand-700" />
                : <ZoomIn  size={13} className="text-brand-700" />
              }
            </button>
          </div>

          {/* Image counter badge */}
          {imgs.length > 1 && (
            <div className="absolute top-3 left-3 bg-black/40 text-white text-[10px]
                            font-medium px-2 py-0.5 backdrop-blur-sm hidden md:block">
              {active + 1} / {imgs.length}
            </div>
          )}

          {/* Arrow navigation */}
          {imgs.length > 1 && (
            <>
              <button
                onClick={e => { e.stopPropagation(); setZoomed(false); goTo((active - 1 + imgs.length) % imgs.length) }}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9
                           bg-white/80 dark:bg-black/60 backdrop-blur-sm
                           flex items-center justify-center hover:bg-white
                           dark:hover:bg-black/80 transition opacity-0 group-hover:opacity-100
                           md:opacity-100"
                aria-label="Previous image"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={e => { e.stopPropagation(); setZoomed(false); goTo((active + 1) % imgs.length) }}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9
                           bg-white/80 dark:bg-black/60 backdrop-blur-sm
                           flex items-center justify-center hover:bg-white
                           dark:hover:bg-black/80 transition opacity-0 group-hover:opacity-100
                           md:opacity-100"
                aria-label="Next image"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Swipe dot indicators (mobile only) */}
          {imgs.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 md:hidden">
              {imgs.map((_, i) => (
                <button
                  key={i}
                  onClick={e => { e.stopPropagation(); goTo(i) }}
                  aria-label={`Go to image ${i + 1}`}
                  className={cn(
                    'rounded-full transition-all duration-300',
                    i === active ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50'
                  )}
                />
              ))}
            </div>
          )}

          {/* Double-tap hint (mobile, fades after mount) */}
          <motion.p
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ delay: 2.5, duration: 0.8 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[10px]
                       text-white/70 bg-black/30 px-2 py-0.5 backdrop-blur-sm
                       md:hidden pointer-events-none"
          >
            Double-tap to expand
          </motion.p>
        </div>

        {/* ── Thumbnail strip (desktop) ───────────────────────────── */}
        {imgs.length > 1 && (
          <div className="hidden md:flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {imgs.map((src, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={cn(
                  'relative w-16 h-20 flex-shrink-0 overflow-hidden transition-all duration-200',
                  i === active
                    ? 'ring-2 ring-brand-900 dark:ring-white ring-offset-1 ring-offset-white dark:ring-offset-brand-950'
                    : 'opacity-45 hover:opacity-75'
                )}
                aria-label={`View image ${i + 1}`}
              >
                <Image
                  src={src}
                  alt={`${name} thumbnail ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Lightbox ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Close */}
            <button
              onClick={() => setLightbox(false)}
              className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center
                         text-white/70 hover:text-white transition z-10"
              aria-label="Close"
            >
              <X size={22} />
            </button>

            {/* Counter */}
            <p className="absolute top-5 left-1/2 -translate-x-1/2 text-white/40 text-sm">
              {active + 1} / {imgs.length}
            </p>

            {/* Main image */}
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={active}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28 }}
                className="relative w-full max-w-2xl mx-8 aspect-[4/5]"
              >
                <Image
                  src={imgs[active]}
                  alt={`${name} — ${active + 1}`}
                  fill
                  className="object-contain"
                  sizes="100vw"
                  priority
                />
              </motion.div>
            </AnimatePresence>

            {/* Arrows */}
            {imgs.length > 1 && (
              <>
                <button
                  onClick={() => goTo((active - 1 + imgs.length) % imgs.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11
                             border border-white/20 text-white flex items-center justify-center
                             hover:bg-white/10 transition"
                  aria-label="Previous"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => goTo((active + 1) % imgs.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11
                             border border-white/20 text-white flex items-center justify-center
                             hover:bg-white/10 transition"
                  aria-label="Next"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            {/* Thumbnail strip in lightbox */}
            {imgs.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {imgs.map((src, i) => (
                  <button key={i} onClick={() => goTo(i)}
                    className={cn(
                      'w-10 h-12 relative overflow-hidden transition-all',
                      i === active ? 'opacity-100 ring-1 ring-white' : 'opacity-30 hover:opacity-60'
                    )}
                  >
                    <Image src={src} alt="" fill className="object-cover" sizes="40px" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
