// src/store/index.ts — Zustand global state
'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Currency } from '@/types'

// ── Currency ──────────────────────────────────────────────────────────────────

type CurrencyStore = {
  currency:    Currency
  setCurrency: (c: Currency) => void
}

export const useCurrencyStore = create<CurrencyStore>()(
  persist(
    set => ({ currency: 'USD', setCurrency: c => set({ currency: c }) }),
    { name: 'th-currency' }
  )
)

// ── Guest Cart ────────────────────────────────────────────────────────────────

export type GuestCartItem = {
  productId: string
  variantId: string
  name:      string
  image:     string
  price:     number     // USD base price
  priceInr?: number
  color:     string
  size:      string
  slug:      string
  quantity:  number
  stock:     number
}

type CartState = {
  items:     GuestCartItem[]
  addItem:   (item: GuestCartItem) => void
  removeItem:(variantId: string) => void
  updateQty: (variantId: string, qty: number) => void
  clearCart: () => void
}

export const useGuestCart = create<CartState>()(
  persist(
    set => ({
      items: [],

      addItem: (item) => set(state => {
        const existing = state.items.find(i => i.variantId === item.variantId)
        if (existing) {
          return {
            items: state.items.map(i =>
              i.variantId === item.variantId
                ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
                : i
            ),
          }
        }
        return { items: [...state.items, item] }
      }),

      removeItem: (variantId) =>
        set(state => ({ items: state.items.filter(i => i.variantId !== variantId) })),

      updateQty: (variantId, qty) =>
        set(state => ({
          items: state.items.map(i =>
            i.variantId === variantId
              ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock)) }
              : i
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    { name: 'th-guest-cart' }
  )
)

// Derived selectors — computed outside store so they stay reactive
export const selectItemCount = (state: CartState) =>
  state.items.reduce((s, i) => s + i.quantity, 0)

export const selectSubtotal = (state: CartState) =>
  state.items.reduce((s, i) => s + i.price * i.quantity, 0)

// ── UI Store ──────────────────────────────────────────────────────────────────

type UIStore = {
  cartOpen:       boolean
  searchOpen:     boolean
  mobileMenuOpen: boolean
  setCartOpen:    (v: boolean) => void
  setSearchOpen:  (v: boolean) => void
  setMobileMenu:  (v: boolean) => void
}

export const useUIStore = create<UIStore>()(set => ({
  cartOpen:       false,
  searchOpen:     false,
  mobileMenuOpen: false,
  setCartOpen:    v => set({ cartOpen: v }),
  setSearchOpen:  v => set({ searchOpen: v }),
  setMobileMenu:  v => set({ mobileMenuOpen: v }),
}))

// ── Wishlist ──────────────────────────────────────────────────────────────────

type WishlistStore = {
  ids:    string[]
  toggle: (productId: string) => void
  has:    (productId: string) => boolean
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: id => set(state => ({
        ids: state.ids.includes(id) ? state.ids.filter(i => i !== id) : [...state.ids, id],
      })),
      has: id => get().ids.includes(id),
    }),
    { name: 'th-wishlist' }
  )
)
