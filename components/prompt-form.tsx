import { useState } from 'react';

type Quality = 'low' | 'medium' | 'high'

export default function PromptForm({ onResult, onLoadingChange, onRecord, onError }: { onResult: (result: { manimCode: string, videoUrl: string, prompt: string }) => void, onLoadingChange?: (loading: boolean) => void, onRecord?: (entry: { prompt: string; timestamp: number; videoUrl?: string; error?: string }) => void, onError?: (error: string) => void }) {
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState('');
  const [quality, setQuality] = useState<Quality>('low');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    onLoadingChange?.(true);
    try {
      const res = await fetch('/api/prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, quality }),
      });
      let data: any = null;
      try { data = await res.json(); } catch {}
      if (res.ok && data) {
        onResult({ ...data, prompt });
        setPrompt('');
      } else {
        const msg = data?.error || res.statusText || 'Generation error';
        setError(msg);
        onError?.(msg);
        onRecord?.({ prompt, timestamp: Date.now(), error: msg });
      }
    } catch (e: any) {
      const msg = e?.message || 'Network error';
      setError(msg);
      onError?.(msg);
      onRecord?.({ prompt, timestamp: Date.now(), error: msg });
    } finally {
      onLoadingChange?.(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      // submit on Cmd/Ctrl + Enter
      // create a synthetic event to satisfy types
  handleSubmit({ preventDefault() {} } as unknown as React.FormEvent);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 items-center">
      <div className="relative w-full max-w-3xl">
        <div className="rounded-2xl border border-surface-border bg-bg shadow-soft focus-within:ring-2 focus-within:ring-blue-500/60">
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            id="prompt-input"
            placeholder="Describe your explainer video..."
            rows={5}
            className="w-full resize-y rounded-2xl bg-transparent px-5 py-5 md:px-6 md:py-6 text-base md:text-lg leading-relaxed outline-none"
            required
            aria-label="Prompt"
          />
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between px-4 pb-4">
            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="quality" className="text-text-muted">Quality</label>
              <select
                id="quality"
                value={quality}
                onChange={e => setQuality((e.target.value as Quality) || 'low')}
                className="border rounded-md px-2 py-1 bg-surface hover:bg-surface-hover"
              >
                <option value="low">Low (fast)</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl shadow hover:bg-blue-700 transition text-sm md:text-base">
                Generate Video
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Inline error removed; page-level friendly error will display in preview area */}
    </form>
  );
}
