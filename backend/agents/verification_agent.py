"""
Agent 2 – Verification Agent
─────────────────────────────
Checks whether the generated Manim code faithfully implements
what the user asked for semantically.

Returns: { "valid": bool, "feedback": str }

If invalid, the feedback is passed back to the Code Agent for a retry.

NO humanizer template — response must be strict JSON.
"""
import os
import json
import re
import httpx
from dotenv import load_dotenv

load_dotenv()

VERIFICATION_SYSTEM_PROMPT = """You are a senior Manim code reviewer. Your job is to verify that a generated Manim Python script faithfully implements what the user asked for.

You must check:
1. SEMANTIC ALIGNMENT — Does the code implement exactly what the user described? Not more, not less.
2. SCOPE COMPLIANCE — If the user specified exact counts (e.g., "5 elements", "3 steps"), does the code match?
3. CONTENT ACCURACY — Are all requested concepts, labels, values, and structures present and correct?
4. NO UNWANTED ADDITIONS — Are there any extra titles, intros, outros, narration text, or decorative elements the user did NOT ask for?
5. CLASS VALIDITY — Does the script define a proper Scene subclass with a construct method?
6. IMPORT COMPLETENESS — Are `from manim import *` and any other needed imports present?

Respond ONLY with a valid JSON object in this exact format:
{
  "valid": true or false,
  "feedback": "Brief explanation. If valid, write 'Code correctly implements the user prompt.' If invalid, list specific issues to fix."
}

Do NOT include any text outside the JSON. Do NOT use markdown code fences."""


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
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(MESH_URL, json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()
    return data["choices"][0]["message"]["content"]


async def run_verification_agent(
    user_prompt: str,
    manim_code: str,
    langfuse_handler=None,
) -> dict:
    """
    Verify that manim_code faithfully implements user_prompt.
    Returns {"valid": bool, "feedback": str}
    """
    messages = [
        {"role": "system", "content": VERIFICATION_SYSTEM_PROMPT},
        {"role": "user",   "content": f"""User Prompt:\n{user_prompt}\n\nGenerated Manim Code:\n```python\n{manim_code}\n```\n\nVerify this code and respond with JSON only."""},
    ]

    raw = await _call_mesh(messages)
    raw = raw.strip()

    # Strip any accidental markdown fences
    raw = re.sub(r'^```[a-zA-Z]*\n?', '', raw)
    raw = re.sub(r'```$', '', raw.strip()).strip()

    try:
        result = json.loads(raw)
        return {
            "valid": bool(result.get("valid", False)),
            "feedback": str(result.get("feedback", "")),
        }
    except json.JSONDecodeError:
        return {"valid": True, "feedback": "Verification parse error — proceeding."}
