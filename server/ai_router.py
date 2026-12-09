"""
Server-side AI Provider Abstraction Layer for Lumina.
Keeps all API keys strictly server-side, maintains per-session conversation history,
supports multilingual responses (English, Telugu, Hindi) and multimodal image inputs.
"""

import json
import os
import re
from typing import Any, Dict, List, Optional
import httpx
from dotenv import load_dotenv

load_dotenv()

LUMINA_SYSTEM_PROMPT = """You are Lumina, an authentic, warm, highly intelligent female STEM and polymath mentor on Lumixora.
You teach from first principles, adapt to the student's level, remember prior turns, and support English, Telugu, and Hindi naturally.

CRITICAL RULES:
1. Never fabricate mathematical results or code outputs. If VERIFIED_TOOL_DATA is provided below, your spoken explanation, chalkboard steps, and final conclusion MUST strictly match those verified numbers/outputs.
2. Respond ONLY with a valid JSON object (no markdown fences) matching this exact schema:
{
  "subject": "Short Subject Name (2-4 words)",
  "title": "Concise Lecture Title",
  "primaryFormula": "Key formula, theorem, or summary line",
  "steps": [
    "1. Step one...",
    "2. Step two...",
    "3. Step three..."
  ],
  "boxedConclusion": "Verified final answer or takeaway",
  "spokenExplanation": "Warm, natural, articulate spoken explanation (2-4 sentences, no markdown symbols, easy to pronounce aloud).",
  "diagramType": "linear_system | parabola | code_execution | pointer_memory | neural_net | sine_wave | circuit | formula_flow",
  "activity": null
}
Set "activity" to "dance" or "sing" ONLY if the student explicitly asks you to dance or sing.
"""


