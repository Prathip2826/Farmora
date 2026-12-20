import { NextRequest, NextResponse } from "next/server";
import { geminiGenerate, hasGeminiKey } from "@/lib/gemini";

// ── Gemini (Primary — best Tamil + sees images) ───────────────────────────
async function callGemini(messages: any[], system: string, image?: string): Promise<string> {
  const turns = messages.slice(-10);
  const last = turns.pop();
  const history = turns.map((m: any) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content ?? "") }],
  })) as any;
  const parts: any[] = [];
  if (image) {
    const m = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  }
  parts.push({ text: String(last?.content ?? "") });
  return geminiGenerate({ system, parts, history, temperature: 0.6 });
}

const DEFAULT_SYSTEM = `You are Farmora AI, an expert agricultural assistant for Indian farmers.
You help with: crop diseases, pest control, organic farming, weather-based advice, market timing, and soil health.
Always give practical, actionable advice. Use simple language. Include organic/natural remedies when possible.
Format your responses clearly with bullet points or numbered lists when listing steps.
Always end with a brief encouragement for the farmer.`;

// ── Groq API (Primary — fast & free) ──────────────────────────────────────
async function callGroq(messages: any[], system: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("No GROQ_API_KEY");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model:       "llama-3.3-70b-versatile",
      max_tokens:  800,
      temperature: 0.7,
      messages: [
        { role: "system", content: system },
        ...messages.slice(-10),
      ],
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? "Groq API error");
  return data.choices?.[0]?.message?.content ?? "Sorry, I couldn't process that.";
}

// ── Anthropic API (Fallback) ───────────────────────────────────────────────
async function callAnthropic(messages: any[], system: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("No ANTHROPIC_API_KEY");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type":      "application/json",
      "x-api-key":         apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model:      "claude-haiku-4-5-20251001",
      max_tokens: 800,
      system,
      messages:   messages.slice(-10),
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? "Anthropic API error");
  return data.content?.[0]?.text ?? "Sorry, I couldn't process that.";
}

// ── Main Route Handler ─────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { messages, system, image } = await req.json();
    const sysPrompt = system ?? DEFAULT_SYSTEM;

    // Gemini first: better Tamil and can see attached crop photos.
    if (hasGeminiKey()) {
      try {
        const content = await callGemini(messages, sysPrompt, image);
        return NextResponse.json({ content, provider: "gemini" });
      } catch (gErr: any) {
        console.warn("Gemini failed, falling back:", gErr?.message);
      }
    }

    // No keys at all → demo mode
    if (!process.env.GROQ_API_KEY && !process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({
        content:  getDemoResponse(),
        provider: "demo",
      });
    }

    let content: string;
    let provider: string;

    // Try Groq first (faster + free tier generous)
    if (process.env.GROQ_API_KEY) {
      try {
        content  = await callGroq(messages, sysPrompt);
        provider = "groq";
      } catch (groqErr) {
        console.warn("Groq failed, falling back to Anthropic:", groqErr);
        // Fallback to Anthropic
        content  = await callAnthropic(messages, sysPrompt);
        provider = "anthropic-fallback";
      }
    } else {
      // Only Anthropic key available
      content  = await callAnthropic(messages, sysPrompt);
      provider = "anthropic";
    }

    return NextResponse.json({ content, provider });

  } catch (e: any) {
    console.error("Chat route error:", e?.message);
    return NextResponse.json({
      content: "⚠️ Unable to connect to AI. Please check your internet and try again.",
    });
  }
}

function getDemoResponse(): string {
  return `🌾 **Farmora AI** — Demo Mode

Add your API key to \`.env.local\` to enable real AI responses:

\`\`\`
GROQ_API_KEY=gsk_...           ← Free & fast (recommended)
ANTHROPIC_API_KEY=sk-ant-...   ← Alternative
\`\`\`

**Sample farming advice:**
For yellow leaves in rice, check for nitrogen deficiency.
Apply urea (46% N) at 2 bags/acre — first dose at tillering, second at panicle initiation.

खुशहाल खेती! 🌱`;
}
