"use client"
import { useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles, Scissors, Trash2, Play, Pause, Download, Type, Upload, Mic, Wand2, Info, Square, Maximize2, Minimize2, Volume2 } from 'lucide-react'
import { DndContext, DragEndEvent, useSensor, useSensors, PointerSensor, closestCenter } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useStudioStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import VideoPlayer, { VideoPlayerHandle } from '@/components/video-player'
import { useAuth } from '@/components/auth-provider'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClipUpload } from '@/lib/uploads'
import LoadingReactor from '@/components/loading-reactor'
import VoiceRecorder from '@/components/voice-recorder'

export default function StudioPage() {
  const router = useRouter()
  const { user } = useAuth()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const { scenes, timeline, addPrompt, addScene, removeScene, generateScenes, reorderTimeline, removeFromTimeline, exportProject, updateClip } = useStudioStore()
  const [prompt, setPrompt] = useState('Explain Bubble Sort visually on an array [5,3,8,4,2].')
  const [loading, setLoading] = useState(false)
  const [quality, setQuality] = useState<'low'|'medium'|'high'>('low')
  

  async function handleGenerate() {
    setLoading(true)
    try {
      await generateScenes(prompt, quality)
      toast.success('Scenes generated')
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to generate')
    } finally { setLoading(false) }
  }

  function onPromptKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!loading) handleGenerate();
    }
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = timeline.findIndex(t => t.id === active.id)
    const to = timeline.findIndex(t => t.id === over.id)
    if (from >= 0 && to >= 0) reorderTimeline(from, to)
  }

  const [selectedId, setSelectedId] = useState<string | undefined>()
  const selected = useMemo(() => timeline.find(t=>t.id===selectedId) ?? timeline[0] ?? scenes[0], [timeline, scenes, selectedId])
  const playerRef = useRef<VideoPlayerHandle>(null)
  const [currentTime, setCurrentTime] = useState(0) // current clip time
  const [globalTime, setGlobalTime] = useState(0)   // timeline time across all clips
  const [duration, setDuration] = useState(0) // current clip's full video duration (not used for ruler)
  const SNAP = 0.5 // seconds
  const snapTime = (t: number, max: number) => Math.max(0, Math.min(max || 0, Math.round((t || 0)/SNAP) * SNAP))
  // Ruler measurement and tick labels
  const rulerRef = useRef<HTMLDivElement>(null)
  const [rulerWidth, setRulerWidth] = useState(0)
  useEffect(() => {
    const measure = () => setRulerWidth(rulerRef.current?.getBoundingClientRect().width || 0)
    measure()
    window.addEventListener('resize', measure)
    let ro: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined' && rulerRef.current) {
      ro = new ResizeObserver(() => measure())
      ro.observe(rulerRef.current)
    }
    return () => { window.removeEventListener('resize', measure); ro?.disconnect() }
  }, [])
  const formatTime = (s: number) => {
    if (!isFinite(s)) return '0:00'
    const sign = s < 0 ? '-' : ''
    s = Math.max(0, Math.abs(s))
    const m = Math.floor(s/60)
    const sec = Math.floor(s % 60)
    return `${sign}${m}:${sec.toString().padStart(2,'0')}`
  }
  const computeTickStep = (dur: number, width: number) => {
    if (!dur || !width) return 1
    const pxPerSec = width / dur
    const minLabelPx = 60
    const minSec = minLabelPx / Math.max(1e-6, pxPerSec)
    const nice = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600]
    for (const n of nice) if (n >= minSec) return n
    return 1200
  }
  // Compute stacked timeline offsets and duration
  const clipLen = (c: any) => (c?.out ?? c?.duration ?? 0) - (c?.in ?? 0)
  const offsets = useMemo(()=>{
    const map = new Map<string, number>()
    let acc = 0
    for (const c of timeline) { map.set(c.id, acc); acc += clipLen(c) }
    return map
  }, [timeline])
  const totalDuration = useMemo(()=> timeline.reduce((s, c)=> s + clipLen(c), 0), [timeline])
  const tickStep = useMemo(()=> computeTickStep(totalDuration, rulerWidth), [totalDuration, rulerWidth])
  const ticks = useMemo(()=>{
    const arr: number[] = []
    if (!totalDuration || !tickStep) return arr
    for (let t=0; t<=totalDuration+1e-6; t+=tickStep) arr.push(Math.min(t, totalDuration))
    return arr
  }, [totalDuration, tickStep])
  const [mounted, setMounted] = useState(false)
  useEffect(()=>{ setMounted(true) }, [])
  // Defer selection-dependent rendering to client to avoid SSR/CSR mismatch when localStorage-initialized scenes differ
  const hydratedSelected = mounted ? selected : undefined
  useEffect(()=>{
    if (typeof window === 'undefined') return
    if (!localStorage.getItem('scenecraft-onboarded')) {
      toast.info('Tip: Use J/K/L to scrub & play. X to split, Delete to remove.', { duration: 6000, icon: <Info size={16}/> })
      localStorage.setItem('scenecraft-onboarded','1')
    }
  }, [])

  const [expanded, setExpanded] = useState(false)
  const [previewWidth, setPreviewWidth] = useState(720)
  const fileInputRef = useRef<HTMLInputElement>(null)
  // Timeline playback state
  const [isPlaying, setIsPlaying] = useState(false)
  const playModeRef = useRef<'timeline'|'single'>('timeline')
  const ensureSelected = () => {
    if (!hydratedSelected && timeline.length > 0) setSelectedId(timeline[0].id)
  }
  useEffect(()=>{
    // Auto-advance through timeline when in timeline mode
    if (!isPlaying) return
    const clip = hydratedSelected
    if (!clip) return
    const nearEnd = (currentTime >= ((clip.out ?? clip.duration) - 0.02)) && (clip.duration > 0)
    if (nearEnd) {
      if (playModeRef.current === 'single') { setIsPlaying(false); return }
      const idx = timeline.findIndex(c => c.id === clip.id)
      const next = idx >= 0 && idx + 1 < timeline.length ? timeline[idx + 1] : undefined
      if (next) {
        setSelectedId(next.id)
        // allow video to swap then seek & play
        setTimeout(()=>{ playerRef.current?.seekTo(next.in ?? 0); playerRef.current?.play?.() }, 80)
      } else {
        setIsPlaying(false)
      }
    }
  }, [currentTime, hydratedSelected, isPlaying, timeline])

  // Voice-over state
  const [voiceUrl, setVoiceUrl] = useState<string | undefined>()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  useEffect(()=>{
    if (voiceUrl) {
      audioRef.current = new Audio(voiceUrl)
    } else {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null }
    }
  }, [voiceUrl])
  const syncPlay = (mode: 'timeline'|'single' = 'timeline') => {
    playModeRef.current = mode
    ensureSelected()
    const clip = hydratedSelected || (timeline[0] as any)
    if (!clip) { toast.message('Add a scene first'); return }
    // Seek to clip in and play
    setTimeout(()=>{ playerRef.current?.seekTo(clip.in ?? 0); playerRef.current?.play?.() }, 40)
    if (audioRef.current) { try { audioRef.current.currentTime = 0; audioRef.current.play() } catch {} }
    setIsPlaying(true)
  }
  const syncPause = () => {
    playerRef.current?.pause?.()
    if (audioRef.current) { try { audioRef.current.pause() } catch {} }
    setIsPlaying(false)
  }
  // Keyboard shortcuts: J (back), K (pause), L (forward), X (split demo), Delete (remove)
  useEffect(()=>{
    const onKey=(e: KeyboardEvent)=>{
      if (!playerRef.current) return
      if (['INPUT','TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return
      if (e.key==='k') { playerRef.current.togglePlay?.(); e.preventDefault() }
      else if (e.key==='l') { playerRef.current.seekBy?.(5); e.preventDefault() }
      else if (e.key==='j') { playerRef.current.seekBy?.(-5); e.preventDefault() }
      else if (e.key.toLowerCase()==='x') { toast.message('Split (demo)'); e.preventDefault() }
      else if (e.key==='Delete' && selected) { removeFromTimeline(selected.id); e.preventDefault() }
    }
    window.addEventListener('keydown', onKey)
    return ()=>window.removeEventListener('keydown', onKey)
  }, [selected, removeFromTimeline])

  // Render a minimal shell on SSR / before mount to avoid any server/client markup drift
  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-6 sm:py-8 grid grid-cols-1 2xl:grid-cols-12 gap-4 sm:gap-6">
        <aside className="2xl:col-span-3 grid gap-4 sm:gap-6">
          <div className="card p-5">
            <div className="h-6 w-48 bg-surface-hover rounded mb-4" />
            <div className="h-24 bg-surface-hover rounded" />
          </div>
          <div className="card p-4">
            <div className="h-6 w-40 bg-surface-hover rounded mb-3" />
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-28 bg-surface-hover rounded" />
              ))}
            </div>
          </div>
        </aside>
        <section className="2xl:col-span-6 grid gap-4 sm:gap-6">
          <div className="card p-3 sm:p-4">
            <div className="aspect-video rounded-lg bg-black/80" />
            <div className="mt-3 h-9 bg-surface-hover rounded" />
          </div>
          <div className="card p-3 sm:p-4">
            <div className="h-6 w-28 bg-surface-hover rounded mb-3" />
            <div className="h-24 bg-surface-hover rounded" />
          </div>
        </section>
        <aside className="2xl:col-span-3">
          <div className="card p-4">
            <div className="h-6 w-24 bg-surface-hover rounded mb-3" />
            <div className="h-24 bg-surface-hover rounded" />
          </div>
        </aside>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 py-6 sm:py-8 grid grid-cols-1 2xl:grid-cols-12 gap-4 sm:gap-6">
      {/* left: assets */}
      <aside className="2xl:col-span-3 grid gap-4 sm:gap-6">
        <div className="card p-5 animate-fade-up">
          <div className="flex items-center justify-between">
            <div className="font-medium flex items-center gap-2"><Wand2 size={16}/> Prompt to Scenes</div>
            <div className="text-text-muted text-sm">Describe what you want to animate</div>
          </div>
          <div className="mt-4 grid gap-3">
            <div className="rounded-xl border border-surface-border bg-bg focus-within:ring-2 focus-within:ring-blue-500/50">
              <input
                className="w-full bg-transparent px-4 py-3 text-base md:text-[15px] outline-none"
                value={prompt}
                onChange={(e)=>setPrompt(e.target.value)}
                onKeyDown={onPromptKeyDown}
                placeholder="Describe the scene you want... (Cmd/Ctrl+Enter to generate)"
              />
              <div className="flex items-center gap-3 px-3 pb-3">
                <label className="text-xs text-text-muted">Quality</label>
                <select className="input w-[140px]" value={quality} onChange={(e)=>setQuality((e.target.value as any)||'low')}>
                  <option value="low">Low (fast)</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <div className="ml-auto" />
                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
                  <Sparkles size={16} /> {loading ? 'Generating…' : 'Generate'}
                </button>
              </div>
            </div>
            {loading && <div className="pt-2"><LoadingReactor message="Creating with love" /></div>}
          </div>
        </div>

  <div className="card p-4 animate-fade-up">
          <div className="flex items-center justify-between">
            <div className="font-medium">Project Overview</div>
            <div className="text-sm text-text-muted">Generated Scenes · Click to add, or use actions</div>
          </div>
          <div className="mt-3 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {loading && Array.from({length:6}).map((_,i)=>(
              <div key={i} className="rounded-lg overflow-hidden border border-surface-border bg-bg">
                <div className="h-28 bg-surface-hover [background:linear-gradient(110deg,rgba(27,33,48,0.8),rgba(27,33,48,0.8)),_linear-gradient(110deg,#1B2130,45%,#2C364A,55%,#1B2130)] bg-[length:100%_100%,200%_100%] animate-shimmer" />
                <div className="p-2 h-8 bg-surface" />
              </div>
            ))}
            {mounted && scenes.map(s => (
              <div key={s.id} className="group rounded-lg overflow-hidden border border-surface-border bg-bg hover:border-accent/60">
                <button className="w-full text-left" onClick={()=>{ const id = addPrompt(s); setSelectedId(id) }}>
                  {s.url ? (
                    <video src={s.url} className="h-28 w-full object-cover bg-black" muted playsInline />
                  ) : (
                    <div className="h-28 bg-surface-hover" />
                  )}
                </button>
                <div className="p-2 text-sm flex items-center gap-2">
                  <div className="line-clamp-2 text-text-muted group-hover:text-text flex-1">{s.title}</div>
                  <div className="flex items-center gap-1">
                    <button
                      className="chip text-xs"
                      title="Play"
                      onClick={(e)=>{ e.stopPropagation(); const id = addPrompt(s); setSelectedId(id); setTimeout(()=>syncPlay('single'), 30) }}
                    >▶ Play</button>
                    <a
                      className="chip text-xs"
                      title="Download"
                      href={s.url || '#'} download
                      onClick={(e)=>{ if (!s.url) { e.preventDefault(); toast.message('No file') }}}
                    >⬇ Download</a>
                    <button
                      className="chip text-xs"
                      title="Remove from library"
                      onClick={(e)=>{ e.stopPropagation(); removeScene(s.id) }}
                    >❌ Remove</button>
                  </div>
                </div>
              </div>
            ))}
            {!mounted && (
              <div className="col-span-full text-center text-text-muted text-sm">Type a prompt and generate your first scene.</div>
            )}
            {mounted && !loading && scenes.length === 0 && (
              <div className="col-span-full text-center text-text-muted text-sm">Type a prompt and generate your first scene.</div>
            )}
          </div>
        </div>
      </aside>

      {/* center: preview */}
      <section className="2xl:col-span-6 grid gap-4 sm:gap-6">
        <div className="card p-3 sm:p-4 animate-scale-in">
          <div className="mx-auto w-full" style={{ maxWidth: expanded ? 1200 : previewWidth }}>
            {hydratedSelected ? (
              <VideoPlayer ref={playerRef} src={hydratedSelected.url || ''} onSplit={()=>toast.message('Split (demo)')} onRemove={()=>hydratedSelected && removeFromTimeline(hydratedSelected.id)} onTime={(t,d)=>{
                setCurrentTime(t)
                setDuration(d)
                const off = offsets.get(hydratedSelected.id) ?? 0
                const localIn = hydratedSelected.in ?? 0
                const effLen = clipLen(hydratedSelected)
                const local = Math.max(0, Math.min(effLen, t - localIn))
                setGlobalTime(off + local)
              }} />
            ) : (
              <div className="aspect-video rounded-lg bg-black/80 grid place-items-center text-text-muted">No scene selected</div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2 items-center">
            {!isPlaying ? (
              <button className="btn btn-primary" onClick={()=>syncPlay('timeline')}><Play size={16}/> Play</button>
            ) : (
              <button className="btn btn-primary" onClick={syncPause}><Pause size={16}/> Pause</button>
            )}
            <button className="btn btn-outline"><Volume2 size={16}/> Mute</button>
            <button className="btn btn-outline"><Type size={16}/> Captions</button>
            <button className="btn btn-outline" onClick={()=>{ if (!hydratedSelected) return toast.message('Select a clip'); updateClip(hydratedSelected.id, { out: Math.min((hydratedSelected.out ?? hydratedSelected.duration)+0.5, hydratedSelected.duration) }) }}>Increase</button>
            <button className="btn btn-outline" onClick={()=>{ if (!hydratedSelected) return toast.message('Select a clip'); updateClip(hydratedSelected.id, { out: Math.max((hydratedSelected.out ?? hydratedSelected.duration)-0.5, (hydratedSelected.in ?? 0) + 0.2) }) }}>Decrease</button>
            <button className="btn btn-ghost"><Mic size={16}/> Voice</button>
            <button className="btn btn-ghost" onClick={()=>fileInputRef.current?.click()}><Upload size={16}/> Media</button>
      <input ref={fileInputRef} type="file" className="sr-only" accept="video/*" onChange={async (e)=>{
              const f = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              if (!f) return
              try {
        // Create a local object URL and add as a scene
        const url = URL.createObjectURL(f)
        const scene = { id: `up-${Math.floor(Math.random()*1e9)}`, title: f.name, url }
        addScene(scene as any)
        const id = addPrompt(scene as any)
        setSelectedId(id)
        toast.success('Added to timeline')
              } catch (err: any) {
                toast.error(err?.message || 'Upload failed')
              }
            }} />
            <div className="ml-auto flex items-center gap-1">
              <span className="text-xs text-text-muted mr-1">Size</span>
              <button className="btn btn-ghost btn-sm" onClick={()=>{ setExpanded(false); setPreviewWidth(480) }}>Sm</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>{ setExpanded(false); setPreviewWidth(720) }}>Md</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>{ setExpanded(false); setPreviewWidth(960) }}>Lg</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>setExpanded(v=>!v)}>{expanded? <Minimize2 size={14}/> : <Maximize2 size={14}/> }</button>
            </div>
          </div>
        </div>

  <div className="card p-3 sm:p-4">
            <div className="flex items-center justify-between">
            <div className="font-medium">Timeline</div>
            <div className="flex items-center gap-2 text-text-muted">
              <button className="btn btn-outline" onClick={()=>{ if (hydratedSelected) { const t=currentTime; /* split at playhead */ (useStudioStore.getState() as any).splitClip?.(hydratedSelected.id, t); } else { toast.message('Select a clip to split') } }}><Scissors size={16}/> Split</button>
              <button className="btn btn-danger" onClick={()=>{ if (hydratedSelected) removeFromTimeline(hydratedSelected.id); else toast.message('Select a clip to delete') }}><Trash2 size={16}/> Delete</button>
              <button className="btn btn-primary" onClick={async()=>{ await exportProject(); toast.success('Export started') }}><Download size={16}/> Export</button>
            </div>
          </div>

          <DndContext sensors={sensors} onDragEnd={onDragEnd} collisionDetection={closestCenter}>
            <SortableContext items={timeline.map(t=>t.id)} strategy={verticalListSortingStrategy}>
              {/* time ruler */}
              <div className="mt-3 select-none">
                <div className="flex items-center gap-3 text-xs text-text-muted">
                  <div className="w-12" />
                  <div ref={rulerRef} className="relative flex-1 h-6"
                    onMouseDown={(e)=>{
                      const el = e.currentTarget as HTMLDivElement
                      const rect = el.getBoundingClientRect()
                      const toTime = (x:number)=> snapTime(((x - rect.left)/rect.width) * (totalDuration || 0), totalDuration)
                      const setFromX = (x:number)=> {
                        const t = toTime(x)
                        // Seek globally across stacked timeline
                        const find = timeline.find(c=>{
                          const start = offsets.get(c.id) ?? 0
                          const end = start + clipLen(c)
                          return t >= start && t <= end + 1e-6
                        })
                        if (!find) return
                        if (hydratedSelected?.id !== find.id) setSelectedId(find.id)
                        const start = offsets.get(find.id) ?? 0
                        const local = (find.in ?? 0) + (t - start)
                        playerRef.current?.seekTo(local)
                      }
                      setFromX(e.clientX)
                      const onMove = (ev: MouseEvent)=> setFromX(ev.clientX)
                      const onUp = ()=>{ window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
                      window.addEventListener('mousemove', onMove)
                      window.addEventListener('mouseup', onUp)
                    }}
                  >
                    <div className="absolute inset-0" style={{backgroundImage:'repeating-linear-gradient(90deg,transparent,transparent 48px,#232a3a 48px,#232a3a 49px)'}} />
                    <div className="absolute inset-0" style={{backgroundImage:'repeating-linear-gradient(90deg,transparent,transparent 9px,#232a3a 9px,#232a3a 10px)'}} />
                    {/* tick labels */}
                    <div className="absolute inset-0">
                      {ticks.map((t,i)=>{
                        const pct = duration ? (t / duration) * 100 : 0
                        return (
                          <div key={`${t}-${i}`} className="absolute top-3 -translate-x-1/2 text-[10px] text-text-muted"
                            style={{ left: `${pct}%` }}>
                            {formatTime(t)}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <div className="w-28 text-right">{formatTime(globalTime)} / {formatTime(totalDuration)}</div>
                </div>
              </div>

              {/* tracks */}
              <div className="mt-2 space-y-2 max-h-[360px] overflow-y-auto pr-1 sm:pr-2 relative">
                {/* playhead */}
                <div className="pointer-events-none absolute left-[var(--x,0px)] top-0 bottom-0 w-0.5 bg-accent" style={{ transform: `translateX(${totalDuration ? (globalTime/totalDuration)*100 : 0}%)` }} />
                {timeline.map(clip => (
                  <div key={clip.id} className={cn('rounded-md border bg-bg', 'border-surface-border', selectedId===clip.id && 'border-accent')} onClick={()=>setSelectedId(clip.id)}>
                    <div className="flex items-center gap-3 p-3">
                      <Image alt="thumb" className="h-10 w-16 object-cover rounded bg-surface-hover" src={`/api/thumbnail?t=${encodeURIComponent(clip.title)}`} width={64} height={40} unoptimized />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm truncate">{clip.title}</div>
                        <div className="text-xs text-text-muted">{(clip.in ?? 0).toFixed(1)}s – {(clip.out ?? clip.duration).toFixed(1)}s • {clip.duration.toFixed(1)}s</div>
                      </div>
                      <button className="chip" onClick={()=>removeFromTimeline(clip.id)}>Remove</button>
                    </div>
                    {/* AV tracks look */}
                    <div className="px-3 pb-3">
                      {/* V1 */}
                      <div className="text-[10px] text-text-muted mb-1">V1</div>
            <div className="relative h-8 bg-surface-hover rounded overflow-hidden cursor-pointer"
                        onClick={(e)=>{
                          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
              const pct = (e.clientX - rect.left)/rect.width
              const len = clipLen(clip)
              const local = (clip.in ?? 0) + pct * len
              playerRef.current?.seekTo(snapTime(local, clip.duration))
                        }}
                        onMouseDown={(e)=>{
                          // Drag body to slip edit (move in/out together)
                          // Ignore if starting on handles (near edges 8px)
                          const el = e.currentTarget as HTMLDivElement
                          const rect = el.getBoundingClientRect()
                          const edge = 10
                          const x = e.clientX - rect.left
                          if (x <= edge || x >= rect.width - edge) return // handles will take over
                          if (!selected || selected.id !== clip.id) setSelectedId(clip.id)
                          const startX = e.clientX
                          const startIn = clip.in ?? 0
                          const startOut = clip.out ?? clip.duration
                          const pxToTime = (dx:number)=> (dx/rect.width) * (clipLen(clip))
                          const onMove = (ev: MouseEvent)=>{
                            const dt = pxToTime(ev.clientX - startX)
                            let newIn = snapTime(startIn + dt, clip.duration)
                            let newOut = snapTime(startOut + dt, clip.duration)
                            const len = (startOut - startIn)
                            if (newIn < 0) { newIn = 0; newOut = snapTime(newIn + len, clip.duration) }
                            if (newOut > (clip.duration)) { newOut = clip.duration; newIn = snapTime(newOut - len, clip.duration) }
                            updateClip(clip.id, { in: newIn, out: newOut })
                          }
                          const onUp = ()=>{ window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
                          window.addEventListener('mousemove', onMove)
                          window.addEventListener('mouseup', onUp)
                        }}
                      >
                        <div className="absolute inset-0 opacity-30" style={{backgroundImage:'repeating-linear-gradient(90deg,transparent,transparent 12px,#232a3a 12px,#232a3a 13px)'}} />
                        <div className="absolute inset-y-0 left-0 w-1.5 bg-accent cursor-ew-resize" title="Trim in"
                          onMouseDown={(e)=>{
                            e.preventDefault();
                            const rect = (e.currentTarget.parentElement as HTMLDivElement).getBoundingClientRect();
                            const onMove = (ev: MouseEvent)=>{
                                if (!selected) return; const pct=(ev.clientX-rect.left)/rect.width; const t=snapTime(pct*clipLen(clip), clipLen(clip));
                              const cur = useStudioStore.getState().timeline.find(c=>c.id===selected.id)
                              if (!cur) return
                                const maxIn = Math.max(0, Math.min((cur.out ?? cur.duration) - 0.1, (cur.in ?? 0) + t));
                              updateClip(selected.id, { in: maxIn });
                            }
                            const onUp = ()=>{ window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
                            window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
                          }}
                        />
                        <div className="absolute inset-y-0 right-0 w-1.5 bg-accent cursor-ew-resize" title="Trim out"
                          onMouseDown={(e)=>{
                            e.preventDefault();
                            const rect = (e.currentTarget.parentElement as HTMLDivElement).getBoundingClientRect();
                            const onMove = (ev: MouseEvent)=>{
                                if (!selected) return; const pct=(ev.clientX-rect.left)/rect.width; const t=snapTime(pct*clipLen(clip), clipLen(clip));
                              const cur = useStudioStore.getState().timeline.find(c=>c.id===selected.id)
                              if (!cur) return
                                const minOut = Math.min(cur.duration, Math.max((cur.in ?? 0) + 0.1, (cur.in ?? 0) + t));
                              updateClip(selected.id, { out: minOut });
                            }
                            const onUp = ()=>{ window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
                            window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
                          }}
                        />
                      </div>
                      {/* A1 */}
                      <div className="mt-2 text-[10px] text-text-muted mb-1">A1</div>
                      <div className="relative h-6 bg-surface-hover/70 rounded overflow-hidden" />
                    </div>
                  </div>
                ))}
                {timeline.length === 0 && (
                  <div className="text-text-muted">Add scenes to build your story…</div>
                )}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      </section>

      {/* right: inspector */}
      <aside className="2xl:col-span-3 grid gap-6">
        <div className="card p-4">
          <div className="font-medium">Inspector</div>
      {hydratedSelected ? (
            <div className="mt-3 grid gap-3 text-sm">
              <div className="text-text-muted">Title</div>
        <input className="input" value={hydratedSelected.title} readOnly />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="text-text-muted mb-1">In</div>
          <input className="input" value={(hydratedSelected.in ?? 0)} readOnly />
                </div>
                <div>
                  <div className="text-text-muted mb-1">Out</div>
          <input className="input" value={(hydratedSelected.out ?? hydratedSelected.duration)} readOnly />
                </div>
                <div>
                  <div className="text-text-muted mb-1">Duration</div>
          <input className="input" value={hydratedSelected.duration} readOnly />
                </div>
              </div>
              <button className="btn btn-outline w-fit"><Square size={14}/> Set Poster Frame</button>
            </div>
          ) : (
            <div className="text-text-muted mt-3 text-sm">Select a clip to edit properties.</div>
          )}
        </div>
        {/* Voice-over Panel */}
        <div className="card p-4">
          <div className="font-medium flex items-center gap-2"><Mic size={14}/> Voice-over</div>
          <div className="mt-3 grid gap-3 text-sm">
            <div className="flex items-center gap-2">
              <VoiceRecorder onRecorded={(url)=>{ setVoiceUrl(url); toast.success('Recorded voice-over added') }} />
              <label className="btn btn-outline">
                <Upload size={14}/> Upload
                <input type="file" className="sr-only" accept="audio/*" onChange={(e)=>{
                  const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''
                  if (!f) return
                  const url = URL.createObjectURL(f)
                  setVoiceUrl(url)
                  toast.success('Voice-over uploaded')
                }} />
              </label>
            </div>
            {voiceUrl ? (
              <div className="flex items-center gap-2 text-xs">
                <audio src={voiceUrl} controls className="flex-1" />
                <button className="chip" onClick={()=>setVoiceUrl(undefined)}>Remove</button>
              </div>
            ) : (
              <div className="text-text-muted text-xs">No voice-over yet.</div>
            )}
          </div>
        </div>
        {/* Export Section */}
        <div className="card p-4">
          <div className="font-medium">Export</div>
          <div className="mt-3 grid gap-2 text-sm">
            <button className="btn btn-primary" onClick={()=>{
              const manifest = {
                timeline: timeline.map(t=>({ id: t.id, title: t.title, url: t.url, in: t.in ?? 0, out: t.out ?? t.duration, duration: t.duration })),
                voiceover: voiceUrl || null,
              }
              const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = 'project-manifest.json'
              a.click()
              URL.revokeObjectURL(a.href)
            }}>Download Project Manifest</button>
            <button className="btn btn-outline" onClick={async()=>{ await exportProject(); toast.success('Server export started') }}>Render on Server</button>
          </div>
        </div>
      </aside>
    </div>
  )
}
