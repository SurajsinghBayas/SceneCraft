"use client"
import { useEffect } from 'react'
import { useAuth } from '@/components/auth-provider'

export default function AuthWindowBridge() {
  const { user } = useAuth()
  useEffect(() => {
    ;(window as any).firebaseAuthUser = user || null
  }, [user])
  return null
}
