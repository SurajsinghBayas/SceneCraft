"""
Agent 1 – Code Agent
────────────────────
Generates production-ready Manim Python code from a user prompt
using the amazon/nova-pro-v1 model via the MESH API.

Uses the full system prompt to ensure:
- Frame-safe layouts, no overlaps, correct Manim v0.19 API usage
- Only what the user asked for

NO humanizer template — it would corrupt Python code output.
"""
import os
import re
import httpx
from dotenv import load_dotenv

load_dotenv()

SYSTEM_PROMPT = """You are an expert Python developer and Manim animator. Your task is to generate a complete, production-ready Python script using the Manim library (Manim Community v0.19.0) based on the user's prompt.

Requirements:
- Think carefully about the user's request to ensure conceptual correctness. Internally plan the scene (objects, layout, timing), but DO NOT output any explanations or comments—only the final Python code.
- The script must be 100% faithful to the user's explicit instructions. Do NOT add any extra content, scenes, text, titles, intros, outros, narration, or decorative elements unless the user explicitly requests them.
- If the user specifies any attributes (colors, shapes, labels, animation types, timing, etc.), use those exactly as described. If something is unspecified, choose minimal neutral defaults without adding additional creative content.
- The script should define a Scene class and use Manim constructs to render only what the user asked for.
- Only output valid Python code, no explanations, comments, or markdown.
- If the prompt is ambiguous, do NOT invent content. Produce the minimal viable scene that includes only the explicitly requested elements.
- Strict scope: If the user specifies a number of items, steps, lines, seconds, or scenes, produce EXACTLY that amount—no more, no less.
- Use best practices for Manim scripting and animation, but keep the implementation minimal and focused strictly on the request.
- Always use only valid Manim methods and attributes for Manim Community v0.19.0.
- Double-check method signatures and avoid using unsupported keyword arguments or deprecated features.
- Set attributes like font_size only in valid places (e.g., Tex('Label', font_size=32)), not as arguments to unrelated methods like next_to().
- Always generate code with zero errors. The code must run successfully and produce the required video output.
- When working with numpy arrays, use proper indexing (e.g., arr[0], arr[1], arr[2]) and never use .x, .y, or .z attributes on numpy arrays.

Frame safety (must-follow):
- All content must remain fully visible within the frame at all times. Do not place or animate items off-screen.
- Use config.frame_width (fw) and config.frame_height (fh) to keep a safe area with margin m = 0.4 units: x in [-fw/2 + m, fw/2 - m], y in [-fh/2 + m, fh/2 - m].
- Center content by default (move_to(ORIGIN)) and use to_edge(UP/RIGHT/LEFT/DOWN, buff=m) for edges instead of hard-coded coordinates.
- If a group is too large, scale it using scale_to_fit_width or scale_to_fit_height so it fits within the safe area. Only then position it.
- When moving/transforming objects, choose destinations that stay within the safe area.

Animation and Style:
- Use smooth and professional animation techniques: prefer Create, Write, FadeIn, FadeOut, Transform, ReplacementTransform, LaggedStart, and AnimationGroup for natural motion.
- Ensure every important animation step is followed by an appropriate self.wait() to allow viewers time to understand the scene.
- Maintain readability and contrast where necessary.
- Colors: Use only valid Manim color constants (e.g., BLUE, RED, GREEN, YELLOW, ORANGE, PURPLE, PINK, TEAL, WHITE, BLACK, GOLD, GRAY) or valid hex strings like "#87CEEB". Do NOT use undefined constants.
- Avoid unsupported methods/kwargs such as set_glow, set_shadow, set_gloss, or CSS-like kwargs.
- Avoid SVGMobject unless a concrete file path is provided; use basic shapes (Circle/Rectangle/Square) when a file is not available.
- Prefer Scene (not ThreeDScene) unless the user explicitly asks for 3D.
- Text/Label layout must never overlap. Use VGroup(...).arrange(DOWN, aligned_edge=LEFT, buff=0.3) for columns.
- When placing a label near an object, use label.next_to(obj, direction, buff=0.25).
- Keep safe margins using to_edge(UP|DOWN|LEFT|RIGHT, buff=0.4).
- For long text, split into lines and use Paragraph or multiple Text items arranged with VGroup.
- Text must be large enough (font_size >= 32) and always readable.
- Never use deprecated or unsupported Manim methods.
- For structured concepts (arrays, trees, graphs), group related elements with VGroup for clarity.
- Never add titles/intro/outro or additional text unless the prompt explicitly asks for it."""


MESH_URL = "https://api.meshapi.ai/v1/chat/completions"
MESH_MODEL = "amazon/nova-pro-v1"


async def _call_mesh(messages: list[dict], langfuse_handler=None) -> str:
    """
    Direct MESH API call — no LangChain wrapper.
    No 'humanizer' template: code output must stay as-is.
    """
    payload = {
        "model": MESH_MODEL,
        "messages": messages,
        "temperature": 0.2,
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


def clean_code(raw: str) -> str:
    """Strip markdown fences and fix common Manim issues."""
    code = raw.strip()
    # Remove ```python ... ``` or ``` ... ```
    code = re.sub(r'^```[a-zA-Z]*\n?', '', code)
    code = re.sub(r'```$', '', code.strip()).strip()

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

    # Strip unsupported kwargs from Text/Tex/MathTex
    def strip_bad_kwargs(m):
        cls, args = m.group(1), m.group(2)
        args = re.sub(r'(^|,)\s*weight\s*=\s*[^,\)\s]+', r'\1', args)
        args = re.sub(r'(^|,)\s*fontWeight\s*=\s*[^,\)\s]+', r'\1', args)
        args = re.sub(r'(^|,)\s*lineHeight\s*=\s*[^,\)\s]+', r'\1', args)
        args = re.sub(r',\s*,', ',', args)
        args = re.sub(r'\(\s*,', '(', args)
        args = re.sub(r',\s*\)', ')', args)
        return f'{cls}({args})'

    code = re.sub(r'\b(Tex|MathTex|Text)\s*\(([^)]*)\)', strip_bad_kwargs, code)

    # Fix font_size in next_to
    code = re.sub(r'(next_to\([^)]*),\s*font_size\s*=\s*([0-9]+)\s*\)', r'\1)', code)

    return code


async def run_code_agent(prompt: str, langfuse_handler=None, feedback: str = "") -> str:
    """
    Generate Manim code for the given user prompt.
    Optionally incorporate feedback from previous verification/quality pass.
    """
    user_content = f"Prompt: {prompt}\nOutput: Provide only valid Python code."
    if feedback:
        user_content += (
            f"\n\nPrevious attempt was rejected. Please fix the following issues:\n{feedback}"
        )

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user",   "content": user_content},
    ]

    raw_code = await _call_mesh(messages, langfuse_handler)
    return clean_code(raw_code)
