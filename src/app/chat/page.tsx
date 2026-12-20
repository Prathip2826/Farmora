"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, ImagePlus, Trash2, Bot, User,
  Sparkles, Leaf, Bug, CloudSun, TrendingUp, FlaskConical, Mic, MicOff, Volume2, VolumeX, Languages,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useChatStore, useLangStore } from "@/store";
import { speak, stopSpeaking, listen, canListen } from "@/lib/voice";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  { icon: Bug,          text: "Why are my tomato leaves turning yellow?",   color: "#ef4444" },
  { icon: Leaf,         text: "Which crop suits Tamil Nadu this season?",    color: "#22c55e" },
  { icon: FlaskConical, text: "How to improve soil health organically?",     color: "#f59e0b" },
  { icon: CloudSun,     text: "Weather impact on cotton crop this week?",    color: "#38bdf8" },
  { icon: TrendingUp,   text: "Best time to sell onions for max profit?",    color: "#8b5cf6" },
  { icon: Bug,          text: "How to control aphids without chemicals?",    color: "#ef4444" },
];

const SUGGESTIONS_TA = [
  { icon: Bug,          text: "தக்காளி இலை ஏன் மஞ்சளாகிறது?",                 color: "#ef4444" },
  { icon: Leaf,         text: "இந்த பருவத்தில் தமிழ்நாட்டில் எந்த பயிர் போடலாம்?", color: "#22c55e" },
  { icon: FlaskConical, text: "இயற்கை முறையில் மண் வளத்தை எப்படி அதிகரிப்பது?",     color: "#f59e0b" },
  { icon: CloudSun,     text: "நாளை மழை வந்தால் நெல்லுக்கு மருந்து அடிக்கலாமா?",   color: "#38bdf8" },
  { icon: TrendingUp,   text: "வெங்காயத்தை எப்போது விற்றால் நல்ல விலை கிடைக்கும்?",  color: "#8b5cf6" },
  { icon: Bug,          text: "இரசாயனம் இல்லாமல் அசுவினியை எப்படி கட்டுப்படுத்துவது?", color: "#ef4444" },
];

const SYSTEM_PROMPT = `You are Farmora AI, an expert agricultural assistant for Indian farmers.
You help with: crop diseases, pest control, organic farming, weather-based advice, market timing, and soil health.
Always give practical, actionable advice. Use simple language. Include organic/natural remedies when possible.
Format your responses clearly with bullet points or numbered lists when listing steps.
Always end with a brief encouragement for the farmer.`;

