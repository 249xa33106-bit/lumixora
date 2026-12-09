"""
Lumina Human Intelligence Engine — Unified Backend Server (FastAPI)
Combines:
- Server-side AI Provider Router (Groq / Gemini / OpenRouter) with conversation memory
- SymPy & NumPy Mathematical Verification Pipeline
- Isolated Python Sandboxed Code Execution
- Deterministic Validated Action Orchestrator
- WebSocket + REST endpoints with input validation & rate limiting
"""

import base64
import json
import re
import struct
import time
from collections import defaultdict
from typing import Any, Dict, Optional
import httpx
from fastapi import FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel, Field

from action_orchestrator import build_teaching_timeline
from ai_router import AIProviderRouter
from code_sandbox import execute_python_sandbox
from drive_and_doc_engine import extract_docx_document, extract_pdf_document, fetch_drive_document
from math_verifier import verify_academic_calculation, verify_and_solve_math

app = FastAPI(title="Lumina Human Intelligence Engine", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:5173",
        "https://lumixora.in",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_router = AIProviderRouter()
_rate_buckets: Dict[str, list] = defaultdict(list)


def _check_rate_limit(client_ip: str, limit: int = 40, window_sec: int = 60) -> None:
    now = time.time()
    bucket = [t for t in _rate_buckets[client_ip] if now - t < window_sec]
    if len(bucket) >= limit:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait briefly.")
    bucket.append(now)
    _rate_buckets[client_ip] = bucket


class AskRequest(BaseModel):
    session_id: str = Field(default="default", max_length=64)
    query: str = Field(..., min_length=1, max_length=2500)
    language: str = Field(default="en", max_length=10)
    image_base64: Optional[str] = Field(default=None, max_length=3_000_000)


class CodeRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=4000)


class TtsRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1500)
    voice: str = Field(default="Aoede", max_length=32)


def _pcm16_to_wav(pcm_bytes: bytes, sample_rate: int = 24000, channels: int = 1) -> bytes:
    byte_rate = sample_rate * channels * 2
    block_align = channels * 2
    data_size = len(pcm_bytes)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + data_size,
        b"WAVE",
        b"fmt ",
        16,
        1,
        channels,
        sample_rate,
        byte_rate,
        block_align,
        16,
        b"data",
        data_size,
    )
    return header + pcm_bytes


@app.post("/tts")
async def synthesize_tts(req: TtsRequest, request: Request) -> Response:
    _check_rate_limit(request.client.host if request.client else "local", limit=60)
    if not ai_router.gemini_key:
        raise HTTPException(status_code=503, detail="Gemini API key not configured for TTS")

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key={ai_router.gemini_key}",
                json={
                    "contents": [{"parts": [{"text": req.text}]}],
                    "generationConfig": {
                        "responseModalities": ["AUDIO"],
                        "speechConfig": {
                            "voiceConfig": {
                                "prebuiltVoiceConfig": {"voiceName": req.voice or "Aoede"}
                            }
                        },
                    },
                },
            )
            if r.status_code != 200:
                raise HTTPException(status_code=502, detail=f"TTS upstream error: {r.status_code}")

            part = r.json()["candidates"][0]["content"]["parts"][0]
            inline = part.get("inlineData", {})
            b64_data = inline.get("data", "")
            mime = inline.get("mimeType", "")
            if not b64_data:
                raise HTTPException(status_code=502, detail="Empty audio returned by TTS")

            raw = base64.b64decode(b64_data)
            rate = 24000
            m_rate = re.search(r"rate=(\d+)", mime)
            if m_rate:
                rate = int(m_rate.group(1))
            wav_bytes = _pcm16_to_wav(raw, sample_rate=rate)
            return Response(content=wav_bytes, media_type="audio/wav")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/health")
async def health() -> Dict[str, Any]:
    return {
        "ok": True,
        "providers": {
            "groq": bool(ai_router.groq_key),
            "gemini": bool(ai_router.gemini_key),
            "openrouter": bool(ai_router.openrouter_key),
        },
        "sympy": True,
        "sandbox": True,
    }


