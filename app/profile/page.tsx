"use client"
import { useAuth } from '@/components/auth-provider'
export const dynamic = 'force-dynamic'

export default function ProfilePage() {
  const { user, signOutUser, signInGoogle, loading } = useAuth()
  if (loading) return <div className="mx-auto max-w-2xl px-6 py-10">Loading…</div>
  if (!user) return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="card p-6">
        <div className="text-lg font-medium">You’re not signed in</div>
        <div className="text-text-muted mt-1">Sign in to view your profile.</div>
        <button className="btn btn-primary mt-4" onClick={signInGoogle}>Sign in with Google</button>
      </div>
    </div>
  )
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="card p-6 grid gap-3">
        <div className="text-lg font-medium">Profile</div>
        <div className="text-sm">Name: {user.displayName || '—'}</div>
        <div className="text-sm">Email: {user.email || '—'}</div>
        <div className="text-sm">UID: {user.uid}</div>
        <div>
          <button className="btn" onClick={signOutUser}>Sign out</button>
        </div>
      </div>
    </div>
  )
}
