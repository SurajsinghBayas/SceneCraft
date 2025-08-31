"use client"
import { onAuthStateChanged, signInWithPopup, signOut, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signInWithRedirect } from 'firebase/auth'
import { createContext, useContext, useEffect, useState } from 'react'
import { getFirebase, type FirebaseDeps } from '@/lib/firebase'

type AuthCtx = {
  user: User | null
  loading: boolean
  available: boolean
  signInGoogle: () => Promise<void>
  signInGoogleRedirect: () => Promise<void>
  signOutUser: () => Promise<void>
  signInEmail: (email: string, password: string) => Promise<void>
  signUpEmail: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

const Ctx = createContext<AuthCtx>({ user: null, loading: true, available: false, signInGoogle: async () => {}, signInGoogleRedirect: async () => {}, signOutUser: async () => {}, signInEmail: async () => {}, signUpEmail: async () => {}, resetPassword: async () => {} })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [deps, setDeps] = useState<FirebaseDeps | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    let unsub: (() => void) | undefined
    try {
      const f = getFirebase()
      setDeps(f)
  setAvailable(true)
      unsub = onAuthStateChanged(f.auth, (u) => { setUser(u); setLoading(false) })
    } catch (e) {
      console.warn('[Auth] Firebase not configured or failed to initialize. Auth disabled for this session.', e)
      setLoading(false)
  setAvailable(false)
    }
    return () => { if (unsub) unsub() }
  }, [])

  const signInGoogle = async () => {
    if (!deps) throw new Error('Auth not available: Firebase not configured.')
    await signInWithPopup(deps.auth, deps.googleProvider)
  }
  const signInGoogleRedirect = async () => {
    if (!deps) throw new Error('Auth not available: Firebase not configured.')
    await signInWithRedirect(deps.auth, deps.googleProvider)
  }
  const signOutUser = async () => {
    if (!deps) throw new Error('Auth not available: Firebase not configured.')
    await signOut(deps.auth)
  }

  const signInEmail = async (email: string, password: string) => {
    if (!deps) throw new Error('Auth not available: Firebase not configured.')
    await signInWithEmailAndPassword(deps.auth, email, password)
  }

  const signUpEmail = async (email: string, password: string) => {
    if (!deps) throw new Error('Auth not available: Firebase not configured.')
    await createUserWithEmailAndPassword(deps.auth, email, password)
  }

  const resetPassword = async (email: string) => {
    if (!deps) throw new Error('Auth not available: Firebase not configured.')
    await sendPasswordResetEmail(deps.auth, email)
  }

  return <Ctx.Provider value={{ user, loading, available, signInGoogle, signInGoogleRedirect, signOutUser, signInEmail, signUpEmail, resetPassword }}>{children}</Ctx.Provider>
}

export function useAuth() { return useContext(Ctx) }
