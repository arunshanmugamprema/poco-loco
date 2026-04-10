// src/lib/utils/index.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Generate a URL-safe slug */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

/** Truncate text to maxLength */
export function truncate(text: string, maxLength = 120): string {
  return text.length > maxLength ? text.slice(0, maxLength).trim() + '…' : text
}

/** Average rating from array of numbers */
export function avgRating(ratings: number[]): number {
  if (!ratings.length) return 0
  return Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10
}

/** Format a date nicely */
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  }).format(new Date(date))
}

/** Generate a short order display ID */
export function shortOrderId(id: string): string {
  return '#TH-' + id.slice(-6).toUpperCase()
}

/** Delay (for optimistic UI resets) */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/** Check if running in browser */
export const isBrowser = typeof window !== 'undefined'
