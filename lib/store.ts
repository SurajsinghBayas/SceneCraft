"use client"
import { create } from 'zustand'
import { Scene } from './utils'

type Clip = Scene & { duration: number; in?: number; out?: number }

type StudioState = {
  scenes: Scene[]
  timeline: Clip[]
  generateScenes: (prompt: string, quality?: 'low' | 'medium' | 'high') => Promise<void>
  addScene: (scene: Scene) => void
  removeScene: (id: string) => void
  addPrompt: (scene: Scene) => string
  splitClip: (id: string, at: number) => { leftId: string; rightId: string } | null
  reorderTimeline: (from: number, to: number) => void
  removeFromTimeline: (id: string) => void
  exportProject: () => Promise<void>
  updateClip: (id: string, patch: Partial<Clip>) => void
}

function safeLoadScenes(): Scene[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem('studio.scenes') || '[]') || [] } catch { return [] }
}

function persistScenes(s: Scene[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem('studio.scenes', JSON.stringify(s)) } catch {}
}

export const useStudioStore = create<StudioState>((set: (partial: Partial<StudioState> | ((state: StudioState) => Partial<StudioState>)) => void, get: () => StudioState) => ({
  scenes: safeLoadScenes(),
  timeline: [],
  addScene(scene: Scene) {
    const list = [...get().scenes, scene]
    persistScenes(list)
    set({ scenes: list })
  },
  removeScene(id: string) {
    const list = get().scenes.filter(s => s.id !== id)
    persistScenes(list)
    set({ scenes: list })
  },
  async generateScenes(prompt: string, quality: 'low' | 'medium' | 'high' = 'low') {
    // Use the same generator as homepage
    const res = await fetch('/api/prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, quality }) })
    if (!res.ok) {
      let msg = 'Generation failed'
      try { const j = await res.json(); msg = j?.error || msg } catch { msg = res.statusText || msg }
      throw new Error(msg)
    }
    let data: { manimCode: string; videoUrl: string } | null = null
    try { data = await res.json() as { manimCode: string; videoUrl: string } } catch { data = null }
    if (!data || !data.videoUrl) throw new Error('Invalid response from server')
    const scene: Scene = {
      id: `gen-${Math.floor(Math.random()*1e9)}`,
      title: prompt.slice(0, 80) || 'Generated Scene',
      description: prompt,
      url: data.videoUrl,
    }
    const next = [...get().scenes, scene]
    persistScenes(next)
    // Default timeline durations are assigned when added to timeline
    set({ scenes: next })
  },
  addPrompt(scene: Scene) {
  const instanceId = `${scene.id}-${Math.floor(Math.random()*1e9)}`
    const clip: Clip = { ...scene, id: instanceId, duration: (scene as any).duration ?? 5, in: 0, out: (scene as any).duration ?? 5 }
    set({ timeline: [...get().timeline, clip] })
    return instanceId
  },
  splitClip(id: string, at: number) {
    const list = [...get().timeline]
    const idx = list.findIndex(c => c.id === id)
    if (idx < 0) return null
    const clip = list[idx]
    const start = clip.in ?? 0
    const end = clip.out ?? clip.duration
    const t = Math.max(start, Math.min(end, at))
    if (t <= start + 0.01 || t >= end - 0.01) return null
  const leftId = `${clip.id}-L-${Math.floor(Math.random()*1e9)}`
  const rightId = `${clip.id}-R-${Math.floor(Math.random()*1e9)}`
    const left: Clip = { ...clip, id: leftId, in: start, out: t }
    const right: Clip = { ...clip, id: rightId, in: t, out: end }
    list.splice(idx, 1, left, right)
    set({ timeline: list })
    return { leftId, rightId }
  },
  reorderTimeline(from: number, to: number) {
    const arr = [...get().timeline]
    const [item] = arr.splice(from, 1)
    arr.splice(to, 0, item)
    set({ timeline: arr })
  },
  removeFromTimeline(id: string) {
    set({ timeline: get().timeline.filter((c: Clip) => c.id !== id) })
  },
  async exportProject() {
    await new Promise(r => setTimeout(r, 600))
    // would call /api/export with timeline metadata
  },
  updateClip(id, patch) {
    set({ timeline: get().timeline.map(c => c.id === id ? { ...c, ...patch } : c) })
  }
}))

export type { Clip }
