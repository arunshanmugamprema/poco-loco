'use client'
// src/app/(auth)/login/page.tsx
import { Suspense, useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

const schema = z.object({
  email:    z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
})
type Form = z.infer<typeof schema>

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl  = searchParams.get('callbackUrl') ?? '/'
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: Form) {
    setLoading(true)
    const res = await signIn('credentials', { ...data, redirect: false })
    if (res?.ok) {
      toast.success('Welcome back!')
      router.push(callbackUrl)
      router.refresh()
    } else {
      toast.error('Invalid email or password')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 dark:bg-brand-950 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <Link href="/" className="block font-display text-2xl tracking-widest text-center mb-10">
          Poco Loco
        </Link>

        <div className="bg-white dark:bg-brand-900 border border-black/10 dark:border-white/10 p-8 md:p-10">
          <h1 className="font-display text-2xl mb-1">Sign In</h1>
          <p className="text-sm text-brand-500 mb-8">Welcome back.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <input {...register('email')} type="email" className="input"
                placeholder="you@example.com" autoComplete="email" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <Link href="/forgot-password" className="text-xs text-brand-400 hover:text-brand-900 transition">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <input {...register('password')} type={showPw ? 'text' : 'password'}
                  className="input pr-10" placeholder="••••••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-700">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5">
              {loading
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Sign In'}
            </button>
          </form>

          <p className="text-sm text-center text-brand-500 mt-6">
            No account?{' '}
            <Link href="/signup" className="font-medium text-brand-900 dark:text-white underline underline-offset-2">
              Create one
            </Link>
          </p>
        </div>

        {/* Demo credentials */}
        <p className="text-center text-xs text-brand-400 mt-4">
          Demo: <code>demo@pocoloco.com</code> / <code>customer123</code>
        </p>
      </motion.div>
    </div>
  )
}
