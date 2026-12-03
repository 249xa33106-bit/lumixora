/**
 * Lumina Real-Time Client & Action Timeline Runner
 * Connects the frontend cleanly to:
 * 1. FastAPI Backend (/lumina-api) in local dev when active
 * 2. Verified client-side math/code/STEM engine + Live Edge AI (/api/ai-proxy via aiService)
 * 3. Live Academic Encyclopedic fallback (Wikipedia REST API) for open-ended queries when keys are offline
 * Supports AbortController cancellation for instant barge-in.
 */

import { callAICompletion } from './aiService';
import {
  analyzeDoubt,
  analyzeExactOrCuratedDoubt,
  buildClientTeachingTimeline,
  normalizeTypoQuery
} from '../components/Lumina3DClassroom/LuminaKnowledgeEngine';

const API_BASE = '/lumina-api';

const LUMINA_JSON_SYSTEM_PROMPT = `You are Lumina, an authentic, warm, highly intelligent STEM and polymath mentor on Lumixora.
Respond ONLY with a valid JSON object (no markdown fences) matching this exact schema:
{
  "subject": "Short Subject Name (2-4 words)",
  "title": "Concise Lecture Title",
  "primaryFormula": "Key definition, formula, or syntax line",
  "steps": [
    "1. Step or point one...",
    "2. Step or point two...",
    "3. Step or point three..."
  ],
  "boxedConclusion": "Verified final answer or concise takeaway",
  "spokenExplanation": "Warm, natural spoken explanation (2-3 crisp sentences, plain words easy to read aloud).",
  "diagramType": "code_execution | concept_map | parabola | linear_system | tangent_curve | sine_wave | triangle | circuit | tree | neural_net | pointer_memory | hash_table",
  "diagramData": {}
}`;

async function fetchAcademicEncyclopediaSummary(rawQuery, signal) {
  try {
    const cleaned = normalizeTypoQuery(rawQuery)
      .replace(/^(what\s+is|what\s+are|define|definition\s+of|explain|tell\s+me\s+about|meaning\s+of|how\s+does|how\s+do|why\s+is|why\s+does)\s+/i, '')
      .replace(/[?!.]+$/g, '')
      .trim();
    if (!cleaned || cleaned.length < 2) return null;

    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned)}&srlimit=4&format=json&origin=*`;
    const searchRes = await fetch(searchUrl, { signal });
    if (!searchRes.ok) return null;
    const searchJson = await searchRes.json();
    const results = searchJson?.query?.search || [];
    if (!results.length) return null;

    // Avoid pure disambiguation / film / comedy troupe hits unless explicitly asked
    const preferred = results.find(r => !/(disambiguation|film\)|comedy troupe|band\)|album\))/i.test(r.title)) || results[0];
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(preferred.title)}`;
    const sumRes = await fetch(summaryUrl, { signal });
    if (!sumRes.ok) return null;
    const sumJson = await sumRes.json();
    const extract = (sumJson?.extract || '').trim();
    if (!extract || extract.length < 40) return null;

    const sentences = extract
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .filter(s => s.length > 15);

    const first = sentences[0] || extract.slice(0, 140);
    const second = sentences[1] || `Core mechanism and principles underlying ${preferred.title}.`;
    const third = sentences[2] || `Widely studied in ${sumJson?.description || 'modern science and engineering'}.`;

    const subjectDesc = (sumJson?.description || 'Academic Encyclopedia').slice(0, 32);
    const shortTitle = preferred.title.slice(0, 40);

    return {
      id: 'wiki_' + Date.now(),
      subject: subjectDesc,
      title: shortTitle,
      primaryFormula: `${shortTitle}: Core Concept`,
      steps: [
        `1. Definition: ${first}`,
        `2. Mechanism: ${second}`,
        `3. Context: ${third}`
      ],
      boxedConclusion: first.length > 88 ? `${first.slice(0, 85)}...` : first,
      spokenExplanation: `${first} ${second}`.slice(0, 380),
      diagramType: 'concept_map',
      diagramData: {
        center: shortTitle,
        nodes: ['Definition', 'Core Principle', 'Mechanism', 'Applications']
      },
      isCustom: true,
      rawQuery
    };
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    return null;
  }
}

export class LuminaSessionClient {
  constructor(sessionId = `lumina_${Date.now()}`) {
    this.sessionId = sessionId;
    this.activeAbort = null;
    this.timelineTimers = [];
    this.history = [];
  }

  clearTimeline() {
    this.timelineTimers.forEach((id) => clearTimeout(id));
    this.timelineTimers = [];
  }

