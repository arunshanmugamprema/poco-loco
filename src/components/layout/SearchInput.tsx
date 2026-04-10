'use client'
// src/components/layout/SearchInput.tsx
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'

export default function SearchInput({ initialValue = '' }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = value.trim()
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  function clear() {
    setValue('')
    inputRef.current?.focus()
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
        <Search size={18} className="text-brand-400" />
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Search for products…"
        className="w-full border border-black/15 dark:border-white/15 bg-transparent
                   pl-11 pr-10 py-4 text-base outline-none
                   focus:border-brand-900 dark:focus:border-white transition
                   placeholder:text-brand-300 dark:placeholder:text-brand-600"
        autoFocus
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-400
                     hover:text-brand-900 dark:hover:text-white transition"
        >
          <X size={16} />
        </button>
      )}
    </form>
  )
}
