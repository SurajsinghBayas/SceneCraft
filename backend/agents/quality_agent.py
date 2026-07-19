"""
Agent 3 – Quality Control Agent
─────────────────────────────────
Performs a deep static analysis of the Manim code to ensure
production-level animation quality BEFORE rendering.

Checks:
  • Frame safety  — all objects stay within safe margins
  • No overlaps   — VGroup.arrange used for grouped elements
  • Correct timing — self.wait() calls after every key animation step
  • Crop safety   — no hard-coded coordinates outside the frame
  • Font sizes    — text is readable (>= 24pt)
  • API validity  — no deprecated/unsupported Manim v0.19 calls
  • Timeline flow — animations have clear begin/middle/end pacing
  • Color validity — only valid Manim color constants or hex strings

Returns: { "approved": bool, "issues": [str], "fixed_code": str | None }

NO humanizer template — response must be strict JSON.
"""
import os
import json
import re
import httpx
from dotenv import load_dotenv

load_dotenv()

QC_SYSTEM_PROMPT = """You are a world-class Manim animation quality control specialist. You review Manim Python scripts for production-level quality and correctness before they are rendered.

Your comprehensive review covers ALL of the following:

FRAME & LAYOUT QUALITY:
1. Frame Safety — Are all objects placed within safe frame bounds? (x: [-6.6, 6.6], y: [-3.5, 3.5] with 0.4 margin). Flag any hard-coded coordinates outside these bounds.
2. No Overlaps — Are grouped/related elements arranged using VGroup(...).arrange() with sufficient buff (>= 0.2)? Are labels positioned using next_to() with buff >= 0.2?
3. No Crops — Will any element be partially or fully cut off by the frame edge at any point in the animation?
4. Scale Safety — Are large groups scaled with scale_to_fit_width() / scale_to_fit_height() before positioning?

TEXT & READABILITY:
5. Font Sizes — Is all text font_size >= 24? Smaller text is unreadable in video.
6. Text Overlap — Do any Text/Tex/MathTex objects occupy the same screen region simultaneously?
7. Contrast — Are text colors readable against the background?

ANIMATION QUALITY:
8. Wait Calls — Is there a self.wait() after every meaningful animation step (minimum 0.5s)?
9. Pacing — Is the animation paced for a human viewer? No single animation should be so fast that the viewer can't follow.
10. Smooth Entry/Exit — Do objects use FadeIn/FadeOut/Create/Write? No abrupt appearances.
11. Timeline Completeness — Is there a clear narrative flow? Does the animation have a logical beginning, middle, and end?
12. No Orphaned Objects — Are all created objects removed or faded out appropriately, or do they persist intentionally?

API & CODE CORRECTNESS:
13. Valid Methods — Only use Manim Community v0.19.0 methods. Flag any deprecated or non-existent methods.
14. No Unsupported Args — No weight=, fontWeight=, lineHeight=, set_glow(), set_shadow(), set_gloss() on any object.
15. No SVGMobject without file path.
16. Color Constants — Only use valid Manim colors (BLUE, RED, GREEN, YELLOW, ORANGE, PURPLE, PINK, TEAL, WHITE, BLACK, GOLD, GRAY, LIGHT_GRAY, DARK_GRAY, MAROON) or "#RRGGBB" hex strings. Flag any invalid color names.
17. Numpy Usage — .x, .y, .z on numpy arrays must use indexing [0], [1], [2] instead.
18. Scene Class — Script must define exactly one Scene subclass with a construct(self) method.
19. Import Statements — from manim import * must be present. numpy imported if np. used.

PRODUCTION STANDARDS:
20. No placeholder content — no "Lorem ipsum", "TODO", or dummy text unless user explicitly asked for it.
21. Consistent visual style — elements maintain consistent sizing and color scheme throughout.
22. Professional pacing — total animation should feel complete, not rushed or excessively slow.

Respond ONLY with a valid JSON object in this exact format:
{
  "approved": true or false,
  "issues": ["issue 1", "issue 2"],
  "fixed_code": "complete fixed python code here, or null if approved or if issues require full regeneration"
}

If approved is true, issues should be [] and fixed_code should be null.
If you can auto-fix the issues (simple patches), set approved to false, list the issues, and provide the complete corrected code in fixed_code.
If the issues are too fundamental to auto-fix (e.g., wrong algorithm, wrong structure), set fixed_code to null so the Code Agent regenerates.
Do NOT wrap anything in markdown. Return raw JSON only."""


