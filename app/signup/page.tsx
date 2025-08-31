"use client"
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'
export const dynamic = 'force-dynamic'

export default function SignupPage() {
  const { signInGoogle, signUpEmail, available } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setSubmitting(true)
    try {
      await signUpEmail(email, password)
  router.push('/')
    } catch (e: any) {
      setErr(e?.message || 'Failed to sign up')
    } finally {
      setSubmitting(false)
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
        <h1 className="text-xl font-semibold text-center">Create your account</h1>
        <p className="text-text-muted mt-2 text-center">Use email or Google to get started.</p>

    <form onSubmit={onSubmit} className="mt-6 space-y-4" aria-label="Signup form">
          <div>
      <label className="block text-sm mb-1" htmlFor="email">Email</label>
      <input id="email" className="input w-full" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" disabled={!available} autoComplete="email" />
          </div>
          <div>
      <label className="block text-sm mb-1" htmlFor="password">Password</label>
      <input id="password" className="input w-full" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="••••••••" disabled={!available} autoComplete="new-password" />
          </div>
          {err && <div className="text-sm text-red-500">{err}</div>}
          <button className="btn btn-primary w-full" disabled={!available || submitting} type="submit">{submitting ? 'Creating...' : 'Create account'}</button>
        </form>

        <div className="my-4 h-px bg-surface-border" />
  <button className="btn btn-outline w-full" onClick={async ()=>{ try{ await signInGoogle(); router.push('/') } catch(e){} }} disabled={!available}>Sign up with Google</button>

        {!available && <p className="mt-3 text-xs text-text-muted text-center">Auth is not configured. Add Firebase env vars in <code>.env.local</code> to enable sign-up.</p>}

        <div className="mt-4 text-sm text-text-muted text-center">
          Already have an account? <Link className="text-accent hover:underline" href="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
