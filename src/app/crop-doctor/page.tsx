"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Upload, RefreshCw, AlertTriangle, CheckCircle2, Volume2, Square,
  Sprout, Stethoscope, Leaf, FlaskConical, ShieldCheck, CalendarClock,
  Wheat, Phone, ClipboardList, Loader2, Languages, CalendarPlus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Reveal, HealthRing, ProgressBar } from "@/components/ui";
import { useLangStore, useTaskStore, type Lang } from "@/store";
import { speak, stopSpeaking } from "@/lib/voice";

type ScanState = "idle" | "scanning" | "result" | "error";

interface ScanResult {
  is_plant: boolean;
  plant_name: string;
  plant_name_en: string;
  scientific_name?: string;
  growth_stage: string;
  health_status: string;
  problem: string;
  problem_scientific?: string;
  confidence: number;
  severity: "low" | "medium" | "high" | "critical";
  health_score: number;
  symptoms: string[];
  cause: string;
  immediate_actions: string[];
  organic: string[];
  chemical: string[];
  prevention: string[];
  harvest: { ready_now: boolean; estimated_time: string; signs_of_readiness: string[]; tip: string };
  monitoring: { when: string; what: string }[];
  care_plan: { title: string; detail: string }[];
  see_expert: boolean;
  voice_summary: string;
  lang: Lang;
  scanned_at: string;
}

interface HistoryItem { date: string; plant: string; problem: string; score: number; sev: ScanResult["severity"]; thumb: string }

const T = {
  en: {
    tag: "AI Plant Doctor", title: "Crop Doctor",
    sub: "Upload or take a photo. Farmora identifies the plant, finds the problem, tells you when to harvest and what to do.",
    crop: "WHICH CROP? (optional)", auto: "Auto detect",
    drop: "Drop a crop photo here", hint: "Leaf, stem, fruit or the whole plant — clear daylight photo works best",
    take: "Take Photo", upload: "Upload Image",
    steps: ["Identifying the plant…", "Checking leaves for disease and pests…", "Estimating growth stage and harvest time…", "Preparing your action plan…"],
    analysing: "Analysing your crop",
    plant: "Plant identified", stage: "Growth stage", problem: "Diagnosis", confidence: "AI confidence", health: "Health",
    listen: "Listen", stop: "Stop",
    symptoms: "What we see", cause: "Why it happens", now: "Do this now (24–48 hrs)", organic: "Organic remedies",
    chemical: "Chemical options", chemNote: "Use only as per the product label. Ask your local agriculture officer before spraying.",
    prevention: "Prevention", harvest: "Harvest", readyNow: "Ready to harvest now", notReady: "Not ready yet",
    expected: "Expected in", signs: "Signs it is ready", monitor: "When to check", care: "Care plan",
    addPlan: "Add check-ups to Farm Planner", added: "Added to planner ✓",
    expert: "Not fully sure — talk to an expert", kcc: "Kisan Call Centre 1800-180-1551 (free)",
    scanAgain: "Scan another", notPlant: "This does not look like a plant photo",
    error: "Could not analyse the photo", retry: "Try again", history: "Recent scans",
    reanalyse: "Show in தமிழ்",
    sev: { low: "Low", medium: "Medium", high: "High", critical: "Critical" },
  },
  ta: {
    tag: "AI பயிர் மருத்துவர்", title: "பயிர் மருத்துவர்",
    sub: "பயிரின் படத்தை எடுங்கள். Farmora செடியை கண்டறிந்து, நோயை சொல்லி, எப்போது அறுவடை செய்யலாம், என்ன செய்ய வேண்டும் என்று சொல்லும்.",
    crop: "எந்த பயிர்? (விருப்பம்)", auto: "தானாக கண்டறி",
    drop: "பயிர் படத்தை இங்கே போடுங்கள்", hint: "இலை, தண்டு, காய் அல்லது முழு செடி — பகல் வெளிச்சத்தில் தெளிவான படம்",
    take: "படம் எடு", upload: "படம் பதிவேற்று",
    steps: ["செடியை கண்டறிகிறது…", "இலையில் நோய், பூச்சி தேடுகிறது…", "வளர்ச்சி நிலை, அறுவடை நேரம் கணிக்கிறது…", "உங்கள் செயல் திட்டம் தயாராகிறது…"],
    analysing: "உங்கள் பயிரை ஆய்வு செய்கிறது",
    plant: "கண்டறிந்த செடி", stage: "வளர்ச்சி நிலை", problem: "நோய் கண்டறிதல்", confidence: "AI நம்பிக்கை", health: "ஆரோக்கியம்",
    listen: "கேளுங்கள்", stop: "நிறுத்து",
    symptoms: "படத்தில் தெரிவது", cause: "ஏன் வருகிறது", now: "இப்போதே செய்யுங்கள் (24–48 மணி)", organic: "இயற்கை மருந்து",
    chemical: "இரசாயன வழிகள்", chemNote: "லேபிளில் உள்ள அளவை மட்டும் பயன்படுத்துங்கள். தெளிக்கும் முன் வேளாண் அலுவலரை அணுகுங்கள்.",
    prevention: "தடுப்பு முறைகள்", harvest: "அறுவடை", readyNow: "இப்போதே அறுவடை செய்யலாம்", notReady: "இன்னும் தயாராகவில்லை",
    expected: "எதிர்பார்ப்பு", signs: "தயாரானதை அறியும் அடையாளங்கள்", monitor: "எப்போது பார்க்க வேண்டும்", care: "பராமரிப்பு திட்டம்",
    addPlan: "பண்ணை திட்டத்தில் சேர்", added: "திட்டத்தில் சேர்க்கப்பட்டது ✓",
    expert: "முழு உறுதி இல்லை — நிபுணரிடம் பேசுங்கள்", kcc: "கிசான் அழைப்பு மையம் 1800-180-1551 (இலவசம்)",
    scanAgain: "வேறு படம்", notPlant: "இது செடியின் படம் போல் தெரியவில்லை",
    error: "படத்தை ஆய்வு செய்ய முடியவில்லை", retry: "மீண்டும் முயற்சி", history: "சமீபத்திய ஸ்கேன்கள்",
    reanalyse: "Show in English",
    sev: { low: "குறைவு", medium: "நடுத்தரம்", high: "அதிகம்", critical: "மிக அதிகம்" },
  },
};

