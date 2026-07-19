"""
SceneCraft Python Backend — FastAPI
────────────────────────────────────
4-Agent LangChain Pipeline:
  1. Code Agent       → Generate Manim code (amazon/nova-pro-v1 via MESH API)
  2. Verification Agent → Confirm code matches user intent
  3. Quality Agent    → 22-point production quality check + auto-patch
  4. Execution Agent  → Render via Manim Docker, return video URL

All steps traced to Langfuse Cloud with manual trace/span API.
"""
import os
import uuid
import time
import logging
from dotenv import load_dotenv

load_dotenv()  # Load .env before anything else

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from langfuse_setup import get_langfuse_client
from agents.code_agent import run_code_agent
from agents.verification_agent import run_verification_agent
from agents.quality_agent import run_quality_agent
from agents.execution_agent import run_execution_agent

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("scenecraft")

app = FastAPI(
    title="SceneCraft Backend",
    description="4-Agent Manim video generation pipeline with Langfuse observability",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to your EC2 domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    prompt: str
    quality: str = "low"  # "low" | "medium" | "high"


class GenerateResponse(BaseModel):
    manimCode: str
    videoUrl: str
    agentTrace: dict  # Summary of what each agent did


@app.get("/health")
async def health():
    return {"status": "ok", "service": "SceneCraft Backend"}


@app.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    if not req.prompt or not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt is required")

    quality = req.quality if req.quality in ("low", "medium", "high") else "low"
    session_id = f"session-{uuid.uuid4()}"

    # ── Langfuse: one trace per pipeline run ─────────────────────────────────
    lf = get_langfuse_client()
    trace = lf.trace(
        name="scenecraft-pipeline",
        session_id=session_id,
        input={"prompt": req.prompt, "quality": quality},
        metadata={"model": "amazon/nova-pro-v1", "max_retries": 2},
    )

    agent_trace = {
        "code_attempts": 0,
        "verification": {},
        "quality": {},
        "session_id": session_id,
    }

    MAX_RETRIES = 2
    manim_code = None
    feedback = ""

    # ── AGENT 1 + 2 + 3 LOOP ─────────────────────────────────────────────────
    for attempt in range(MAX_RETRIES + 1):
        agent_trace["code_attempts"] = attempt + 1
        log.info(f"[{session_id}] Code Agent — attempt {attempt + 1}")

        # ── AGENT 1: Code Generation ─────────────────────────────────────────
        span_code = trace.span(
            name="code-agent",
            input={"prompt": req.prompt, "attempt": attempt + 1, "feedback": feedback},
        )
        t0 = time.time()
        try:
            manim_code = await run_code_agent(prompt=req.prompt, feedback=feedback)
            span_code.end(output={"code_length": len(manim_code)}, metadata={"latency_s": round(time.time() - t0, 2)})
        except Exception as e:
            span_code.end(output={"error": str(e)}, level="ERROR")
            log.error(f"[{session_id}] Code Agent failed: {e}")
            trace.update(output={"error": str(e)})
            lf.flush()
            raise HTTPException(status_code=500, detail=f"Code generation failed: {str(e)}")

        log.info(f"[{session_id}] Code Agent produced {len(manim_code)} chars")

        # ── AGENT 2: Verification ─────────────────────────────────────────────
        log.info(f"[{session_id}] Verification Agent running...")
        span_verify = trace.span(
            name="verification-agent",
            input={"prompt": req.prompt, "code_length": len(manim_code)},
        )
        t0 = time.time()
        try:
            verification = await run_verification_agent(user_prompt=req.prompt, manim_code=manim_code)
            span_verify.end(output=verification, metadata={"latency_s": round(time.time() - t0, 2)})
        except Exception as e:
            log.warning(f"[{session_id}] Verification Agent error (skipping): {e}")
            verification = {"valid": True, "feedback": f"Verification skipped: {e}"}
            span_verify.end(output=verification, level="WARNING")

        agent_trace["verification"] = verification
        log.info(f"[{session_id}] Verification: valid={verification['valid']}")

        if not verification["valid"] and attempt < MAX_RETRIES:
            feedback = f"VERIFICATION FAILED:\n{verification['feedback']}"
            log.info(f"[{session_id}] Retrying due to verification failure")
            continue

        # ── AGENT 3: Quality Control ──────────────────────────────────────────
        log.info(f"[{session_id}] Quality Agent running...")
        span_qc = trace.span(
            name="quality-agent",
            input={"prompt": req.prompt, "code_length": len(manim_code)},
        )
        t0 = time.time()
        try:
            quality_result = await run_quality_agent(user_prompt=req.prompt, manim_code=manim_code)
            span_qc.end(
                output={
                    "approved": quality_result["approved"],
                    "issues_count": len(quality_result["issues"]),
                    "issues": quality_result["issues"],
                    "auto_patched": quality_result["fixed_code"] is not None,
                },
                metadata={"latency_s": round(time.time() - t0, 2)},
            )
        except Exception as e:
            log.warning(f"[{session_id}] Quality Agent error (skipping): {e}")
            quality_result = {"approved": True, "issues": [], "fixed_code": None}
            span_qc.end(output={"error": str(e)}, level="WARNING")

        agent_trace["quality"] = {
            "approved": quality_result["approved"],
            "issues": quality_result["issues"],
            "auto_patched": quality_result["fixed_code"] is not None,
        }
        log.info(f"[{session_id}] Quality: approved={quality_result['approved']}, issues={len(quality_result['issues'])}")

        if quality_result["fixed_code"]:
            log.info(f"[{session_id}] Quality Agent auto-patched {len(quality_result['issues'])} issues")
            manim_code = quality_result["fixed_code"]
            break

        if not quality_result["approved"] and attempt < MAX_RETRIES and not quality_result["fixed_code"]:
            issues_summary = "; ".join(quality_result["issues"][:5])
            feedback = f"VERIFICATION OK but QUALITY CONTROL FAILED:\n{issues_summary}"
            log.info(f"[{session_id}] Retrying due to QC failure")
            continue

        break  # All checks passed

    if not manim_code:
        trace.update(output={"error": "No valid code generated"})
        lf.flush()
        raise HTTPException(status_code=500, detail="Failed to generate valid Manim code after all retries")

    # ── AGENT 4: Execution ────────────────────────────────────────────────────
    log.info(f"[{session_id}] Execution Agent — rendering with quality={quality}")
    span_exec = trace.span(
        name="execution-agent",
        input={"quality": quality, "code_length": len(manim_code)},
    )
    t0 = time.time()
    try:
        video_url = await run_execution_agent(manim_code=manim_code, quality=quality)
        span_exec.end(output={"video_url": video_url}, metadata={"latency_s": round(time.time() - t0, 2)})
    except Exception as e:
        span_exec.end(output={"error": str(e)}, level="ERROR")
        log.error(f"[{session_id}] Execution Agent failed: {e}")
        trace.update(output={"error": str(e)})
        lf.flush()
        raise HTTPException(status_code=500, detail=f"Render failed: {str(e)}")

    log.info(f"[{session_id}] Pipeline complete — video: {video_url}")

    # ── Finalize Langfuse trace ───────────────────────────────────────────────
    trace.update(
        output={
            "video_url": video_url,
            "code_attempts": agent_trace["code_attempts"],
            "verification_passed": agent_trace["verification"].get("valid", True),
            "quality_approved": agent_trace["quality"].get("approved", True),
            "quality_issues": agent_trace["quality"].get("issues", []),
        }
    )
    lf.flush()  # Ensure all spans are sent before response

    return GenerateResponse(
        manimCode=manim_code,
        videoUrl=video_url,
        agentTrace=agent_trace,
    )

