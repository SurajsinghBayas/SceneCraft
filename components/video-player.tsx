"use client"
import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react'

type Props = {
  src?: string
  onSplit?: () => void
  onRemove?: () => void
  onTime?: (t: number, duration: number) => void
  // When true, this component will register its own window-level hotkeys (J/K/L/X/Delete)
  // In editors that already handle hotkeys globally, leave this false to avoid double-handling.
  enableHotkeys?: boolean
}

export type VideoPlayerHandle = {
  play: () => void
  pause: () => void
  seekTo: (t: number) => void
  togglePlay: () => void
  seekBy: (delta: number) => void
}

const VideoPlayer = forwardRef<VideoPlayerHandle, Props>(function Player({ src, onSplit, onRemove, onTime, enableHotkeys = false }, ref) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!enableHotkeys) return
    const el = videoRef.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((document.activeElement?.tagName ?? ''))) return
      if (e.key.toLowerCase() === 'j') { el.currentTime = Math.max(0, el.currentTime - 5) }
      if (e.key.toLowerCase() === 'l') { el.currentTime = Math.min(el.duration || Infinity, el.currentTime + 5) }
      if (e.key.toLowerCase() === 'k' || e.code === 'Space') {
        if (el.paused) el.play(); else el.pause()
      }
      if (e.key === 'x' && onSplit) onSplit()
      if (e.key === 'Delete' && onRemove) onRemove()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enableHotkeys, onSplit, onRemove])

  useEffect(() => {
  const el = videoRef.current
    if (!el) return
    const onTimeUpdate = () => onTime?.(el.currentTime, el.duration || 0)
    el.addEventListener('timeupdate', onTimeUpdate)
    return () => el.removeEventListener('timeupdate', onTimeUpdate)
  }, [onTime])

  useImperativeHandle(ref as any, () => ({
    play: () => videoRef.current?.play(),
    pause: () => videoRef.current?.pause(),
    seekTo: (t: number) => { if (videoRef.current) videoRef.current.currentTime = Math.max(0, t) },
    togglePlay: () => {
      const el = videoRef.current
      if (!el) return
      if (el.paused) el.play(); else el.pause()
    },
    seekBy: (delta: number) => {
      const el = videoRef.current
      if (!el) return
      const duration = el.duration || Infinity
      el.currentTime = Math.max(0, Math.min(duration, el.currentTime + delta))
    }
  }), [])

  return (
    <div className="relative">
  <video ref={videoRef} className="aspect-video w-full rounded-lg bg-black" src={src} controls onCanPlay={()=>setReady(true)} />
      {!ready && (
        <div className="absolute inset-0 grid place-items-center text-text-muted">Loading…</div>
      )}
    </div>
  )
})

export default VideoPlayer
