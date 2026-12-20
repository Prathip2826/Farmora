import { NextRequest } from "next/server";

export const runtime = "nodejs";

// Splits text into <=180 char chunks at sentence/word boundaries.
function chunks(text: string, max = 180): string[] {
  const out: string[] = [];
  const parts = text.replace(/[*_#`>]/g, " ").replace(/\s+/g, " ").trim()
    .split(/(?<=[.!?।\n])\s+/);
  let cur = "";
  for (const p of parts) {
    if ((cur + " " + p).trim().length <= max) { cur = (cur + " " + p).trim(); continue; }
    if (cur) out.push(cur);
    if (p.length <= max) { cur = p; continue; }
    let w = "";
    for (const word of p.split(" ")) {
      if ((w + " " + word).trim().length > max) { out.push(w); w = word; } else w = (w + " " + word).trim();
    }
    cur = w;
  }
  if (cur) out.push(cur);
  return out.slice(0, 12);
}

export async function GET(req: NextRequest) {
  const text = req.nextUrl.searchParams.get("text") ?? "";
  const lang = req.nextUrl.searchParams.get("lang") === "en" ? "en" : "ta";
  if (!text.trim()) return new Response("text required", { status: 400 });

  try {
    const buffers: ArrayBuffer[] = [];
    for (const c of chunks(text)) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(c)}`;
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!r.ok) throw new Error(`tts ${r.status}`);
      buffers.push(await r.arrayBuffer());
    }
    const total = Buffer.concat(buffers.map((b) => Buffer.from(b)));
    return new Response(total, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" },
    });
  } catch (e: any) {
    return new Response(`tts failed: ${e?.message}`, { status: 502 });
  }
}