@app.get("/hackathons/sync")
async def sync_live_hackathons(request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local", limit=30)
    try:
        async with httpx.AsyncClient(timeout=12.0, follow_redirects=True) as client:
            r = await client.get(
                "https://devpost.com/api/hackathons?status[]=upcoming&status[]=open&per_page=10",
                headers={"User-Agent": "Lumixora-HackathonSync/1.0"},
            )
            if r.status_code != 200:
                return {"ok": False, "hackathons": [], "error": f"Upstream returned {r.status_code}"}

            raw_list = r.json().get("hackathons", [])
            normalized = []
            for h in raw_list:
                themes = [t.get("name") for t in (h.get("themes") or []) if t.get("name")]
                prize_raw = re.sub(r"<[^>]+>", "", str(h.get("prize_amount") or "Prizes TBA")).strip()
                dates_str = str(h.get("submission_period_dates") or "Upcoming")
                deadline_part = dates_str.split("-")[-1].strip() if "-" in dates_str else dates_str
                thumb = str(h.get("thumbnail_url") or "")
                if thumb.startswith("//"):
                    thumb = "https:" + thumb
                normalized.append({
                    "id": f"devpost_{h.get('id')}",
                    "title": h.get("title") or "Untitled Hackathon",
                    "organizer": h.get("organization_name") or "Devpost Community",
                    "platform": "Devpost",
                    "banner": thumb or "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
                    "mode": "Online" if "online" in str(h.get("displayed_location", {}).get("location", "")).lower() else "Hybrid",
                    "category": themes[0] if themes else "Open Innovation",
                    "tags": themes[:4] if themes else ["Innovation", "Build"],
                    "deadline": deadline_part,
                    "startDate": dates_str,
                    "prizePool": prize_raw or "Prizes TBA",
                    "teamSize": "1 - 4 Members",
                    "eligibility": "Open Worldwide",
                    "location": h.get("displayed_location", {}).get("location") or "Online",
                    "applyUrl": h.get("url") or "https://devpost.com/hackathons",
                    "description": f"Live synced from Devpost • {dates_str} • {h.get('registrations_count', 0)} registered builders.",
                    "isLiveSynced": True,
                })
            return {"ok": True, "count": len(normalized), "hackathons": normalized}
    except Exception as exc:
        return {"ok": False, "hackathons": [], "error": str(exc)}


@app.get("/hackathons/analyze-repo")
async def analyze_github_repo(repo_url: str, request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local", limit=30)
    m = re.search(r"github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)", repo_url or "")
    if not m:
        raise HTTPException(status_code=400, detail="Invalid public GitHub repository URL")
    owner, repo = m.group(1), m.group(2).removesuffix(".git")
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            meta_res = await client.get(
                f"https://api.github.com/repos/{owner}/{repo}",
                headers={"User-Agent": "Lumixora-RepoAnalyzer/1.0", "Accept": "application/vnd.github+json"},
            )
            if meta_res.status_code != 200:
                return {"ok": False, "error": f"GitHub returned {meta_res.status_code}"}
            meta = meta_res.json()

            readme_text = ""
            readme_res = await client.get(
                f"https://raw.githubusercontent.com/{owner}/{repo}/{meta.get('default_branch', 'main')}/README.md",
                headers={"User-Agent": "Lumixora-RepoAnalyzer/1.0"},
            )
            if readme_res.status_code == 200:
                readme_text = readme_res.text[:2000]

            return {
                "ok": True,
                "name": meta.get("full_name"),
                "description": meta.get("description") or "",
                "language": meta.get("language") or "Multi-language",
                "stars": meta.get("stargazers_count", 0),
                "hasReadme": bool(readme_text),
                "readmePreview": readme_text,
            }
    except Exception as exc:
        return {"ok": False, "error": str(exc)}


@app.post("/reset-session")
async def reset_session(session_id: str = "default") -> Dict[str, Any]:
    ai_router.clear_session(session_id)
    return {"ok": True, "session_id": session_id}


@app.post("/execute-code")
async def execute_code(req: CodeRequest, request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local")
    return execute_python_sandbox(req.code)


def _extract_printable_code(query: str) -> Optional[str]:
    q = query.strip()
    # Translate C-style printgf(2+4)/printf(2+4) or JS console.log(2+4) or Python print(2+4) into sandboxed Python
    m = re.match(r"^(?:print(?:gf|f)?|console\.log|system\.out\.println)\s*\((.+)\)\s*;?$", q, re.IGNORECASE)
    if m:
        inner = m.group(1).strip()
        if "," in inner and re.match(r"^['\"].*%[sdf]['\"]", inner):
            inner = inner.split(",", 1)[1].strip()
        return f"print({inner})"
    if q.startswith("```python"):
        return q.replace("```python", "").replace("```", "").strip()
    return None


@app.post("/ask")
async def ask_lumina(req: AskRequest, request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local")
    t0 = time.perf_counter()

    # 1. Run Verification Layer first (SymPy/NumPy for math, Sandbox for executable code)
    verified_math = verify_and_solve_math(req.query)
    sandbox_code = _extract_printable_code(req.query)
    verified_code = execute_python_sandbox(sandbox_code) if sandbox_code else None

    verified_context: Optional[Dict[str, Any]] = None
    if verified_math:
        verified_context = {"math_verification": verified_math}
    elif verified_code:
        verified_context = {"code_sandbox_execution": verified_code, "original_query": req.query}

    # 2. Call Live Conversational AI Provider with verified grounding + session memory
    ai_plan: Dict[str, Any]
    try:
        ai_plan = await ai_router.generate_response(
            session_id=req.session_id,
            query=req.query,
            verified_context=verified_context,
            image_base64=req.image_base64,
            language=req.language,
        )
    except Exception as exc:
        if verified_math:
            ai_plan = {
                **verified_math,
                "spokenExplanation": f"I verified this mathematically: {verified_math['boxedConclusion']}.",
                "_provider": "sympy-offline-fallback",
            }
        elif verified_code and verified_code.get("ok"):
            out = verified_code["stdout"].strip()
            ai_plan = {
                "subject": "Code Execution • Verified",
                "title": f"Execution: {req.query}",
                "primaryFormula": f"{req.query}  ⟹  Output: {out}",
                "steps": [
                    f"1. Parsed expression into isolated Python sandbox.",
                    f"2. Executed safely in {verified_code['elapsed_ms']} ms (Exit 0).",
                    f"3. Verified Standard Output: {out}",
                ],
                "boxedConclusion": f"Program Output: {out}",
                "spokenExplanation": f"Running this in the code sandbox produces the verified output: {out}.",
                "diagramType": "code_execution",
                "diagramData": {"fn": "sandbox", "input": req.query, "output": out},
                "_provider": "sandbox-offline-fallback",
            }
        else:
            raise HTTPException(status_code=503, detail=str(exc))

    # 3. Enforce verified math/code consistency (never allow LLM to contradict SymPy/Sandbox)
    if verified_math:
        ai_plan["boxedConclusion"] = verified_math["boxedConclusion"]
        if verified_math.get("diagramType"):
            ai_plan["diagramType"] = verified_math["diagramType"]
        if verified_math.get("diagramData"):
            ai_plan["diagramData"] = verified_math["diagramData"]
        if verified_math.get("primaryFormula"):
            ai_plan["primaryFormula"] = verified_math["primaryFormula"]
        ai_plan["verified"] = True
    elif verified_code and verified_code.get("ok"):
        out = verified_code["stdout"].strip()
        ai_plan["diagramType"] = "code_execution"
        ai_plan["diagramData"] = {"fn": "sandbox", "input": req.query, "output": out}
        ai_plan["boxedConclusion"] = f"Verified Output: {out}"
        ai_plan["verified"] = True

    # 4. Build Validated Action Orchestrator Timeline
    timeline = build_teaching_timeline(
        spoken_explanation=ai_plan.get("spokenExplanation", ""),
        has_board_content=bool(ai_plan.get("primaryFormula") or ai_plan.get("steps")),
        has_graph=ai_plan.get("diagramType") in ("linear_system", "parabola", "sine_wave", "code_execution", "pointer_memory"),
        requested_activity=ai_plan.get("activity"),
    )

    latency_ms = round((time.perf_counter() - t0) * 1000, 1)
    return {
        "ok": True,
        "latency_ms": latency_ms,
        "provider": ai_plan.get("_provider", "unknown"),
        "verified": bool(ai_plan.get("verified", False)),
        "lecturePlan": ai_plan,
        "actionTimeline": timeline,
    }


@app.websocket("/ws/session/{session_id}")
async def ws_session(websocket: WebSocket, session_id: str) -> None:
    await websocket.accept()
    try:
        while True:
            msg = await websocket.receive_json()
            if msg.get("type") == "interrupt":
                await websocket.send_json({"type": "interrupted", "session_id": session_id})
                continue
            if msg.get("type") == "ask":
                query = (msg.get("query") or "").strip()
                if not query:
                    continue
                req = AskRequest(
                    session_id=session_id,
                    query=query,
                    language=msg.get("language", "en"),
                    image_base64=msg.get("image_base64"),
                )
                # Reuse unified pipeline
                verified_math = verify_and_solve_math(req.query)
                sandbox_code = _extract_printable_code(req.query)
                verified_code = execute_python_sandbox(sandbox_code) if sandbox_code else None
                verified_context = (
                    {"math_verification": verified_math}
                    if verified_math
                    else ({"code_sandbox_execution": verified_code} if verified_code else None)
                )
                ai_plan = await ai_router.generate_response(
                    session_id=session_id,
                    query=req.query,
                    verified_context=verified_context,
                    image_base64=req.image_base64,
                    language=req.language,
                )
                timeline = build_teaching_timeline(
                    spoken_explanation=ai_plan.get("spokenExplanation", ""),
                    has_board_content=True,
                    has_graph=ai_plan.get("diagramType") in ("linear_system", "parabola", "sine_wave", "code_execution"),
                    requested_activity=ai_plan.get("activity"),
                )
                await websocket.send_json({
                    "type": "lecture_plan",
                    "lecturePlan": ai_plan,
                    "actionTimeline": timeline,
                    "verified": bool(verified_math or (verified_code and verified_code.get("ok"))),
                })
    except WebSocketDisconnect:
        pass


# ==============================================================================
# RESOURCE ACADEMY & NOTES — SECURE INGESTION, SYMPY MATH & SSE STREAMING
# ==============================================================================

class DriveImportRequest(BaseModel):
    url: str = Field(..., min_length=10, max_length=2000)
    oauth_token: Optional[str] = Field(default=None, max_length=4000)
    actor_email: Optional[str] = Field(default=None, max_length=200)
    actor_role: Optional[str] = Field(default=None, max_length=64)


class UploadExtractRequest(BaseModel):
    filename: str = Field(..., min_length=1, max_length=255)
    mime_type: Optional[str] = Field(default="application/pdf", max_length=120)
    base64_data: str = Field(..., min_length=4)
    actor_email: Optional[str] = Field(default=None, max_length=200)
    actor_role: Optional[str] = Field(default=None, max_length=64)


class MathVerifyRequest(BaseModel):
    formula_kind: Optional[str] = Field(default=None, max_length=64)
    variables: Optional[Dict[str, Any]] = Field(default=None)
    expression: Optional[str] = Field(default=None, max_length=1500)


class NotesStreamRequest(BaseModel):
    system_prompt: str = Field(..., min_length=1, max_length=6000)
    user_prompt: str = Field(..., min_length=1, max_length=12000)
    temperature: float = Field(default=0.35, ge=0.0, le=1.2)
    max_tokens: int = Field(default=4096, ge=128, le=8192)


def _require_founder(request: Request, actor_email: Optional[str], actor_role: Optional[str]) -> None:
    email = (actor_email or request.headers.get("X-Lumixora-Actor-Email") or "").strip().lower()
    role = (actor_role or request.headers.get("X-Lumixora-Role") or "").strip().lower()
    is_founder_email = (
        email in ("founder@lumixora.com", "founder@lumixora.in", "249xa33106@gprec.ac.in", "249xa33106@gmail.com")
        or "sowban" in email
    )
    if role not in ("founder", "faculty", "mentor") and not is_founder_email:
        raise HTTPException(
            status_code=403,
            detail="Backend security check failed: Founder or Faculty Editor role required.",
        )


def _dispatch_extraction(raw_bytes: bytes, filename: str, mime_type: str) -> Dict[str, Any]:
    lower_name = (filename or "").lower()
    lower_mime = (mime_type or "").lower()

    if lower_name.endswith(".pdf") or "pdf" in lower_mime:
        return extract_pdf_document(raw_bytes, filename)
    if lower_name.endswith(".docx") or "wordprocessingml" in lower_mime:
        return extract_docx_document(raw_bytes, filename)
    if lower_name.endswith((".txt", ".md")) or lower_mime.startswith("text/"):
        text = raw_bytes.decode("utf-8", errors="replace")
        return {
            "ok": True,
            "filename": filename,
            "fileType": "markdown" if lower_name.endswith(".md") else "text",
            "pageCount": 1,
            "pages": [{"page": 1, "text": text, "tables": [], "images": [], "confidence": "high", "needsOcr": False}],
            "headings": [line.lstrip("# ").strip() for line in text.splitlines() if line.startswith("#")][:80],
            "extractedImages": [],
            "markdown": text,
            "warnings": [],
        }
    if lower_mime.startswith("image/") or lower_name.endswith((".png", ".jpg", ".jpeg", ".webp")):
        img_mime = lower_mime if lower_mime.startswith("image/") else "image/png"
        b64 = base64.b64encode(raw_bytes).decode("ascii")
        fig_id = f"img-upload-{int(time.time())}"
        data_url = f"data:{img_mime};base64,{b64}"
        return {
            "ok": True,
            "filename": filename,
            "fileType": "image",
            "pageCount": 1,
            "pages": [{"page": 1, "text": "", "tables": [], "images": [{"id": fig_id, "caption": filename, "page": 1}], "confidence": "low", "needsOcr": True}],
            "headings": [],
            "extractedImages": [{"id": fig_id, "page": 1, "width": 0, "height": 0, "mimeType": img_mime, "caption": filename, "dataUrl": data_url, "isPageFallback": True}],
            "markdown": f"![{filename}](academy-fig://{fig_id})\n*{filename} (Uploaded Source Visual)*",
            "warnings": [{"page": 1, "severity": "review_required", "message": "Uploaded image preserved directly; transcribe equations or run AI Smart Formatting."}],
        }
    raise HTTPException(status_code=415, detail=f"Unsupported document format: {filename} ({mime_type})")


@app.post("/notes/import-drive")
async def notes_import_drive(req: DriveImportRequest, request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local", limit=20)
    _require_founder(request, req.actor_email, req.actor_role)

    fetched = await fetch_drive_document(req.url, oauth_token=req.oauth_token)
    if not fetched.get("ok"):
        return fetched

    meta = fetched["metadata"]
    raw_bytes = fetched["raw_bytes"]
    extracted = _dispatch_extraction(raw_bytes, meta.get("name", "drive_document.pdf"), meta.get("mimeType", "application/pdf"))
    return {
        **extracted,
        "driveMetadata": meta,
        "rawPdfBase64": base64.b64encode(raw_bytes).decode("ascii") if extracted.get("fileType") == "pdf" and len(raw_bytes) <= 8 * 1024 * 1024 else None,
    }


@app.post("/notes/extract-upload")
async def notes_extract_upload(req: UploadExtractRequest, request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local", limit=30)
    _require_founder(request, req.actor_email, req.actor_role)
    try:
        clean_b64 = re.sub(r"^data:[^;]+;base64,", "", req.base64_data)
        raw_bytes = base64.b64decode(clean_b64)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 payload.")

    if len(raw_bytes) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 25 MB limit.")

    return _dispatch_extraction(raw_bytes, req.filename, req.mime_type or "application/pdf")


@app.post("/notes/verify-math")
async def notes_verify_math(req: MathVerifyRequest, request: Request) -> Dict[str, Any]:
    _check_rate_limit(request.client.host if request.client else "local", limit=80)
    return verify_academic_calculation(
        formula_kind=req.formula_kind,
        variables=req.variables,
        expression=req.expression,
    )


@app.post("/notes/generate-stream")
async def notes_generate_stream(req: NotesStreamRequest, request: Request) -> StreamingResponse:
    _check_rate_limit(request.client.host if request.client else "local", limit=30)

    async def event_gen():
        if ai_router.groq_key and not ai_router.groq_invalid:
            try:
                async with httpx.AsyncClient(timeout=60.0) as client:
                    async with client.stream(
                        "POST",
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {ai_router.groq_key}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "model": "llama-3.3-70b-versatile",
                            "messages": [
                                {"role": "system", "content": req.system_prompt},
                                {"role": "user", "content": req.user_prompt},
                            ],
                            "temperature": req.temperature,
                            "max_tokens": req.max_tokens,
                            "stream": True,
                        },
                    ) as resp:
                        if resp.status_code == 200:
                            async for line in resp.aiter_lines():
                                if line.startswith("data: "):
                                    yield f"{line}\n\n"
                            return
            except Exception:
                pass

        if ai_router.gemini_key:
            try:
                async with httpx.AsyncClient(timeout=45.0) as client:
                    g_res = await client.post(
                        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={ai_router.gemini_key}",
                        json={
                            "contents": [{"parts": [{"text": f"{req.system_prompt}\n\n{req.user_prompt}"}]}],
                            "generationConfig": {"temperature": req.temperature, "maxOutputTokens": req.max_tokens},
                        },
                    )
                    if g_res.status_code == 200:
                        txt = g_res.json()["candidates"][0]["content"]["parts"][0]["text"]
                        payload = json.dumps({"choices": [{"delta": {"content": txt}}]})
                        yield f"data: {payload}\n\n"
                        yield "data: [DONE]\n\n"
                        return
            except Exception:
                pass

        yield f"data: {json.dumps({'error': 'AI streaming providers unavailable'})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_gen(), media_type="text/event-stream")