const SEV = {
  low:      { badge: "badge-green", ring: "border-green-300 dark:border-green-800",  bg: "bg-green-50 dark:bg-green-900/20" },
  medium:   { badge: "badge-amber", ring: "border-amber-300 dark:border-amber-800",  bg: "bg-amber-50 dark:bg-amber-900/20" },
  high:     { badge: "badge-red",   ring: "border-red-300 dark:border-red-800",      bg: "bg-red-50 dark:bg-red-900/20" },
  critical: { badge: "badge-red",   ring: "border-red-400 dark:border-red-700",      bg: "bg-red-100 dark:bg-red-950/40" },
};

const CROPS = [
  { id: "auto", e: "✨" }, { id: "paddy", e: "🌾" }, { id: "banana", e: "🍌" }, { id: "tomato", e: "🍅" },
  { id: "coconut", e: "🥥" }, { id: "sugarcane", e: "🎋" }, { id: "groundnut", e: "🥜" },
  { id: "chilli", e: "🌶️" }, { id: "brinjal", e: "🍆" }, { id: "cotton", e: "☁️" }, { id: "maize", e: "🌽" },
];

const HISTORY_KEY = "farmora-scans";

// Downscale large photos so upload + AI is fast.
function compress(file: File, max = 1280): Promise<{ full: string; thumb: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const draw = (size: number, q: number) => {
        const s = Math.min(1, size / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL("image/jpeg", q);
      };
      resolve({ full: draw(max, 0.85), thumb: draw(120, 0.6) });
      URL.revokeObjectURL(url);
    };
    img.onerror = reject;
    img.src = url;
  });
}

function List({ items, icon }: { items: string[]; icon?: string }) {
  if (!items?.length) return null;
  return (
    <ul className="space-y-2">
      {items.map((s, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed">
          <span className="mt-0.5 flex-shrink-0">{icon ?? "•"}</span><span>{s}</span>
        </li>
      ))}
    </ul>
  );
}