  abortPending() {
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    this.clearTimeline();
  }

  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      const ctype = res.headers.get('content-type') || '';
      if (!res.ok || !ctype.includes('application/json')) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async ask({ query, language = 'en', imageBase64 = null }) {
    this.abortPending();
    this.activeAbort = new AbortController();
    const signal = this.activeAbort.signal;
    const cleanQuery = (query || '').trim();

    // 1. Try local FastAPI server ONLY in local development
    const isLocalHost = typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (isLocalHost) {
      try {
        const res = await fetch(`${API_BASE}/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal,
          body: JSON.stringify({
            session_id: this.sessionId,
            query: cleanQuery,
            language,
            image_base64: imageBase64,
          }),
        });
        const ctype = res.headers.get('content-type') || '';
        if (res.ok && ctype.includes('application/json')) {
          const data = await res.json();
          if (data?.lecturePlan) return data;
        }
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
      }
    }

    // 2. Check deterministic Math / Code / Curated STEM & CS knowledge when English & no image
    const exactMatch = !imageBase64 ? analyzeExactOrCuratedDoubt(cleanQuery) : null;
    if (exactMatch && language === 'en') {
      return {
        lecturePlan: exactMatch,
        actionTimeline: buildClientTeachingTimeline(exactMatch),
      };
    }

    // 3. Try Cloud Edge AI / Client AI completion (/api/ai-proxy -> OpenRouter -> Groq -> Gemini)
    try {
      const langNote = language && language !== 'en'
        ? ` Respond naturally in language code "${language}".`
        : '';
      const messages = [
        { role: 'system', content: LUMINA_JSON_SYSTEM_PROMPT },
        ...this.history.slice(-6),
        {
          role: 'user',
          content: imageBase64
            ? [
                { type: 'text', text: `Student question: ${cleanQuery}.${langNote}` },
                { type: 'image_url', image_url: { url: imageBase64 } },
              ]
            : `Student question: ${cleanQuery}.${langNote}`,
        },
      ];

      const aiText = await callAICompletion({
        messages,
        temperature: 0.3,
        maxTokens: 1100,
      });

      if (signal.aborted) {
        const abortErr = new Error('Aborted');
        abortErr.name = 'AbortError';
        throw abortErr;
      }

      if (aiText) {
        const stripped = aiText.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
        const jsonMatch = stripped.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed && (parsed.spokenExplanation || parsed.title || parsed.steps)) {
            const lecturePlan = {
              id: 'ai_' + Date.now(),
              subject: parsed.subject || 'Lumina AI Mentor',
              title: parsed.title || cleanQuery,
              primaryFormula: parsed.primaryFormula || 'Core Principle',
              steps: Array.isArray(parsed.steps) && parsed.steps.length > 0
                ? parsed.steps
                : ['1. Core concept analyzed cleanly.'],
              boxedConclusion: parsed.boxedConclusion || 'Verified Analytical Summary',
              spokenExplanation: parsed.spokenExplanation || parsed.boxedConclusion || cleanQuery,
              diagramType: parsed.diagramType || 'concept_map',
              diagramData: parsed.diagramData || {},
              isCustom: true,
              rawQuery: cleanQuery,
            };
            this.history.push({ role: 'user', content: cleanQuery });
            this.history.push({ role: 'assistant', content: lecturePlan.spokenExplanation });
            return {
              lecturePlan,
              actionTimeline: buildClientTeachingTimeline(lecturePlan),
            };
          }
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
    }

    // 4. Return exact match if language was non-English and live AI was unavailable
    if (exactMatch) {
      return {
        lecturePlan: exactMatch,
        actionTimeline: buildClientTeachingTimeline(exactMatch),
      };
    }

    // 5. Academic Encyclopedia REST fallback (CORS-safe, zero-key live knowledge lookup)
    const wikiPlan = await fetchAcademicEncyclopediaSummary(cleanQuery, signal);
    if (wikiPlan) {
      return {
        lecturePlan: wikiPlan,
        actionTimeline: buildClientTeachingTimeline(wikiPlan),
      };
    }

    // 6. Final deterministic classifier fallback
    const fallbackPlan = analyzeDoubt(cleanQuery);
    return {
      lecturePlan: fallbackPlan,
      actionTimeline: buildClientTeachingTimeline(fallbackPlan),
    };
  }

  async executeCode(code) {
    const res = await fetch(`${API_BASE}/execute-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    return await res.json();
  }

  async resetSession() {
    this.abortPending();
    this.history = [];
    if (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      await fetch(`${API_BASE}/reset-session?session_id=${encodeURIComponent(this.sessionId)}`, {
        method: 'POST',
      }).catch(() => {});
    }
  }

  /**
   * Executes a validated Action Orchestrator timeline deterministically.
   * Each action invokes the registered handler at its exact t_ms timestamp.
   */
  runTimeline(timeline = [], onAction) {
    this.clearTimeline();
    timeline.forEach((step) => {
      const id = setTimeout(() => {
        if (onAction) onAction(step);
      }, step.t_ms || 0);
      this.timelineTimers.push(id);
    });
  }
}
