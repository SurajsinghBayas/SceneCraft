"use client";
import React, { useState, useEffect } from 'react';
import { Wand2, Film, Waves, Library, PanelTopOpen, Blocks, Cpu, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import PromptForm from '@/components/prompt-form';
import VideoPreview from '@/components/video-preview';
import LoadingReactor from '@/components/loading-reactor';
import FriendlyError from '@/components/friendly-error';

function Section({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-6 ${className}`}>{children}</section>
  )
}

export default function Home() {
  const [result, setResult] = useState<{ manimCode: string, videoUrl: string, prompt: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ id?: string, prompt: string, videoUrl: string, timestamp: number }>>([]);

  // Load history: prefer localStorage first for instant UI, then try API
  useEffect(() => {
    try {
      const raw = localStorage.getItem('sc.history')
      if (raw) {
        try { const local = JSON.parse(raw); if (Array.isArray(local)) setHistory(local) } catch { /* ignore malformed */ }
      }
    } catch {}
    (async () => {
      try {
        const res = await fetch('/api/history');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setHistory(data);
            try { localStorage.setItem('sc.history', JSON.stringify(data)); } catch {}
          }
        }
      } catch {}
    })();
  }, []);

  async function handleResult(data: { manimCode: string, videoUrl: string, prompt: string }) {
    setLoading(true);
  setError(null);
    await new Promise(res => setTimeout(res, 1200));
    setResult(data);
    // Optimistically add to history (local), then attempt DB save
    const optimistic = { id: `local-${Date.now()}`, prompt: data.prompt, videoUrl: data.videoUrl, timestamp: Date.now() };
    setHistory(prev => {
      const next = [optimistic, ...prev];
      try { localStorage.setItem('sc.history', JSON.stringify(next)); } catch {}
      return next;
    });
    try {
      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: optimistic.prompt, videoUrl: optimistic.videoUrl, timestamp: optimistic.timestamp }),
      });
      if (res.ok) {
        const saved = await res.json();
        setHistory(prev => {
          const replaced = prev.map(h => (h.id === optimistic.id ? saved : h));
          try { localStorage.setItem('sc.history', JSON.stringify(replaced)); } catch {}
          return replaced;
        });
      }
    } catch {}
    setLoading(false);
  }

  return (
    <div>
      {/* hero */}
      <div className="border-b border-surface-border">
  <Section className="py-16 md:py-24">
          <div className="text-center animate-fade-up">
            <div className="inline-flex items-center gap-2 chip mb-6">
              <Wand2 size={16} /> From idea to polished video
            </div>
            <h1 className="text-4xl md:text-6xl font-semibold leading-tight">
              What should we craft today?
            </h1>
            <p className="mt-5 text-lg text-text-muted max-w-3xl mx-auto">
              Create stunning animated explainers by describing what you want. Get clean, frame‑safe visuals and download in HD—fast.
            </p>
            <div className="mt-8 max-w-2xl mx-auto">
              <PromptForm
                onResult={handleResult}
                onLoadingChange={(isLoading) => {
                  setLoading(isLoading);
                  if (isLoading) {
                    // Hide any previous preview immediately so it doesn't flash
                    setResult(null);
                    setError(null);
                  }
                }}
                onRecord={(entry) => {
                  const record = { id: `local-${Date.now()}`, prompt: entry.prompt, videoUrl: entry.videoUrl || '', timestamp: entry.timestamp };
                  setHistory(prev => {
                    const next = [record, ...prev];
                    try { localStorage.setItem('sc.history', JSON.stringify(next)); } catch {}
                    return next;
                  });
                }}
                onError={(msg) => {
                  setError(msg || 'Something went wrong');
                }}
              />
              {loading && (<LoadingReactor message="Creating with love" />)}
              {!loading && error && (
                <FriendlyError message={"We couldn't create that just now."} hint="Try again in a little while or modify your prompt." />
              )}
              {result && !loading && !error && (
                <VideoPreview videoUrl={result.videoUrl} autoPlay />
              )}

              {/* Recent history: styled like Generated Scenes */}
              <div className="mt-8 text-left">
                <h3 className="text-lg font-semibold mb-3">Recent history</h3>
                {history.slice(0, 8).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                    {history.slice(0, 8).map((item, idx) => (
                      <div key={item.id || idx} className="group rounded-lg overflow-hidden border border-surface-border bg-bg hover:border-accent/60">
                        <button
                          className="w-full text-left"
                          onClick={() => setResult({ manimCode: '', videoUrl: item.videoUrl, prompt: item.prompt })}
                          title={item.prompt}
                        >
                          {item.videoUrl ? (
                            <video src={item.videoUrl} className="h-28 w-full object-cover bg-black" muted playsInline />
                          ) : (
                            <div className="h-28 w-full grid place-items-center bg-surface-hover text-[11px] text-text-muted">No video</div>
                          )}
                        </button>
                        <div className="p-2 text-sm flex items-center gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-[11px] text-text-muted mb-1">{(() => { try { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.timestamp)); } catch { return new Date(item.timestamp).toISOString(); } })()}</div>
                            <div className="line-clamp-2 text-text-muted group-hover:text-text" title={item.prompt}>{item.prompt}</div>
                          </div>
                          <button
                            className="chip text-xs"
                            title="Remove from history"
                            onClick={(e) => {
                              e.stopPropagation();
                              setHistory(prev => {
                                const next = prev.filter(h => (item.id ? h.id !== item.id : (h.timestamp !== item.timestamp || h.prompt !== item.prompt)));
                                try { localStorage.setItem('sc.history', JSON.stringify(next)); } catch {}
                                return next;
                              })
                            }}
                          >Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-text-muted">No previous items yet.</div>
                )}
              </div>
            </div>
            {/* Large history section removed in favor of compact recent history below preview */}
            <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <a href="#features" className="btn btn-primary btn-lg">Explore Features</a>
            </div>

            <div className="mt-12 card p-2 animate-scale-in">
              <div className="rounded-lg bg-bg p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-left">
                  <div className="text-sm text-text-muted">Step 1</div>
                  <div className="font-medium">Prompt</div>
                </div>
                <div className="text-left">
                  <div className="text-sm text-text-muted">Step 2</div>
                  <div className="font-medium">Generate</div>
                </div>
                <div className="text-left">
                  <div className="text-sm text-text-muted">Step 3</div>
                  <div className="font-medium">Preview & Download</div>
                </div>
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* features */}
  <Section id="features" className="py-16 md:py-20 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {[
          { icon: Film, title: 'Crisp animations', desc: 'Generate visual scenes for algorithms, math, flows, and more.' },
          { icon: Cpu, title: 'Fast generation', desc: 'From prompt to polished video in minutes—optimized for speed.' },
          { icon: ShieldCheck, title: 'Frame‑safe layouts', desc: 'No overlap, no clipping. Content stays inside the frame by design.' },
          { icon: Waves, title: 'Clean aesthetic', desc: 'No gradients—just clean surfaces, sharp lines, and smooth shadows.' },
          { icon: Library, title: 'HD export', desc: 'Download MP4 and share anywhere. Looks great in presentations and docs.' },
          { icon: Blocks, title: 'Smart prompts', desc: 'Get started with curated starters for DSA, math proofs, flows, and more.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card p-6 transition-transform hover:translate-y-[-2px] animate-fade-up">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-surface-hover grid place-items-center"><Icon size={18} /></div>
              <div className="font-medium">{title}</div>
            </div>
            <p className="mt-3 text-text-muted text-sm">{desc}</p>
          </div>
        ))}
      </Section>

      {/* workflow */}
      <div className="border-y border-surface-border bg-surface">
        <Section id="workflow" className="py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="card p-6">
              <div className="text-sm text-text-muted mb-2">Workflow</div>
              <div className="font-semibold">From idea to polished video in minutes</div>
              <p className="text-text-muted mt-3 text-sm">One cohesive flow designed for speed and clarity. No gradients—just clean surfaces, sharp lines, and smooth shadows.</p>
              {/* Studio CTA removed */}
            </div>
              <div className="card p-2">
                <div className="bg-bg rounded-lg p-6 grid gap-4">
                  <div className="flex items-center gap-2">
                    <PanelTopOpen size={16} className="text-text-muted" /> Prompt
                  </div>
                  <div className="h-10 rounded-md bg-surface-hover" />
                  <div className="flex items-center gap-2 mt-2">
                    <Blocks size={16} className="text-text-muted" /> Preview
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-16 rounded-md bg-surface-hover" />
                    <div className="h-16 rounded-md bg-surface-hover" />
                    <div className="h-16 rounded-md bg-surface-hover" />
                  </div>
                  <div className="mt-2 text-sm text-text-muted">Download</div>
                  <div className="h-16 rounded-md bg-surface-hover" />
                </div>
              </div>
          </div>
        </Section>
      </div>

      {/* cta */}
      <Section id="pricing" className="py-20 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-semibold">Create your first explainer in minutes</h2>
          <p className="text-text-muted mt-3">Free to try. Keep everything you make. Upgrade when you need more power.</p>
          {/* Studio CTA removed */}
        </div>
      </Section>
    </div>
  )
}