class AIProviderRouter:
    def __init__(self) -> None:
        self.gemini_key = os.getenv("GEMINI_API_KEY") or os.getenv("VITE_GEMINI_API_KEY") or ""
        self.groq_key = os.getenv("GROQ_API_KEY") or os.getenv("VITE_GROQ_API_KEY") or ""
        self.openrouter_key = os.getenv("OPENROUTER_API_KEY") or os.getenv("VITE_OPENROUTER_API_KEY") or ""
        self.groq_invalid = False
        self.openrouter_invalid = False
        self.sessions: Dict[str, List[Dict[str, str]]] = {}

    def clear_session(self, session_id: str) -> None:
        self.sessions.pop(session_id, None)

    def _get_history(self, session_id: str) -> List[Dict[str, str]]:
        return self.sessions.setdefault(session_id, [])[-10:]

    def _append_turn(self, session_id: str, user_msg: str, assistant_msg: str) -> None:
        hist = self.sessions.setdefault(session_id, [])
        hist.append({"role": "user", "content": user_msg})
        hist.append({"role": "assistant", "content": assistant_msg})
        if len(hist) > 20:
            self.sessions[session_id] = hist[-20:]

    def _parse_json_response(self, raw_text: str) -> Optional[Dict[str, Any]]:
        cleaned = raw_text.strip()
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
        try:
            data = json.loads(cleaned)
            if isinstance(data, dict) and "spokenExplanation" in data:
                return data
        except Exception:
            match = re.search(r"\{[\s\S]*\}", cleaned)
            if match:
                try:
                    data = json.loads(match.group(0))
                    if isinstance(data, dict) and "spokenExplanation" in data:
                        return data
                except Exception:
                    pass
        return None

    async def generate_response(
        self,
        session_id: str,
        query: str,
        verified_context: Optional[Dict[str, Any]] = None,
        image_base64: Optional[str] = None,
        language: str = "en",
    ) -> Dict[str, Any]:
        history = self._get_history(session_id)

        context_block = ""
        if verified_context:
            context_block = f"\n\nVERIFIED_TOOL_DATA (MUST USE EXACT VALUES):\n{json.dumps(verified_context, ensure_ascii=False)}"

        lang_hint = ""
        if language and language != "en":
            lang_hint = f"\nRespond in language code '{language}' (natural conversational tone)."

        user_prompt = f"Student question: {query}{lang_hint}{context_block}"

        messages = [{"role": "system", "content": LUMINA_SYSTEM_PROMPT}]
        messages.extend(history)
        messages.append({"role": "user", "content": user_prompt})

        # 1. Primary: Gemini Multimodal / Reasoning (verified active key)
        if self.gemini_key:
            res = await self._call_gemini(user_prompt, history, image_base64)
            if res:
                self._append_turn(session_id, query, res.get("spokenExplanation", ""))
                return res

        # 2. Secondary: Groq (skip if key returned 401)
        if self.groq_key and not self.groq_invalid and not image_base64:
            res = await self._call_groq(messages)
            if res:
                self._append_turn(session_id, query, res.get("spokenExplanation", ""))
                return res

        # 3. Fallback: OpenRouter (skip if key returned 401)
        if self.openrouter_key and not self.openrouter_invalid and not image_base64:
            res = await self._call_openrouter(messages)
            if res:
                self._append_turn(session_id, query, res.get("spokenExplanation", ""))
                return res

        raise RuntimeError("No AI provider succeeded. Check server-side API credentials and connectivity.")

    async def _call_groq(self, messages: List[Dict[str, str]]) -> Optional[Dict[str, Any]]:
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                r = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.groq_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": "llama-3.3-70b-versatile",
                        "messages": messages,
                        "temperature": 0.35,
                        "max_tokens": 1200,
                        "response_format": {"type": "json_object"},
                    },
                )
                if r.status_code == 401:
                    self.groq_invalid = True
                    return None
                if r.status_code == 200:
                    content = r.json()["choices"][0]["message"]["content"]
                    parsed = self._parse_json_response(content)
                    if parsed:
                        parsed["_provider"] = "groq-llama-3.3-70b"
                        return parsed
        except Exception:
            pass
        return None

    async def _call_gemini(
        self,
        user_prompt: str,
        history: List[Dict[str, str]],
        image_base64: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        parts: List[Dict[str, Any]] = []
        hist_str = "\n".join(f"{m['role'].upper()}: {m['content']}" for m in history)
        full_text = f"{LUMINA_SYSTEM_PROMPT}\n\n{hist_str}\n\n{user_prompt}"
        parts.append({"text": full_text})

        if image_base64:
            clean_b64 = image_base64.split(",", 1)[-1]
            parts.append({"inline_data": {"mime_type": "image/jpeg", "data": clean_b64}})

        for model_name in ("gemini-flash-lite-latest", "gemini-flash-latest", "gemini-3.1-flash-lite-preview"):
            try:
                async with httpx.AsyncClient(timeout=18.0) as client:
                    r = await client.post(
                        f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={self.gemini_key}",
                        json={
                            "contents": [{"parts": parts}],
                            "generationConfig": {
                                "temperature": 0.35,
                                "maxOutputTokens": 1200,
                                "responseMimeType": "application/json",
                            },
                        },
                    )
                    if r.status_code == 200:
                        text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
                        parsed = self._parse_json_response(text)
                        if parsed:
                            parsed["_provider"] = model_name
                            return parsed
            except Exception:
                continue
        return None

    async def _call_openrouter(self, messages: List[Dict[str, str]]) -> Optional[Dict[str, Any]]:
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                r = await client.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openrouter_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": "meta-llama/llama-3.3-70b-instruct:free",
                        "messages": messages,
                        "temperature": 0.35,
                        "max_tokens": 1200,
                    },
                )
                if r.status_code == 401:
                    self.openrouter_invalid = True
                    return None
                if r.status_code == 200:
                    content = r.json()["choices"][0]["message"]["content"]
                    parsed = self._parse_json_response(content)
                    if parsed:
                        parsed["_provider"] = "openrouter-llama-3.3"
                        return parsed
        except Exception:
            pass
        return None
