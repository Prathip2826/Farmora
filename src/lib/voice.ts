"use client";
// Browser voice helpers: speak (server TTS with browser fallback) and listen (Web Speech API).
import type { Lang } from "@/store";

let current: HTMLAudioElement | null = null;

export function stopSpeaking() {
  try { current?.pause(); } catch {}
  current = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

function browserSpeak(text: string, lang: Lang, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) { onEnd?.(); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "ta" ? "ta-IN" : "en-IN";
  const v = window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith(lang === "ta" ? "ta" : "en-in"));
  if (v) u.voice = v;
  u.rate = 0.95;
  u.onend = () => onEnd?.();
  window.speechSynthesis.speak(u);
}

export async function speak(text: string, lang: Lang, onEnd?: () => void) {
  stopSpeaking();
  const clean = text.replace(/[*_#`>|-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 1500);
  if (!clean) return;
  try {
    const audio = new Audio(`/api/tts?lang=${lang}&text=${encodeURIComponent(clean)}`);
    current = audio;
    audio.onended = () => onEnd?.();
    audio.onerror = () => browserSpeak(clean, lang, onEnd);
    await audio.play();
  } catch {
    browserSpeak(clean, lang, onEnd);
  }
}

export function canListen() {
  return typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
}

export function listen(lang: Lang, handlers: {
  onText: (finalText: string) => void;
  onInterim?: (t: string) => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}) {
  const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) { handlers.onError?.("Voice input works in Chrome or Edge"); return null; }
  const rec = new SR();
  rec.lang = lang === "ta" ? "ta-IN" : "en-IN";
  rec.interimResults = true;
  rec.continuous = false;
  let finalText = "";
  rec.onresult = (e: any) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
    }
    handlers.onInterim?.(finalText + interim);
  };
  rec.onerror = (e: any) => handlers.onError?.(e?.error ?? "mic error");
  rec.onend = () => { if (finalText.trim()) handlers.onText(finalText.trim()); handlers.onEnd?.(); };
  rec.start();
  return rec;
}