const LANG_RULE = {
  ta: "\n\nIMPORTANT: Reply ONLY in simple spoken Tamil (Tamil script) that a Tamil Nadu farmer understands, even if the question is in Tanglish or English. Keep it short: at most 6 bullet points.",
  en: "\n\nReply in simple English. Keep it short: at most 6 bullet points.",
};

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-0.5">
      {[0, 1, 2].map(i => (
        <motion.span key={i} className="block w-2 h-2 rounded-full"
          style={{ background: "var(--primary)" }}
          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`flex items-end gap-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 w-9 h-9 rounded-2xl flex items-center justify-center"
        style={{
          background: isUser
            ? "linear-gradient(135deg,var(--primary),#16a34a)"
            : "linear-gradient(135deg,#1e3a5f,#0f2a4a)",
          boxShadow: isUser
            ? "0 4px 14px rgba(34,197,94,0.3)"
            : "0 4px 14px rgba(15,42,74,0.35)",
        }}>
        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[78%] ${isUser ? "items-end" : "items-start"}`}>
        <div className="px-4 py-3 text-sm leading-relaxed"
          style={{
            background: isUser ? "linear-gradient(135deg,var(--primary),#16a34a)" : "var(--card)",
            color: isUser ? "#fff" : "var(--text)",
            borderRadius: isUser ? "20px 20px 4px 20px" : "20px 20px 20px 4px",
            border: isUser ? "none" : "1px solid var(--border)",
            boxShadow: isUser ? "0 4px 20px rgba(34,197,94,0.25)" : "0 2px 12px rgba(0,0,0,0.06)",
          }}>
          {msg.thinking ? (
            <TypingDots />
          ) : (
            <div className="whitespace-pre-wrap">{msg.content}</div>
          )}
          {msg.imageUrl && (
            <img src={msg.imageUrl} alt="crop"
              className="mt-2 rounded-xl max-w-xs w-full object-cover" />
          )}
        </div>
        {!msg.thinking && (
          <span className="text-[10px] px-1" style={{ color: "var(--muted)" }}>
            {new Date(msg.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function WelcomeScreen({ onSend, loading }: { onSend: (t: string) => void; loading: boolean }) {
  const { lang } = useLangStore();
  const SUGG = lang === "ta" ? SUGGESTIONS_TA : SUGGESTIONS;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center h-full pb-6"
    >
      {/* Glowing icon */}
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-3xl blur-2xl opacity-40"
          style={{ background: "var(--primary)", transform: "scale(1.5)" }} />
        <motion.div
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="relative w-20 h-20 rounded-3xl flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg,#14532d,#22c55e)",
            boxShadow: "0 8px 32px rgba(34,197,94,0.45)",
          }}>
          <Sparkles className="w-9 h-9 text-white" />
        </motion.div>
      </div>

      <h2 className="text-2xl font-bold mb-1" style={{ color: "var(--text)" }}>
        Farmora AI
      </h2>
      <p className="text-sm mb-8 text-center max-w-xs" style={{ color: "var(--muted)" }}>
        Your personal farming expert. Ask anything about crops, soil, weather, or markets.
      </p>

      {/* Suggestion grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl">
        {SUGG.map((s, i) => (
          <motion.button key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.07, duration: 0.35 }}
            whileHover={{ scale: 1.02, y: -2, boxShadow: "0 6px 20px rgba(0,0,0,0.08)" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSend(s.text)}
            disabled={loading}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm text-left transition-all"
            style={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${s.color}18` }}>
              <s.icon className="w-4 h-4" style={{ color: s.color }} />
            </div>
            <span className="line-clamp-2 leading-snug" style={{ color: "var(--text-2)" }}>
              {s.text}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const { messages, addMessage, clearChat, updateLast } = useChatStore();
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const { lang, toggleLang } = useLangStore();
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);
  const fileRef  = useRef<HTMLInputElement>(null);
  const endRef   = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async (text: string, imageUrl?: string) => {
    if ((!text.trim() && !imageUrl) || loading) return;
    setLoading(true);

    const userMsg: ChatMessage = {
      id: Date.now().toString(), role: "user",
      content: text.trim(), imageUrl,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMsg);
    setInput("");

    addMessage({
      id: (Date.now() + 1).toString(), role: "assistant",
      content: "", timestamp: new Date().toISOString(), thinking: true,
    });

    try {
      const history = [...messages, userMsg].map(m => ({
        role: m.role, content: m.content || "(image attached)",
      }));
      const res  = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, system: SYSTEM_PROMPT + LANG_RULE[lang], image: imageUrl, lang }),
      });
      const data = await res.json();
      const answer = data.content || "Sorry, I couldn't process that.";
      updateLast(answer);
      if (autoSpeak) speak(answer, lang);
    } catch {
      updateLast("⚠️ Unable to connect. Please check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }, [loading, messages, addMessage, updateLast, lang, autoSpeak]);

  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return; }
    stopSpeaking();
    setListening(true);
    recRef.current = listen(lang, {
      onInterim: (t) => setInput(t),
      onText: (t) => { setInput(""); send(t); },
      onEnd: () => setListening(false),
      onError: (m) => { setListening(false); alert(lang === "ta" ? "மைக் வேலை செய்யவில்லை: " + m : "Mic error: " + m); },
    });
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => send(input || (lang === "ta" ? "இந்த பயிர் படத்தை ஆய்வு செய்யுங்கள்." : "Please analyse this crop image."), e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <AppShell>
      <div className="flex flex-col" style={{ height: "calc(100vh - var(--header-h) - 48px)" }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg,#0c2340,#1e3a5f)",
                boxShadow: "0 4px 14px rgba(15,42,74,0.35)",
              }}>
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-sm">Farmora AI</h2>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--muted)" }}>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"
                  style={{ animation: "pulse 2s infinite" }} />
                Online · Gemini · {lang === "ta" ? "தமிழ்" : "English"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
          <button onClick={() => { stopSpeaking(); setAutoSpeak(a => !a); }} className="btn btn-ghost btn-sm"
            title="Auto read answers">
            {autoSpeak ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button onClick={toggleLang} className="btn btn-secondary btn-sm">
            <Languages className="w-4 h-4" /> {lang === "ta" ? "English" : "தமிழ்"}
          </button>
          <AnimatePresence>
            {messages.length > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => { clearChat(); setLoading(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium"
                style={{
                  background: "var(--bg)", border: "1px solid var(--border)", color: "var(--muted)",
                }}>
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </motion.button>
            )}
          </AnimatePresence>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              <WelcomeScreen key="welcome" onSend={send} loading={loading} />
            ) : (
              <motion.div key="msgs" className="space-y-5 pb-4 px-1"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
                <div ref={endRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input */}
        <motion.div className="flex-shrink-0 mt-4"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}>
          <div className="rounded-2xl overflow-hidden transition-all"
            style={{
              background: "var(--card)",
              border: "1.5px solid var(--border)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
            }}>
            <textarea ref={inputRef} value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
              placeholder={listening ? (lang === "ta" ? "கேட்கிறேன்… பேசுங்கள்" : "Listening… speak now") : (lang === "ta" ? "பயிர், நோய், மண், விலை பற்றி கேளுங்கள்… அல்லது 🎤 அழுத்தி பேசுங்கள்" : "Ask about crops, diseases, soil, prices… or tap 🎤 and speak")}
              rows={2} maxLength={500}
              className="w-full px-4 pt-4 pb-2 text-sm resize-none outline-none bg-transparent"
              style={{ color: "var(--text)" }}
            />
            <div className="flex items-center justify-between px-3 pb-3">
              <div className="flex items-center gap-2">
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => fileRef.current?.click()} disabled={loading}
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                  <ImagePlus className="w-4 h-4" />
                </motion.button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                  onClick={toggleMic} disabled={loading}
                  className="h-10 px-4 rounded-xl flex items-center gap-2 text-sm font-semibold text-white"
                  style={{ background: listening ? "#dc2626" : "linear-gradient(135deg,var(--primary),#16a34a)",
                           boxShadow: listening ? "0 0 0 6px rgba(220,38,38,0.2)" : "0 4px 14px rgba(34,197,94,0.35)" }}>
                  {listening ? <><MicOff className="w-4 h-4" /> {lang === "ta" ? "நிறுத்து" : "Stop"}</>
                             : <><Mic className="w-4 h-4" /> {lang === "ta" ? "பேசு" : "Speak"}</>}
                </motion.button>
                {input.length > 200 && (
                  <span className="text-xs" style={{ color: "var(--muted)" }}>{input.length}/500</span>
                )}
              </div>

              <motion.button
                whileHover={!loading && input.trim() ? { scale: 1.05 } : {}}
                whileTap={!loading && input.trim() ? { scale: 0.95 } : {}}
                onClick={() => send(input)}
                disabled={loading || !input.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: loading || !input.trim()
                    ? "var(--border)"
                    : "linear-gradient(135deg,var(--primary),#16a34a)",
                  boxShadow: loading || !input.trim() ? "none" : "0 4px 14px rgba(34,197,94,0.35)",
                  color: loading || !input.trim() ? "var(--muted)" : "#fff",
                  cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                }}>
                {loading ? (
                  <>
                    <motion.div animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white" />
                    Thinking…
                  </>
                ) : (
                  <><Send className="w-4 h-4" /> Send</>
                )}
              </motion.button>
            </div>
          </div>

          <p className="text-center text-xs mt-2" style={{ color: "var(--muted)" }}>
            <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px]"
              style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>Enter</kbd>
            {" "}to send ·{" "}
            <kbd className="px-1.5 py-0.5 rounded font-mono text-[10px]"
              style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>Shift+Enter</kbd>
            {" "}for new line
          </p>
        </motion.div>

      </div>
    </AppShell>
  );
}
