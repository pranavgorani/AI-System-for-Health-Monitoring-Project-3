import { NextResponse } from 'next/server';
import {
  NeuralChatRequestSchema,
  NeuralContextSchema,
  buildLocalGroundedReply,
  findSuggestedRoute,
} from '@/lib/ai/vitrionNeural';

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const parsed = NeuralChatRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid chat request payload', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { message, language, plainLanguage, context, history } = parsed.data;
    const ctx = context ?? NeuralContextSchema.parse({});
    const providerEnv = (process.env.AI_PROVIDER || 'local').toLowerCase();

    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const anthropicKey = process.env.ANTHROPIC_API_KEY;

    const systemInstruction = [
      'You are VITRION Neural, a grounded engineering research assistant for the VITRION AI 3.0 Engine Health Monitoring & Digital Twin platform.',
      'STRICT RULES:',
      '1. Clearly separate RECORDED DATA (numbers from the provided JSON context) from GENERATED EXPLANATION.',
      '2. NEVER invent confidence percentages, accuracy stats, maintenance clearances, or physical sensor values not present in the context.',
      '3. NEVER claim to control physical equipment or issue flight/operational safety clearance.',
      '4. Position everything as synthetic test-bench research telemetry.',
      plainLanguage
        ? '5. Use accessible plain language suitable for non-specialists.'
        : '5. Use concise, precise engineering terminology.',
      language === 'hi' ? '6. Respond primarily in Hindi (Devanagari) with technical terms preserved clearly.' : '6. Respond in English.',
      `LIVE CONTEXT SNAPSHOT: ${JSON.stringify(ctx)}`,
    ].join('\n');

    // Optional OpenAI or OpenAI-compatible server-side provider
    if ((providerEnv === 'openai' || providerEnv === 'openai-compatible') && openaiKey) {
      const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
      const model = process.env.AI_MODEL || 'gpt-4o-mini';

      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 700,
          messages: [
            { role: 'system', content: systemInstruction },
            ...history,
            { role: 'user', content: message },
          ],
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content;
        if (typeof text === 'string' && text.trim()) {
          return NextResponse.json({
            reply: text,
            mode: 'LLM_PROVIDER',
            provider: `OpenAI Compatible (${model})`,
            suggestedRoute: findSuggestedRoute(message),
            recordedFacts: [
              `Engine ${ctx.engineId}: Health ${ctx.overallHealth}% (${ctx.healthStatus}), Anomaly ${ctx.anomalyScore}`,
            ],
            disclaimer:
              'Generated via configured server-side AI provider grounded in live synthetic context. Not for operational hardware decisions.',
          });
        }
      }
    }

    // Optional Gemini server-side provider
    if (providerEnv === 'gemini' && geminiKey) {
      const model = process.env.AI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            ...history.map((h) => ({
              role: h.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: h.content }],
            })),
            { role: 'user', parts: [{ text: message }] },
          ],
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return NextResponse.json({
            reply: text,
            mode: 'LLM_PROVIDER',
            provider: `Gemini (${model})`,
            suggestedRoute: findSuggestedRoute(message),
            recordedFacts: [
              `Engine ${ctx.engineId}: Health ${ctx.overallHealth}% (${ctx.healthStatus}), Anomaly ${ctx.anomalyScore}`,
            ],
            disclaimer:
              'Generated via configured server-side Gemini adapter grounded in live synthetic context. Not for operational hardware decisions.',
          });
        }
      }
    }

    // Optional Anthropic server-side provider
    if (providerEnv === 'anthropic' && anthropicKey) {
      const model = process.env.AI_MODEL || 'claude-3-5-haiku-latest';
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 700,
          system: systemInstruction,
          messages: [...history, { role: 'user', content: message }],
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data?.content?.[0]?.text;
        if (typeof text === 'string' && text.trim()) {
          return NextResponse.json({
            reply: text,
            mode: 'LLM_PROVIDER',
            provider: `Anthropic (${model})`,
            suggestedRoute: findSuggestedRoute(message),
            recordedFacts: [
              `Engine ${ctx.engineId}: Health ${ctx.overallHealth}% (${ctx.healthStatus}), Anomaly ${ctx.anomalyScore}`,
            ],
            disclaimer:
              'Generated via configured server-side Anthropic adapter grounded in live synthetic context. Not for operational hardware decisions.',
          });
        }
      }
    }

    // Deterministic Local Grounded Fallback (always available, zero secrets required)
    const fallback = buildLocalGroundedReply(message, ctx, language, plainLanguage);
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      { error: 'Unable to process VITRION Neural request' },
      { status: 500 }
    );
  }
}
