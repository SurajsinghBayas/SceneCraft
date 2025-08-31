// Minimal LLM stub: deterministically generate Manim code from a prompt.
// Later, replace with a real provider (OpenAI, Azure OpenAI, etc.).

export type GeneratedManim = {
  title: string
  manimCode: string
}

export async function generateManimFromPrompt(prompt: string): Promise<GeneratedManim> {
  const safeTitle = prompt?.trim()?.slice(0, 60) || 'Generated Scene'
  const title = safeTitle.replace(/\s+/g, ' ').trim()
  const className = 'AutoScene'
  const code = `from manim import *\n\nclass ${className}(Scene):\n    def construct(self):\n        title = Text("${escapeForPyString(title)}").scale(0.9)\n        subtitle = Text("${escapeForPyString(prompt || '')}").scale(0.5).next_to(title, DOWN)\n        self.play(Write(title))\n        self.play(FadeIn(subtitle))\n        self.wait(2)\n`
  return { title, manimCode: code }
}

function escapeForPyString(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}
