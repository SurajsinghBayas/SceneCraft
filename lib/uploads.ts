import { getFirebase } from '@/lib/firebase'

async function authHeader() {
  const { auth } = getFirebase()
  const u = auth.currentUser
  if (!u) throw new Error('Not signed in')
  const t = await u.getIdToken()
  return { Authorization: `Bearer ${t}` }
}

export async function createClipUpload(params: { projectId: string; filename: string; contentType: string; sizeBytes: number }) {
  const headers = await authHeader()
  const res = await fetch('/api/uploads/create', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(params) })
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<{ clipId: string; uploadUrl: string; storagePath: string; expiresAt: string; maxBytes: number }>
}

export async function signDownload(clipId: string) {
  const headers = await authHeader()
  const res = await fetch('/api/uploads/sign-download', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ clipId }) })
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<{ url: string; expiresAt: string }>
}

export async function deleteClip(clipId: string) {
  const headers = await authHeader()
  const res = await fetch('/api/uploads/delete', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ clipId }) })
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<{ ok: true }>
}
