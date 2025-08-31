"use client"
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'

export default function LaunchButton() {
  const { user } = useAuth()
  const router = useRouter()
  return (
    <button className="btn btn-primary" onClick={() => { if (!user) router.push('/login'); else router.push('/studio') }}>
      Open Editor
    </button>
  )
}
