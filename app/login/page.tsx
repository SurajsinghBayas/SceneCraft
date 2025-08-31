"use client"
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'
export const dynamic = 'force-dynamic'

export default function LoginPage() {
  const { signInGoogle, signInEmail, resetPassword, available } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setSubmitting(true)
    try {
      await signInEmail(email, password)
  // Studio entry removed
    } catch (e: any) {
      setErr(e?.message || 'Failed to sign in')
    } finally {
      setSubmitting(false)
    }
  }
  const onForgot = async () => {
    setErr(null); setInfo(null)
    try {
      await resetPassword(email)
      setInfo('Password reset email sent if the address is registered.')
    } catch (e: any) {
      setErr(e?.message || 'Failed to send reset email')
    }
  }
  return (
  <div className="mx-auto max-w-md px-4 sm:px-6 py-16 sm:py-24">
      {/* Brand header */}
      <div className="flex items-center justify-center gap-2 text-text-muted">
        <Image src="/logo-mark.svg" alt="SceneCraft" width={24} height={24} className="h-6 w-6" />
        <span className="font-medium tracking-wide">SceneCraft</span>
      </div>

      <div className="card p-6 mt-6">
        <h1 className="text-xl font-semibold text-center">Welcome back</h1>
  <p className="text-text-muted mt-2 text-center">Sign in to continue.</p>

    <form onSubmit={onSubmit} className="mt-6 space-y-4" aria-label="Login form">
          <div>
      <label className="block text-sm mb-1" htmlFor="email">Email</label>
      <input id="email" className="input w-full" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" disabled={!available} autoComplete="email" />
          </div>
          <div>
      <label className="block text-sm mb-1" htmlFor="password">Password</label>
      <input id="password" className="input w-full" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••••" disabled={!available} autoComplete="current-password" />
          </div>
          {err && <div className="text-sm text-red-500">{err}</div>}
          {info && <div className="text-sm text-green-500">{info}</div>}
          <button className="btn btn-primary w-full" disabled={!available || submitting} type="submit">{submitting ? 'Signing in...' : 'Sign in'}</button>
          <div className="text-right text-sm">
            <button type="button" onClick={onForgot} className="text-accent hover:underline" disabled={!available}>Forgot password?</button>
          </div>
        </form>

        <div className="my-4 h-px bg-surface-border" />
  <button className="btn btn-outline w-full" onClick={async ()=>{ try{ await signInGoogle(); router.push('/') } catch(e){} }} disabled={!available}>Continue with Google</button>

        {!available && <p className="mt-3 text-xs text-text-muted text-center">Auth is not configured. Add Firebase env vars in <code>.env.local</code> to enable sign-in.</p>}

        <div className="mt-4 text-sm text-text-muted text-center">
          New here? <Link className="text-accent hover:underline" href="/signup">Create an account</Link>
        </div>
      </div>
    </div>
  )
}
