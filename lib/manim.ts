import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs/promises';
import fsSync from 'fs';

// Runs the Manim script and returns the video file path
type RunOptions = {
  surfaceErrors?: boolean // when true, do not render fallback video or overlay; return errors
  quality?: 'low' | 'medium' | 'high' // render quality preset
}

export async function runManimScript(manimCode: string, opts: RunOptions = {}): Promise<string> {
  // Strip Markdown code fences if present
  let cleanCode = manimCode.trim();
  if (cleanCode.startsWith('```')) {
    cleanCode = cleanCode.replace(/^```[a-zA-Z]*\n?/, '');
    if (cleanCode.endsWith('```')) {
      cleanCode = cleanCode.replace(/```$/, '');
    }
  }

  // Post-process to fix common Manim errors
  // Move font_size from next_to to Tex
  cleanCode = cleanCode.replace(/(next_to\([^)]*),\s*font_size\s*=\s*([0-9]+)\s*\)/g, '$1)');
  cleanCode = cleanCode.replace(/Tex\(("[^"]+"|'[^']+')\)(\.next_to\([^)]*\))/g, (match, label, nextTo) => {
    const fontSizeMatch = match.match(/font_size\s*=\s*([0-9]+)/);
    if (fontSizeMatch) {
      return `Tex(${label}, font_size=${fontSizeMatch[1]})${nextTo}`;
    }
    return match;
  });
  // Remove unsupported keyword arguments from set_fill and set_opacity
  cleanCode = cleanCode.replace(/set_fill\(([^)]*),\s*fill_opacity\s*=\s*([0-9.]+)\s*\)/g, 'set_fill($1)');
  cleanCode = cleanCode.replace(/set_opacity\(([^),]+),\s*[^)]+\)/g, 'set_opacity($1)');

  // Ensure import of manim and numpy when needed
  if (!/from\s+manim\s+import\s+\*/.test(cleanCode)) {
    cleanCode = `from manim import *\n` + cleanCode;
  }
  if (/\bnp\./.test(cleanCode) && !/import\s+numpy\s+as\s+np/.test(cleanCode)) {
    cleanCode = `import numpy as np\n` + cleanCode;
  }

  // Remove/replace unsupported or custom API usages
  cleanCode = cleanCode
    .replace(/\.?set_glow\([^)]*\)/g, '')
    .replace(/\.?set_shade_in_3d\([^)]*\)/g, '')
    .replace(/GlowDot\([^)]*\)/g, 'Dot(radius=0.08, color=YELLOW)')
    .replace(/SVGMobject\([^)]*\)/g, 'Circle(radius=0.6)');

  // Manim v0.19: Remove unsupported 'weight' kwarg on Tex/MathTex/Text
  const stripWeightArgs = (args: string) => args
  .replace(/(^|,)\s*weight\s*=\s*[^,\)\s]+/g, '$1')
  .replace(/(^|,)\s*fontWeight\s*=\s*[^,\)\s]+/g, '$1')
  .replace(/(^|,)\s*lineHeight\s*=\s*[^,\)\s]+/g, '$1')
    .replace(/,\s*,/g, ',')
    .replace(/\(\s*,/g, '(')
    .replace(/,\s*\)/g, ')');
  cleanCode = cleanCode
    .replace(/\b(Tex|MathTex|Text)\s*\(([^)]*)\)/g, (_m, cls, args) => `${cls}(${stripWeightArgs(args)})`);

  // Inject error-display decorator to show Python errors on screen instead of crashing
  const errorDecorator = `\n# === sceneCraft injected: show errors on screen ===\n` +
    `def _sc_show_errors_on_screen(func):\n` +
    `    def _wrapper(self, *args, **kwargs):\n` +
    `        try:\n` +
    `            return func(self, *args, **kwargs)\n` +
    `        except Exception as _e:\n` +
    `            import traceback\n` +
    `            from manim import Text, FadeIn\n` +
    `            tb = traceback.format_exc()\n` +
    `            body = "\n".join(tb.splitlines()[-18:])[:1800]\n` +
    `            title = Text("Try again after some time", font_size=34, color="#f59e0b").move_to([0, 2.8, 0])\n` +
    `            details = Text(body or "Unknown error", font_size=18, color="#ef4444").scale(0.6)\n` +
    `            self.play(FadeIn(title))\n` +
    `            self.play(FadeIn(details))\n` +
    `            self.wait(2)\n` +
    `    return _wrapper\n` +
    `# === end injection ===\n`;

  const shouldInjectOverlay = !opts.surfaceErrors;
  if (shouldInjectOverlay && !cleanCode.includes('_sc_show_errors_on_screen')) {
    // Prepend decorator near top (after first import if present)
    const importMatch = cleanCode.match(/^(.*?from\s+manim\s+import\s+\*[\s\S]*?\n)/);
    if (importMatch) {
      cleanCode = cleanCode.replace(importMatch[1], importMatch[1] + errorDecorator + '\n');
    } else {
      cleanCode = errorDecorator + '\n' + cleanCode;
    }
    // Add decorator above construct definitions
    cleanCode = cleanCode.replace(/\n(\s*)def\s+construct\s*\(\s*self[^)]*\)\s*:/g, '\n$1@_sc_show_errors_on_screen\n$1def construct(self):');
  }

  // Save script to a temp file
  const scriptName = `Scene_${Date.now()}.py`;
  const scriptPath = path.join(process.cwd(), 'tmp', scriptName);
  await fs.mkdir(path.dirname(scriptPath), { recursive: true });
  await fs.writeFile(scriptPath, cleanCode);

  // Prepare video output path
  const videoBase = scriptName.replace('.py', '');
  const videosRoot = path.join(process.cwd(), 'public', 'videos');
  await fs.mkdir(videosRoot, { recursive: true });

  // Detect the scene class name from the script
  const sceneClassMatch = cleanCode.match(/class\s+(\w+)\s*\((?:Scene|ThreeDScene|MovingCameraScene)\)/);
  const sceneClass = sceneClassMatch ? sceneClassMatch[1] : 'Scene';

  // Helper to run docker manim
  async function runDocker(script: string, scene: string, outBase: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const q = opts.quality || 'low';
      const qualityFlag = q === 'high' ? '-qh' : q === 'medium' ? '-qm' : '-ql';
      const dockerArgs = [
        'run', '--rm',
        '-v', `${path.dirname(scriptPath)}:/workspace/tmp`,
        '-v', `${videosRoot}:/workspace/videos`,
        'manimcommunity/manim:stable',
        'manim', `/workspace/tmp/${script}`, scene,
        '--media_dir', '/workspace/videos',
        '-o', outBase,
        qualityFlag
      ];
      const manim = spawn('docker', dockerArgs);
  let stderr = '';
  let stdout = '';
  manim.stderr.on('data', data => { stderr += data.toString(); });
  manim.stdout?.on('data', data => { stdout += data.toString(); });
      manim.on('close', async (code) => {
        if (code === 0) {
          try {
            const file = await findOutputMp4(videosRoot, outBase);
            if (file) {
              // return URL under public
              const relative = file.split('public')[1].replace(/\\/g, '/');
              resolve(relative);
            } else {
              reject(new Error('Video not found after render'));
            }
          } catch (e) {
            reject(e as Error);
          }
        } else {
          const combined = `${stderr}\n${stdout}`.trim() || 'Manim failed';
          reject(new Error(combined));
        }
      });
    });
  }

  // Helper to find the rendered mp4 in videosRoot
  async function findOutputMp4(root: string, outBase: string): Promise<string | null> {
    const matches: string[] = [];
    async function walk(dir: string) {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const ent of entries) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          await walk(full);
        } else if (ent.isFile() && ent.name.endsWith('.mp4')) {
          if (ent.name.replace(/\.mp4$/, '') === outBase || ent.name.includes(outBase)) {
            matches.push(full);
          }
        }
      }
    }
    await walk(root);
    if (matches.length > 0) {
      // pick the latest
      matches.sort((a, b) => fsSync.statSync(b).mtimeMs - fsSync.statSync(a).mtimeMs);
      return matches[0];
    }
    // fallback: pick newest mp4 overall
    const all: string[] = [];
    async function walkAll(dir: string) {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const ent of entries) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) await walkAll(full);
        else if (ent.isFile() && ent.name.endsWith('.mp4')) all.push(full);
      }
    }
    await walkAll(root);
    if (all.length === 0) return null;
    all.sort((a, b) => fsSync.statSync(b).mtimeMs - fsSync.statSync(a).mtimeMs);
    return all[0];
  }

  // Attempt render; on failure, render a friendly fallback scene video.
  try {
    const outUrl = await runDocker(scriptName, sceneClass, videoBase);
    return outUrl;
  } catch (err) {
    if (opts.surfaceErrors) {
      // Propagate raw error for API/UI to display
      throw err instanceof Error ? err : new Error(String(err));
    }
    // Write a fallback script
    const fallback = `from manim import *\n\nclass ErrorScene(Scene):\n    def construct(self):\n        title = Text("Try again after some time", font_size=48, color=YELLOW)\n        details = Text("Render failed", font_size=28, color=RED).next_to(title, DOWN)\n        self.play(Write(title))\n        self.play(Write(details))\n        self.wait(2)\n`;
    const fbName = `Error_${Date.now()}.py`;
    const fbPath = path.join(process.cwd(), 'tmp', fbName);
    await fs.writeFile(fbPath, fallback);
    const url = await runDocker(fbName, 'ErrorScene', `${videoBase}-error`);
    return url;
  }
}
