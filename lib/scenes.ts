import { getAuth } from 'firebase/auth'

async function token() {
  try {
    const a = getAuth()
    const t = await a.currentUser?.getIdToken()
    return t || ''
  } catch {
    return ''
  }
}

export async function listScenes(projectId: string) {
  const t = await token()
  const r = await fetch(`/api/projects/${projectId}/scenes`, { headers: { Authorization: `Bearer ${t}` } })
  if (!r.ok) throw new Error('Failed to list scenes')
  return r.json()
}

export async function createScene(projectId: string, body: any) {
  const t = await token()
  const r = await fetch(`/api/projects/${projectId}/scenes`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify(body) })
  if (!r.ok) throw new Error('Failed to create scene')
  return r.json()
}

export async function queuePrompt(projectId: string, body: { prompt?: string; title?: string; manimCode?: string }) {
  const t = await token()
  const r = await fetch(`/api/projects/${projectId}/prompt`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify(body) })
  if (!r.ok) throw new Error('Failed to queue prompt')
  return r.json()
}

export async function queueExport(projectId: string) {
  const t = await token()
  const r = await fetch(`/api/projects/${projectId}/export`, { method: 'POST', headers: { Authorization: `Bearer ${t}` } })
  if (!r.ok) throw new Error('Failed to queue export')
  return r.json()
}

export async function runWorkerOnce() {
  const r = await fetch('/api/renders/worker', { method: 'POST' })
  if (!r.ok) throw new Error('Worker failed')
  return r.json()
}

export async function signSceneDownload(sceneId: string) {
  const t = await token()
  const r = await fetch(`/api/scenes/${sceneId}/download`, { headers: { Authorization: `Bearer ${t}` } })
  if (!r.ok) throw new Error('Failed to sign scene download')
  return r.json() as Promise<{ url: string }>
}