function Section({ icon: Icon, title, children, tone = "var(--primary)", delay = 0 }:
  { icon: any; title: string; children: React.ReactNode; tone?: string; delay?: number }) {
  return (
    <motion.div className="card p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${tone}1a`, color: tone }}>
          <Icon className="w-4 h-4" />
        </div>
        <h3 className="font-bold text-sm">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}

export default function CropDoctorPage() {
  const { lang, toggleLang } = useLangStore();
  const t = T[lang];
  const { addTask } = useTaskStore();

  const [state, setState] = useState<ScanState>("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [crop, setCrop] = useState("auto");
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [planned, setPlanned] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const lastImage = useRef<{ full: string; thumb: string } | null>(null);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]")); } catch {}
    return () => stopSpeaking();
  }, []);

  const analyse = useCallback(async (img: { full: string; thumb: string }, useLang: Lang) => {
    setState("scanning"); setError(""); setStep(0); setProgress(4); setPlanned(false);
    stopSpeaking(); setSpeaking(false);
    let p = 4;
    const iv = setInterval(() => {
      p = Math.min(p + Math.random() * 9, 92);
      setProgress(p); setStep(Math.min(3, Math.floor(p / 24)));
    }, 400);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: img.full, crop_hint: crop, lang: useLang }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`);
      clearInterval(iv); setProgress(100);
      const r = data as ScanResult;
      setResult(r); setState("result");
      if (r.is_plant) {
        const item: HistoryItem = {
          date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          plant: r.plant_name, problem: r.problem, score: r.health_score, sev: r.severity, thumb: img.thumb,
        };
        setHistory((h) => {
          const next = [item, ...h].slice(0, 6);
          try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch {}
          return next;
        });
      }
      // Auto-read the summary aloud.
      setSpeaking(true);
      speak(r.voice_summary, useLang, () => setSpeaking(false));
    } catch (e: any) {
      clearInterval(iv);
      setError(e?.message ?? "Unknown error");
      setState("error");
    }
  }, [crop]);

  const handleFile = useCallback(async (file: File) => {
    const img = await compress(file);
    lastImage.current = img;
    setPreview(img.full);
    analyse(img, lang);
  }, [analyse, lang]);

  const switchLanguage = () => {
    const next: Lang = lang === "ta" ? "en" : "ta";
    toggleLang();
    if (lastImage.current && state === "result") analyse(lastImage.current, next);
  };

  const toggleSpeak = () => {
    if (!result) return;
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    setSpeaking(true);
    speak(result.voice_summary, result.lang, () => setSpeaking(false));
  };

  const addToPlanner = () => {
    if (!result) return;
    const base = new Date();
    result.monitoring.forEach((m, i) => {
      const n = parseInt(m.when.match(/\d+/)?.[0] ?? `${(i + 1) * 3}`, 10);
      const d = new Date(base); d.setDate(d.getDate() + (isNaN(n) ? 7 : Math.min(n, 60)));
      addTask({
        id: `${Date.now()}-${i}`, completed: false, title: `${result.plant_name}: ${m.what}`.slice(0, 120),
        category: "pest-control", priority: result.severity === "low" ? "low" : result.severity === "medium" ? "medium" : "high",
        date: d.toISOString().slice(0, 10), cropName: result.plant_name, reminder: true,
      } as any);
    });
    setPlanned(true);
  };

  const reset = () => { stopSpeaking(); setSpeaking(false); setState("idle"); setPreview(null); setResult(null); setProgress(0); };
  const sev = result ? SEV[result.severity] ?? SEV.medium : null;

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <Reveal className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="section-tag mb-1">{t.tag}</p>
            <h1 className="text-2xl font-bold mb-1">{t.title}</h1>
            <p className="text-sm max-w-xl" style={{ color: "var(--muted)" }}>{t.sub}</p>
          </div>
          <button onClick={switchLanguage} className="btn btn-secondary btn-sm flex-shrink-0">
            <Languages className="w-4 h-4" /> {lang === "ta" ? "English" : "தமிழ்"}
          </button>
        </Reveal>

        <AnimatePresence mode="wait">
          {state === "idle" && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="card mb-5 p-0 overflow-hidden">
                <div className="px-5 pt-4 pb-3 border-b border-theme">
                  <p className="text-xs font-bold mb-2" style={{ color: "var(--muted)" }}>{t.crop}</p>
                  <div className="flex flex-wrap gap-2">
                    {CROPS.map((c) => (
                      <button key={c.id} onClick={() => setCrop(c.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                          crop === c.id ? "border-primary bg-[var(--primary-bg)] text-primary" : "border-theme hover:border-primary/40"}`}>
                        {c.e} {c.id === "auto" ? t.auto : c.id.charAt(0).toUpperCase() + c.id.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-5">
                  <div className="upload-zone" onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}>
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                      <div className="text-5xl mb-3">🌿</div>
                    </motion.div>
                    <h3 className="font-bold text-lg mb-1">{t.drop}</h3>
                    <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>{t.hint}</p>
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                      <button className="btn btn-primary" onClick={(e) => { e.stopPropagation(); camRef.current?.click(); }}>
                        <Camera className="w-4 h-4" /> {t.take}
                      </button>
                      <button className="btn btn-secondary" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}>
                        <Upload className="w-4 h-4" /> {t.upload}
                      </button>
                    </div>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) handleFile(f); }} />
                  <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) handleFile(f); }} />
                </div>
              </div>

              {history.length > 0 && (
                <div className="card p-5">
                  <h3 className="font-bold text-sm mb-3">{t.history}</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {history.map((h, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-xl border border-theme">
                        <img src={h.thumb} alt="" className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{h.plant}</p>
                          <p className="text-xs truncate" style={{ color: "var(--muted)" }}>{h.problem}</p>
                        </div>
                        <div className="text-right">
                          <span className={`badge ${SEV[h.sev]?.badge ?? "badge-gray"}`}>{h.score}%</span>
                          <p className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>{h.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {state === "scanning" && (
            <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="card p-6 grid md:grid-cols-2 gap-6 items-center">
              <div className="relative rounded-2xl overflow-hidden aspect-square bg-black/5">
                {preview && <img src={preview} alt="crop" className="w-full h-full object-cover" />}
                <div className="absolute inset-x-0 h-1 bg-green-400 shadow-[0_0_20px_#22c55e] animate-scan" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" /> {t.analysing}
                </h3>
                <ul className="space-y-3 mb-5">
                  {t.steps.map((s, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm" style={{ opacity: i <= step ? 1 : 0.4 }}>
                      {i < step ? <CheckCircle2 className="w-4 h-4 text-primary" />
                        : i === step ? <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        : <span className="w-4 h-4 rounded-full border border-theme inline-block" />}
                      {s}
                    </li>
                  ))}
                </ul>
                <ProgressBar value={Math.round(progress)} />
              </div>
            </motion.div>
          )}

          {state === "error" && (
            <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-8 text-center">
              <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
              <h3 className="font-bold mb-1">{t.error}</h3>
              <p className="text-xs mb-5 break-words" style={{ color: "var(--muted)" }}>{error}</p>
              <div className="flex gap-3 justify-center">
                {lastImage.current && (
                  <button className="btn btn-primary" onClick={() => analyse(lastImage.current!, lang)}>
                    <RefreshCw className="w-4 h-4" /> {t.retry}
                  </button>
                )}
                <button className="btn btn-ghost" onClick={reset}>{t.scanAgain}</button>
              </div>
            </motion.div>
          )}

          {state === "result" && result && sev && (
            <motion.div key="res" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              {!result.is_plant ? (
                <div className="card p-8 text-center">
                  <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
                  <h3 className="font-bold mb-2">{t.notPlant}</h3>
                  <p className="text-sm mb-5" style={{ color: "var(--muted)" }}>{result.voice_summary}</p>
                  <button className="btn btn-primary" onClick={reset}><RefreshCw className="w-4 h-4" /> {t.scanAgain}</button>
                </div>
              ) : (
                <>
                  {/* Summary */}
                  <div className={`card p-5 border-2 ${sev.ring}`}>
                    <div className="grid md:grid-cols-[200px_1fr_auto] gap-5 items-center">
                      {preview && <img src={preview} alt="crop" className="w-full md:w-[200px] aspect-square object-cover rounded-2xl" />}
                      <div className="min-w-0">
                        <p className="text-xs font-bold mb-1" style={{ color: "var(--muted)" }}>{t.plant}</p>
                        <h2 className="text-2xl font-extrabold leading-tight">{result.plant_name}</h2>
                        <p className="text-xs italic mb-3" style={{ color: "var(--muted)" }}>
                          {result.plant_name_en}{result.scientific_name ? ` · ${result.scientific_name}` : ""}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className="badge badge-sky"><Sprout className="w-3 h-3" /> {t.stage}: {result.growth_stage}</span>
                          <span className={`badge ${sev.badge}`}>{t.sev[result.severity] ?? result.severity}</span>
                        </div>
                        <div className={`rounded-xl p-3 ${sev.bg}`}>
                          <p className="text-xs font-bold" style={{ color: "var(--muted)" }}>{t.problem}</p>
                          <p className="font-bold">{result.problem}</p>
                          {result.problem_scientific && <p className="text-xs italic" style={{ color: "var(--muted)" }}>{result.problem_scientific}</p>}
                        </div>
                        <div className="mt-3">
                          <ProgressBar value={result.confidence} label={`${t.confidence}: ${result.confidence}%`}
                            color={result.confidence >= 75 ? "#22c55e" : "#f59e0b"} />
                        </div>
                      </div>
                      <div className="flex md:flex-col items-center gap-3">
                        <HealthRing value={result.health_score} size={96} label={t.health} />
                        <button onClick={toggleSpeak} className="btn btn-primary btn-sm">
                          {speaking ? <><Square className="w-4 h-4" /> {t.stop}</> : <><Volume2 className="w-4 h-4" /> {t.listen}</>}
                        </button>
                      </div>
                    </div>
                    <p className="text-sm mt-4 p-3 rounded-xl" style={{ background: "var(--primary-bg)" }}>🗣️ {result.voice_summary}</p>
                  </div>

                  {result.see_expert && (
                    <a href="tel:18001801551" className="card p-4 flex items-center gap-3 border-2 border-amber-300 dark:border-amber-700">
                      <Phone className="w-5 h-5 text-amber-600" />
                      <div><p className="font-bold text-sm">{t.expert}</p><p className="text-xs" style={{ color: "var(--muted)" }}>{t.kcc}</p></div>
                    </a>
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    <Section icon={ClipboardList} title={t.now} tone="#dc2626" delay={0.05}>
                      <List items={result.immediate_actions} icon="✅" />
                    </Section>
                    <Section icon={Stethoscope} title={t.symptoms} tone="#f59e0b" delay={0.1}>
                      <List items={result.symptoms} icon="🔍" />
                      {result.cause && <p className="text-sm mt-3 pt-3 border-t border-theme"><b>{t.cause}:</b> {result.cause}</p>}
                    </Section>

                    <Section icon={Wheat} title={t.harvest} tone="#b45309" delay={0.15}>
                      <div className={`rounded-xl p-3 mb-3 ${result.harvest.ready_now ? "bg-green-50 dark:bg-green-900/20" : "bg-amber-50 dark:bg-amber-900/20"}`}>
                        <p className="font-bold text-sm">{result.harvest.ready_now ? `🌾 ${t.readyNow}` : `⏳ ${t.notReady}`}</p>
                        <p className="text-sm">{t.expected}: <b>{result.harvest.estimated_time}</b></p>
                      </div>
                      <p className="text-xs font-bold mb-2" style={{ color: "var(--muted)" }}>{t.signs}</p>
                      <List items={result.harvest.signs_of_readiness} icon="🌾" />
                      {result.harvest.tip && <p className="text-sm mt-3 pt-3 border-t border-theme">💡 {result.harvest.tip}</p>}
                    </Section>

                    <Section icon={CalendarClock} title={t.monitor} tone="#0ea5e9" delay={0.2}>
                      <ol className="relative border-l-2 border-theme ml-2 space-y-3">
                        {result.monitoring.map((m, i) => (
                          <li key={i} className="pl-4 relative">
                            <span className="absolute -left-[7px] top-1 w-3 h-3 rounded-full" style={{ background: "var(--primary)" }} />
                            <p className="text-xs font-bold text-primary">{m.when}</p>
                            <p className="text-sm">{m.what}</p>
                          </li>
                        ))}
                      </ol>
                      <button onClick={addToPlanner} disabled={planned} className="btn btn-secondary btn-sm mt-4 w-full">
                        <CalendarPlus className="w-4 h-4" /> {planned ? t.added : t.addPlan}
                      </button>
                    </Section>

                    <Section icon={Leaf} title={t.organic} tone="#16a34a" delay={0.25}>
                      <List items={result.organic} icon="🌿" />
                    </Section>
                    <Section icon={FlaskConical} title={t.chemical} tone="#7c3aed" delay={0.3}>
                      <List items={result.chemical} icon="🧪" />
                      <p className="text-xs mt-3 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20">⚠️ {t.chemNote}</p>
                    </Section>

                    <Section icon={Sprout} title={t.care} tone="#16a34a" delay={0.35}>
                      <div className="space-y-2">
                        {result.care_plan.map((c, i) => (
                          <div key={i} className="text-sm"><b>{c.title}:</b> {c.detail}</div>
                        ))}
                      </div>
                    </Section>
                    <Section icon={ShieldCheck} title={t.prevention} tone="#0ea5e9" delay={0.4}>
                      <List items={result.prevention} icon="🛡️" />
                    </Section>
                  </div>

                  <div className="flex gap-3 justify-center pt-2">
                    <button className="btn btn-primary" onClick={reset}><Camera className="w-4 h-4" /> {t.scanAgain}</button>
                    <button className="btn btn-ghost" onClick={switchLanguage}><Languages className="w-4 h-4" /> {t.reanalyse}</button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
