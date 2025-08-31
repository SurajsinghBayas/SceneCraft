"use client"
import Link from 'next/link'
import { useAuth } from '@/components/auth-provider'

export default function NavbarAuth() {
  const { user, loading, signOutUser } = useAuth()
  if (loading) return <div className="text-text-muted text-sm">Loading…</div>
  if (!user) return <Link href="/login" className="btn">Login</Link>
  return (
    <div className="flex items-center gap-2">
      <Link href="/profile" className="chip">{user.displayName || user.email || 'Profile'}</Link>
      <button className="btn" onClick={signOutUser}>Sign out</button>
    </div>
  )
}
