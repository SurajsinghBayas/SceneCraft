import { NextResponse } from 'next/server'
import { generateManimScript } from '@/lib/gemini'
import { generateManimFromPrompt } from '@/lib/ai'
import { runManimScript } from '@/lib/manim'

export async function POST(req: Request) {
  try {
  const { prompt, quality } = await req.json();
    if (!prompt) return NextResponse.json({ error: 'Prompt required' }, { status: 400 });

    // 1. Generate Manim script using Gemini, with local fallback
    let manimCode: string | null = null;
    try {
      manimCode = await generateManimScript(prompt);
    } catch (_) {
      manimCode = null;
    }
    if (!manimCode || !manimCode.trim()) {
      const fallback = await generateManimFromPrompt(prompt);
      manimCode = fallback.manimCode;
    }

    // 2. Run Manim script to produce video
  // Surface script/runtime errors to the client (no fallback video) for debugging
  const q = quality === 'high' || quality === 'medium' || quality === 'low' ? quality : 'low';
  const videoUrl = await runManimScript(manimCode, { surfaceErrors: true, quality: q });
  return NextResponse.json({ manimCode, videoUrl });
  } catch (e: any) {
  // Return raw Python/Manim error so the UI can display it to the user
  return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 });
  }
}
