/**
 * Cloudflare Pages Function: /api/ai-proxy
 * Secure Edge AI Gateway: Keeps API keys 100% secret from client bundles.
 */

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
}

export async function onRequestPost(context) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
  };

  try {
    const body = await context.request.json().catch(() => ({}));
    const {
      messages = [],
      prompt = '',
      systemInstruction = '',
      temperature = 0.7,
      maxTokens = 2048,
      stream = false,
      imageBase64 = null,
      imageMimeType = 'image/png',
    } = body;

    // Resolve credentials from server environment secrets (never exposed to browser)
    const workersAi = context.env?.AI || null;
    const geminiKey = context.env?.GEMINI_API_KEY || context.env?.VITE_GEMINI_API_KEY || '';
    const groqKey = context.env?.GROQ_API_KEY || context.env?.VITE_GROQ_API_KEY || '';
    const openRouterKey = context.env?.OPENROUTER_API_KEY || context.env?.VITE_OPENROUTER_API_KEY || '';

    // If neither Workers AI nor keys are configured on Cloudflare env, return fallback hint to client
    if (!workersAi && !geminiKey && !groqKey && !openRouterKey) {
      return new Response(
        JSON.stringify({ ok: false, error: 'No AI runtime or server keys configured in Cloudflare environment', fallback: true }),
        { status: 200, headers: corsHeaders }
      );
    }

    // Prepare unified messages array
    const chatMessages = messages.length > 0 ? [...messages] : [{ role: 'user', content: prompt }];
    if (systemInstruction && !chatMessages.some(m => m.role === 'system')) {
      chatMessages.unshift({ role: 'system', content: systemInstruction });
    }

    const cappedMaxTokens = Math.min(Math.max(Number(maxTokens) || 2048, 64), 8192);

    // 0. Streaming SSE Mode (ChatGPT-style progressive token delivery)
    if (stream && groqKey && !imageBase64) {
      try {
        const groqStreamRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: chatMessages.map(m => ({
              role: m.role === 'ai' ? 'assistant' : m.role,
              content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
            })),
            temperature,
            max_tokens: cappedMaxTokens,
            stream: true,
          }),
        });
        if (groqStreamRes.ok && groqStreamRes.body) {
          return new Response(groqStreamRes.body, {
            status: 200,
            headers: {
              'Access-Control-Allow-Origin': '*',
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache, no-transform',
            },
          });
        }
      } catch (_) {
        // Fall through to standard completion engines
      }
    }

    // 1. Primary Edge Engine: Groq Ultra-Low Latency (text-only)
    if (groqKey && !imageBase64) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: chatMessages.map(m => ({
              role: m.role === 'ai' ? 'assistant' : m.role,
              content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
            })),
            temperature,
            max_tokens: cappedMaxTokens,
          }),
        });

        if (groqRes.ok) {
          const data = await groqRes.json();
          const content = data.choices?.[0]?.message?.content?.trim();
          const finishReason = data.choices?.[0]?.finish_reason || 'stop';
          if (content) {
            return new Response(JSON.stringify({ ok: true, content, finishReason, engine: 'groq-llama-3.3' }), {
              status: 200,
              headers: corsHeaders,
            });
          }
        }
      } catch (err) {
        // Fallback to Gemini
      }
    }

    // 2. Secondary / Multimodal Edge Engine: Gemini Flash (active v1beta models)
    if (geminiKey) {
      const promptText = chatMessages
        .map(m => `${m.role.toUpperCase()}: ${typeof m.content === 'string' ? m.content : JSON.stringify(m.content)}`)
        .join('\n\n');

      const parts = [{ text: promptText }];
      if (imageBase64 && typeof imageBase64 === 'string') {
        const cleanB64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
        parts.push({
          inlineData: {
            mimeType: imageMimeType || 'image/png',
            data: cleanB64,
          },
        });
      }

      for (const geminiModel of ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-1.5-flash']) {
        try {
          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: {
                  temperature,
                  maxOutputTokens: cappedMaxTokens,
                },
              }),
            }
          );

          if (gRes.ok) {
            const data = await gRes.json();
            const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            const finishReason = data.candidates?.[0]?.finishReason || 'STOP';
            if (content) {
              return new Response(JSON.stringify({ ok: true, content, finishReason, engine: geminiModel }), {
                status: 200,
                headers: corsHeaders,
              });
            }
          } else if (gRes.status === 401 || gRes.status === 403) {
            break;
          }
        } catch (err) {
          // Try next model or fallback to OpenRouter
        }
      }
    }

    // 3. Fallback Edge Engine: OpenRouter
    if (openRouterKey && !imageBase64) {
      try {
        const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemma-4-26b-a4b-it:free',
            messages: chatMessages,
            temperature,
            max_tokens: cappedMaxTokens,
          }),
        });

        if (orRes.ok) {
          const data = await orRes.json();
          const content = data.choices?.[0]?.message?.content?.trim();
          const finishReason = data.choices?.[0]?.finish_reason || 'stop';
          if (content) {
            return new Response(JSON.stringify({ ok: true, content, finishReason, engine: 'openrouter' }), {
              status: 200,
              headers: corsHeaders,
            });
          }
        }
      } catch (err) {
        // Failed
      }
    }

    // 4. Native Cloudflare Workers AI Binding (Zero external key required)
    if (workersAi && !imageBase64) {
      const normalizedMessages = chatMessages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : (['system', 'user', 'assistant'].includes(m.role) ? m.role : 'user'),
        content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
      }));

      for (const cfModel of ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast']) {
        try {
          if (stream) {
            const aiStream = await workersAi.run(cfModel, {
              messages: normalizedMessages,
              temperature,
              max_tokens: cappedMaxTokens,
              stream: true,
            });
            return new Response(aiStream, {
              status: 200,
              headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
              },
            });
          }

          const aiResult = await workersAi.run(cfModel, {
            messages: normalizedMessages,
            temperature,
            max_tokens: cappedMaxTokens,
          });
          const content = (
            aiResult?.response ||
            aiResult?.choices?.[0]?.message?.content ||
            ''
          ).trim();
          if (content) {
            return new Response(
              JSON.stringify({ ok: true, content, finishReason: 'stop', engine: `cf-workers-ai:${cfModel}` }),
              { status: 200, headers: corsHeaders }
            );
          }
        } catch (cfErr) {
          // Try next Workers AI model
        }
      }
    }

    return new Response(
      JSON.stringify({ ok: false, error: 'All edge AI providers were unavailable', fallback: true }),
      { status: 502, headers: corsHeaders }
    );
  } catch (globalErr) {
    return new Response(
      JSON.stringify({ ok: false, error: globalErr.message || 'Server error', fallback: true }),
      { status: 500, headers: corsHeaders }
    );
  }
}
