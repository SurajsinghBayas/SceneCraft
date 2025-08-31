import { getAuth } from 'firebase/auth'

async function token() {
  try { return (await getAuth().currentUser?.getIdToken()) || '' } catch { return '' }
}

export async function listProjects(q?: string) {
  const t = await token()
  const url = q ? `/api/projects?q=${encodeURIComponent(q)}` : '/api/projects'
  const r = await fetch(url, { headers: { Authorization: `Bearer ${t}` } })
  if (!r.ok) throw new Error('Failed to list projects')
  return r.json() as Promise<{ projects: Array<{ id: string; title: string }> }>
}

export async function createProject(title: string) {
  const t = await token()
  const r = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify({ title }) })
  if (!r.ok) throw new Error('Failed to create project')
  return r.json() as Promise<{ project: { id: string; title: string } }>
}
