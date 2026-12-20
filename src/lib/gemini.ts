// Server-only Gemini helper (REST, no SDK needed).
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function models(): string[] {
  const fromEnv = process.env.GEMINI_MODEL?.trim();
  const list = [fromEnv, "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean) as string[];
  return Array.from(new Set(list));
}

export function hasGeminiKey() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function geminiGenerate(opts: {
  parts: any[];
  system?: string;
  schema?: any;
  temperature?: number;
  history?: { role: "user" | "model"; parts: any[] }[];
  timeoutMs?: number;
}): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing in .env.local");

  const body: any = {
    contents: [...(opts.history ?? []), { role: "user", parts: opts.parts }],
    generationConfig: { temperature: opts.temperature ?? 0.4 },
  };
  if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };
  if (opts.schema) {
    body.generationConfig.responseMimeType = "application/json";
    body.generationConfig.responseSchema = opts.schema;
  }

  let lastErr = "";
  for (const model of models()) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 45000);
    try {
      const res = await fetch(`${BASE}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        lastErr = `${model}: ${data?.error?.message ?? res.status}`;
        // Try the next model only when this one is unavailable.
        if (res.status === 404 || res.status === 400 && /model/i.test(lastErr)) continue;
        throw new Error(lastErr);
      }
      const text = (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p: any) => p.text ?? "").join("");
      if (!text) throw new Error(`${model}: empty response`);
      return text;
    } catch (e: any) {
      lastErr = e?.name === "AbortError" ? `${model}: timeout` : (e?.message ?? String(e));
      if (!/404|not found|not supported/i.test(lastErr)) throw new Error(lastErr);
    } finally {
      clearTimeout(t);
    }
  }
  throw new Error(lastErr || "No Gemini model available");
}
