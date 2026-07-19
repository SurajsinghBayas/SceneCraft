"""
Agent 4 – Execution Agent
──────────────────────────
Takes the verified + QC-approved Manim code and renders it
by running the manimcommunity/manim:stable Docker image.

Mirrors the logic from lib/manim.ts but implemented in Python.
Returns the public video URL path (served by Next.js /public/videos/).
"""
import os
import re
import asyncio
import subprocess
import time
from pathlib import Path

# Resolve paths relative to the SceneCraft Next.js project
# New layout (backend/ is INSIDE SceneCraft/):
#   SceneCraft/
#     backend/
#       agents/
#         execution_agent.py   ← __file__
#       main.py
#     public/videos/           ← VIDEOS_DIR
#     tmp/                     ← TMP_DIR
SCENECRAFT_ROOT = Path(__file__).resolve().parent.parent.parent  # agents → backend → SceneCraft
TMP_DIR = SCENECRAFT_ROOT / "tmp"
VIDEOS_DIR = SCENECRAFT_ROOT / "public" / "videos"


def _inject_error_overlay(code: str) -> str:
    """Inject a decorator that shows Python errors on-screen instead of crashing."""
    decorator = '''
# === sceneCraft injected: show errors on screen ===
def _sc_show_errors_on_screen(func):
    def _wrapper(self, *args, **kwargs):
        try:
            return func(self, *args, **kwargs)
        except Exception as _e:
            import traceback
            from manim import Text, FadeIn
            tb = traceback.format_exc()
            body = "\\n".join(tb.splitlines()[-18:])[:1800]
            title = Text("Try again after some time", font_size=34, color="#f59e0b").move_to([0, 2.8, 0])
            details = Text(body or "Unknown error", font_size=18, color="#ef4444").scale(0.6)
            self.play(FadeIn(title))
            self.play(FadeIn(details))
            self.wait(2)
    return _wrapper
# === end injection ===
'''
    import_match = re.search(r'^(.*?from\s+manim\s+import\s+\*[\s\S]*?\n)', code)
    if import_match:
        code = code.replace(import_match.group(1), import_match.group(1) + decorator + '\n')
    else:
        code = decorator + '\n' + code

    code = re.sub(
        r'\n(\s*)def\s+construct\s*\(\s*self[^)]*\)\s*:',
        r'\n\1@_sc_show_errors_on_screen\n\1def construct(self):',
        code,
    )
    return code


def _detect_scene_class(code: str) -> str:
    m = re.search(r'class\s+(\w+)\s*\((?:Scene|ThreeDScene|MovingCameraScene)\)', code)
    return m.group(1) if m else 'Scene'


async def _find_output_mp4(root: Path, out_base: str) -> Path | None:
    """Find the rendered mp4, preferring one that matches out_base."""
    matches = []
    for mp4 in root.rglob('*.mp4'):
        name = mp4.stem
        if name == out_base or out_base in name:
            matches.append(mp4)

    if not matches:
        # Fallback: pick newest mp4 overall
        all_mp4 = list(root.rglob('*.mp4'))
        if not all_mp4:
            return None
        return max(all_mp4, key=lambda p: p.stat().st_mtime)

    return max(matches, key=lambda p: p.stat().st_mtime)


async def run_execution_agent(
    manim_code: str,
    quality: str = 'low',
    langfuse_handler=None,
) -> str:
    """
    Render the Manim code via Docker.
    Returns the public video URL path, e.g. /videos/480p15/Scene_123.mp4
    Raises RuntimeError on failure.
    """
    # Prepare dirs
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    VIDEOS_DIR.mkdir(parents=True, exist_ok=True)

    # Inject error overlay
    code = _inject_error_overlay(manim_code)

    # Write script to tmp/
    script_name = f"Scene_{int(time.time() * 1000)}.py"
    script_path = TMP_DIR / script_name
    script_path.write_text(code, encoding='utf-8')

    video_base = script_name.replace('.py', '')
    scene_class = _detect_scene_class(code)

    quality_flag = {
        'high': '-qh',
        'medium': '-qm',
        'low': '-ql',
    }.get(quality, '-ql')

    docker_args = [
        'docker', 'run', '--rm',
        '-v', f'{TMP_DIR}:/workspace/tmp',
        '-v', f'{VIDEOS_DIR}:/workspace/videos',
        'manimcommunity/manim:stable',
        'manim', f'/workspace/tmp/{script_name}', scene_class,
        '--media_dir', '/workspace/videos',
        '-o', video_base,
        quality_flag,
    ]

    loop = asyncio.get_event_loop()

    def _run_docker():
        result = subprocess.run(
            docker_args,
            capture_output=True,
            text=True,
            timeout=300,  # 5-minute max render
        )
        return result

    try:
        result = await loop.run_in_executor(None, _run_docker)
    except subprocess.TimeoutExpired:
        raise RuntimeError('Manim render timed out after 5 minutes')

    if result.returncode != 0:
        error_msg = (result.stderr + result.stdout).strip() or 'Manim Docker failed'
        raise RuntimeError(error_msg)

    mp4 = await _find_output_mp4(VIDEOS_DIR, video_base)
    if not mp4:
        raise RuntimeError('Video file not found after render')

    # Return URL relative to SceneCraft's public/ directory
    relative = str(mp4).split('public')[1].replace('\\', '/')
    return relative
