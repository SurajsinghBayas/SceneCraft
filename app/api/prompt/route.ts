import { NextResponse } from 'next/server'

const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL ?? 'http://localhost:8000'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { prompt, quality } = body

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt required' }, { status: 400 })
    }

    // Proxy request to Python FastAPI backend (4-agent pipeline)
    const backendRes = await fetch(`${PYTHON_BACKEND_URL}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, quality: quality ?? 'low' }),
      // 10-minute timeout to accommodate Manim rendering
      signal: AbortSignal.timeout(600_000),
    })

    const data = await backendRes.json()

    if (!backendRes.ok) {
      return NextResponse.json(
        { error: data?.detail || data?.error || 'Backend error' },
        { status: backendRes.status }
      )
    }

    // Return same shape as before so the frontend is completely unchanged
    return NextResponse.json({
      manimCode: data.manimCode,
      videoUrl: data.videoUrl,
    })
  } catch (e: any) {
    const msg = e?.message || 'Server error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
