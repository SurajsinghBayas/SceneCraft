"use client"
import { useEffect, useRef, useState } from 'react'

export default function VoiceRecorder({ onRecorded }: { onRecorded: (url: string) => void }) {
  const [recording, setRecording] = useState(false)
  const [supported, setSupported] = useState(false)
  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunks = useRef<BlobPart[]>([])

  useEffect(()=>{ setSupported(typeof window !== 'undefined' && !!(navigator.mediaDevices && window.MediaRecorder)) }, [])

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      mediaRef.current = rec
      chunks.current = []
      rec.ondataavailable = (e)=>{ if (e.data && e.data.size > 0) chunks.current.push(e.data) }
      rec.onstop = ()=>{
        const blob = new Blob(chunks.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        onRecorded(url)
        stream.getTracks().forEach(t=>t.stop())
      }
      rec.start()
      setRecording(true)
    } catch (e) {
      console.warn('Mic permission denied or unsupported', e)
    }
  }

  const stop = () => {
    mediaRef.current?.stop()
    setRecording(false)
  }

  if (!supported) return <div className="text-xs text-text-muted">Recording not supported in this browser.</div>

  return (
    <button className="btn btn-outline" onClick={()=> recording ? stop() : start()}>{recording ? 'Stop' : 'Record'}</button>
  )
}