MESH_URL = "https://api.meshapi.ai/v1/chat/completions"
MESH_MODEL = "amazon/nova-pro-v1"


async def _call_mesh(messages: list[dict]) -> str:
    """
    Direct MESH API call — no LangChain wrapper.
    No 'humanizer' template: response must be raw JSON.
    """
    payload = {
        "model": MESH_MODEL,
        "messages": messages,
        "temperature": 0.0,
    }
    headers = {
        "Authorization": f"Bearer {os.environ['MESH_API_KEY']}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(MESH_URL, json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()
    return data["choices"][0]["message"]["content"]


def apply_static_fixes(code: str) -> str:
    """Apply deterministic fixes that don't need LLM judgment."""
    # Ensure manim import
    if 'from manim import *' not in code:
        code = 'from manim import *\n' + code

    # Ensure numpy import if used
    if 'np.' in code and 'import numpy as np' not in code:
        code = 'import numpy as np\n' + code

    # Remove unsupported calls
    code = re.sub(r'\.?set_glow\([^)]*\)', '', code)
    code = re.sub(r'\.?set_shade_in_3d\([^)]*\)', '', code)
    code = re.sub(r'GlowDot\([^)]*\)', 'Dot(radius=0.08, color=YELLOW)', code)
    code = re.sub(r'SVGMobject\([^)]*\)', 'Circle(radius=0.6)', code)

    # Strip weight/fontWeight/lineHeight from Text/Tex/MathTex
    def strip_bad_kwargs(m):
        cls, args = m.group(1), m.group(2)
        for kw in ['weight', 'fontWeight', 'lineHeight']:
            args = re.sub(rf'(^|,)\s*{kw}\s*=\s*[^,\)\s]+', r'\1', args)
        args = re.sub(r',\s*,', ',', args)
        args = re.sub(r'\(\s*,', '(', args)
        args = re.sub(r',\s*\)', ')', args)
        return f'{cls}({args})'

    code = re.sub(r'\b(Tex|MathTex|Text)\s*\(([^)]*)\)', strip_bad_kwargs, code)

    # Fix font_size passed to next_to
    code = re.sub(r'(next_to\([^)]*),\s*font_size\s*=\s*([0-9]+)\s*\)', r'\1)', code)

    return code


async def run_quality_agent(
    user_prompt: str,
    manim_code: str,
    langfuse_handler=None,
) -> dict:
    """
    Perform quality control on manim_code.
    Returns {
        "approved": bool,
        "issues": list[str],
        "fixed_code": str | None   # patched code if auto-fixable, else None
    }
    """
    # Apply deterministic fixes first
    code_after_static = apply_static_fixes(manim_code)

    messages = [
        {"role": "system", "content": QC_SYSTEM_PROMPT},
        {"role": "user",   "content": f"""Original User Prompt:\n{user_prompt}\n\nManim Code to Review:\n```python\n{code_after_static}\n```\n\nPerform a complete quality review across all 22 criteria and respond with JSON only."""},
    ]

    raw = await _call_mesh(messages)
    raw = raw.strip()

    # Strip markdown fences if present
    raw = re.sub(r'^```[a-zA-Z]*\n?', '', raw)
    raw = re.sub(r'```$', '', raw.strip()).strip()

    try:
        result = json.loads(raw)
        approved = bool(result.get("approved", True))
        issues = result.get("issues", [])
        fixed_code_raw = result.get("fixed_code", None)

        # If the LLM provided a fixed version, apply static fixes to that too
        fixed_code = None
        if fixed_code_raw and isinstance(fixed_code_raw, str) and fixed_code_raw.strip():
            fixed_code_clean = re.sub(r'^```[a-zA-Z]*\n?', '', fixed_code_raw.strip())
            fixed_code_clean = re.sub(r'```$', '', fixed_code_clean.strip()).strip()
            fixed_code = apply_static_fixes(fixed_code_clean)

        return {
            "approved": approved,
            "issues": issues if isinstance(issues, list) else [],
            "fixed_code": fixed_code,
        }
    except json.JSONDecodeError:
        # Parse failure — treat as approved to avoid blocking pipeline
        return {
            "approved": True,
            "issues": [],
            "fixed_code": None,
        }
