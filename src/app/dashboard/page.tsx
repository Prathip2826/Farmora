"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Leaf,
  TrendingUp,
  CheckCircle2, AlertTriangle, Droplets, Wind, Thermometer,
  Scan, MessageSquare, Sprout, Stethoscope,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Reveal, StatCard, HealthRing, ProgressBar } from "@/components/ui";
import { useWeather } from "@/hooks/useWeather";
import { useTaskStore, useNotifStore } from "@/store";
import { getGreeting, getTodayString } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis,
  Tooltip, CartesianGrid,
} from "recharts";

const QUICK = [
  { href:"/crop-doctor",         icon:Stethoscope,  label:"Crop Doctor",  sub:"AI diagnosis", color:"#22c55e", bg:"rgba(34,197,94,0.1)"  },
  { href:"/chat",                icon:MessageSquare,label:"AI Chat",      sub:"Ask anything", color:"#8b5cf6", bg:"rgba(139,92,246,0.1)" },
  { href:"/crop-recommendation", icon:Sprout,       label:"Crop Advisor", sub:"Best crops",   color:"#f59e0b", bg:"rgba(245,158,11,0.1)" },
  { href:"/market",              icon:TrendingUp,   label:"Mandi Prices", sub:"Live rates",   color:"#0ea5e9", bg:"rgba(14,165,233,0.1)"  },
];

const NOTIF_ICON: Record<string,string> = {
  alert:"⚠️", weather:"🌧️", price:"📈", tip:"💡", task:"📋",
};

interface MarketSnap {
  crop: string;
  p: number;
  t: number;
  e: string;
  up: boolean;
}

const CROP_EMOJI: Record<string, string> = {
  "Rice":"🍚","Wheat":"🌾","Cotton":"☁️","Mustard":"🌼","Onion":"🧅",
  "Tomato":"🍅","Maize":"🌽","Soybean":"🫘","Groundnut":"🥜","Potato":"🥔",
};

export default function DashboardPage() {
  const { data: w, loading: wLoading } = useWeather();
  const tasks  = useTaskStore(s => s.tasks);
  const notifs = useNotifStore(s => s.notifs);
  const [now, setNow] = useState("");
  const { user } = useAuth();
  const firstName = user?.displayName?.split(" ")[0] || "Farmer";

  const [marketSnap,    setMarketSnap]    = useState<MarketSnap[]>([]);
  const [marketLoading, setMarketLoading] = useState(true);
  const [rainData,      setRainData]      = useState<{ m: string; mm: number }[]>([]);

  useEffect(() => { setNow(getTodayString()); }, []);

  // Fetch live market prices from data.gov.in
  useEffect(() => {
    async function fetchMarket() {
      setMarketLoading(true);
      try {
        const apiKey = process.env.NEXT_PUBLIC_DATA_GOV_API_KEY;
        if (!apiKey) throw new Error("No API key");
        const res  = await fetch(
          `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=50`,
        );
        const json = await res.json();
        const records: Record<string, string>[] = json.records ?? [];
        const seen  = new Set<string>();
        const snap: MarketSnap[] = [];
        for (const r of records) {
          const name = r.commodity?.trim();
          if (!name || seen.has(name)) continue;
          seen.add(name);
          const price = parseFloat(r.modal_price) || 0;
          const min   = parseFloat(r.min_price)   || price;
          const trend = price > 0 ? parseFloat(((price - min) / Math.max(min, 1) * 100).toFixed(1)) : 0;
          snap.push({ crop: name, p: price, t: trend, e: CROP_EMOJI[name] ?? "🌾", up: trend >= 0 });
          if (snap.length >= 5) break;
        }
        setMarketSnap(snap);
      } catch {
        setMarketSnap([]);
      } finally {
        setMarketLoading(false);
      }
    }
    fetchMarket();
  }, []);

  // Build rainfall trend from live weather forecast
  useEffect(() => {
    if (!w) return;
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const seen   = new Set<string>();
    const data   = w.forecast.slice(0, 7)
      .map((d, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return { m: months[date.getMonth()], mm: Math.round((d.rainProb / 100) * 15) };
      })
      .filter(d => { if (seen.has(d.m)) return false; seen.add(d.m); return true; });
    setRainData(data);
  }, [w]);

  const todayStr   = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter(t => t.date === todayStr);
  const donePct    = todayTasks.length
    ? Math.round((todayTasks.filter(t => t.completed).length / todayTasks.length) * 100)
    : 0;
  const unread = notifs.filter(n => !n.read).length;

  // Dynamic stats from real user data
  const totalScans     = tasks.filter(t => t.category === "spraying" || t.title.toLowerCase().includes("scan")).length;
  const issuesResolved = tasks.filter(t => t.completed).length;
  const yieldIncrease  = tasks.length > 0
    ? Math.min(Math.round((issuesResolved / Math.max(tasks.length, 1)) * 30), 99)
    : 0;

  // Farm health derived from task completion + alerts
  const completedRatio = tasks.length > 0 ? issuesResolved / tasks.length : 0;
  const alertPenalty   = Math.min(unread * 5, 20);
  const farmHealth = {
    overall:  Math.max(Math.round(50 + completedRatio * 40 - alertPenalty), 0),
    soil:     Math.max(Math.round(60 + completedRatio * 30 - alertPenalty / 2), 0),
    vitality: Math.max(Math.round(65 + completedRatio * 25), 0),
    pest:     Math.max(Math.round(70 + completedRatio * 20 - alertPenalty), 0),
  };

  return (
    <AppShell>

      {/* ── Greeting ── */}
      <Reveal className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">
              {getGreeting()}, <span style={{ color:"var(--primary)" }}>{firstName} 🌾</span>
            </h2>
            <p className="text-sm mt-0.5" style={{ color:"var(--muted)" }}>{now}</p>
          </div>
          <Link href="/crop-doctor">
            <motion.button whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }} className="btn btn-primary">
              <Scan className="w-4 h-4" /> Scan Crop Now
            </motion.button>
          </Link>
        </div>
      </Reveal>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Leaf className="w-5 h-5"/>}         label="Total Scans"     value={totalScans}     color="#22c55e" delay={0}    />
        <StatCard icon={<CheckCircle2 className="w-5 h-5"/>} label="Issues Resolved" value={issuesResolved} color="#16a34a" delay={0.06} trend={issuesResolved > 0 ? +8 : undefined} />
        <StatCard icon={<AlertTriangle className="w-5 h-5"/>}label="Active Alerts"   value={unread}         color="#ef4444" delay={0.12} />
        <StatCard icon={<TrendingUp className="w-5 h-5"/>}   label="Yield Increase"  value={yieldIncrease}  color="#0ea5e9" delay={0.18} suffix="%" trend={yieldIncrease > 0 ? yieldIncrease : undefined} />
      </div>

      {/* ── Row 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">

        {/* Weather */}
        <Reveal className="lg:col-span-5" delay={0.05}>
          <div className="h-full rounded-[var(--radius)] overflow-hidden"
            style={{ background:"linear-gradient(135deg,#0c2340 0%,#0f2a4a 50%,#0b1f38 100%)", border:"none" }}>
            <div className="p-5 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-white/60">Live Weather</span>
                <Link href="/weather" className="text-xs text-white/50 hover:text-white/90 flex items-center gap-1 transition-colors">
                  Details <ArrowRight className="w-3 h-3"/>
                </Link>
              </div>

              {wLoading ? (
                <div className="flex-1 flex flex-col gap-3 justify-center">
                  {[80, 56, 40].map((w, i) => (
                    <div key={i} className="h-4 rounded-lg animate-pulse"
                      style={{ width:`${w}%`, background:"rgba(255,255,255,0.1)" }} />
                  ))}
                </div>
              ) : w ? (
                <>
                  <div className="flex items-center gap-4 mb-5">
                    <div className="text-6xl">{w.current.emoji}</div>
                    <div>
                      <div className="text-4xl font-bold text-white">{w.current.temp}°C</div>
                      <div className="text-sm text-white/70">{w.current.condition}</div>
                      <div className="text-xs text-white/40 mt-0.5">{w.location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      { icon:<Droplets className="w-3.5 h-3.5"/>,    v:`${w.current.humidity}%`,      l:"Humidity", c:"#60a5fa" },
                      { icon:<Wind className="w-3.5 h-3.5"/>,         v:`${w.current.windSpeed} km/h`, l:"Wind",     c:"#a78bfa" },
                      { icon:<Thermometer className="w-3.5 h-3.5"/>,  v:`${w.current.feelsLike}°C`,    l:"Feels",    c:"#f9a8d4" },
                    ].map((s, i) => (
                      <div key={i} className="text-center p-2 rounded-xl"
                        style={{ background:"rgba(255,255,255,0.07)" }}>
                        <div className="flex justify-center mb-1" style={{ color:s.c }}>{s.icon}</div>
                        <div className="text-sm font-bold text-white">{s.v}</div>
                        <div className="text-xs text-white/40">{s.l}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {w.forecast.slice(0, 5).map((d, i) => (
                      <div key={i} className="flex-shrink-0 flex flex-col items-center gap-1 px-2.5 py-2 rounded-xl min-w-[56px]"
                        style={{ background: i === 0 ? "rgba(34,197,94,0.22)" : "rgba(255,255,255,0.06)" }}>
                        <span className="text-xs text-white/50 font-medium">{d.date}</span>
                        <span className="text-lg">{d.emoji}</span>
                        <span className="text-sm font-bold text-white">{d.maxTemp}°</span>
                        {d.rainProb > 15 && <span className="text-xs text-blue-300">{d.rainProb}%</span>}
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 p-3 rounded-xl text-xs font-medium text-white"
                    style={{ background:"rgba(34,197,94,0.18)" }}>
                    🌾 {w.forecast[0]?.rainProb > 60
                      ? "Heavy rain ahead — delay pesticide spraying."
                      : w.current.temp > 38
                      ? "High heat — irrigate fields in the evening."
                      : "Good conditions for field operations today."}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-white/40 text-sm">
                  Unable to load weather
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* Farm Health */}
        <Reveal className="lg:col-span-3" delay={0.1}>
          <div className="card p-5 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Farm Health</h3>
              <Link href="/crop-doctor" className="text-xs text-primary hover:underline">Scan →</Link>
            </div>
            <div className="flex justify-center mb-5">
              <HealthRing value={farmHealth.overall} size={120} label="Overall Score" />
            </div>
            <div className="space-y-3">
              {[
                { l:"Soil Quality",    v:farmHealth.soil,     c:"#f59e0b" },
                { l:"Crop Vitality",   v:farmHealth.vitality, c:"#22c55e" },
                { l:"Pest Resistance", v:farmHealth.pest,     c:"#0ea5e9" },
              ].map(s => (
                <ProgressBar key={s.l} value={s.v} label={s.l} color={s.c} />
              ))}
            </div>
          </div>
        </Reveal>

        {/* Quick Actions + Alerts */}
        <Reveal className="lg:col-span-4" delay={0.12}>
          <div className="card p-5 h-full flex flex-col gap-4">

            {/* Quick actions */}
            <div>
              <h3 className="font-semibold text-sm mb-3">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                {QUICK.map((q, i) => (
                  <Link key={i} href={q.href}>
                    <motion.div whileHover={{ scale:1.03, y:-1 }} whileTap={{ scale:0.97 }}
                      className="flex flex-col gap-2 p-3 rounded-xl border cursor-pointer transition-all"
                      style={{ background:q.bg, borderColor:`${q.color}30` }}>
                      <q.icon className="w-5 h-5" style={{ color:q.color }} />
                      <div>
                        <p className="text-xs font-bold" style={{ color:q.color }}>{q.label}</p>
                        <p className="text-xs" style={{ color:"var(--muted)" }}>{q.sub}</p>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Alerts */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Alerts</h3>
                {unread > 0 && <span className="badge badge-red">{unread} new</span>}
              </div>
              <div className="space-y-2">
                {notifs.length === 0 ? (
                  <p className="text-xs py-3 text-center" style={{ color:"var(--muted)" }}>
                    🎉 No alerts right now
                  </p>
                ) : (
                  notifs.slice(0, 3).map((n, i) => (
                    <motion.div key={n.id}
                      initial={{ opacity:0, x:12 }} animate={{ opacity:1, x:0 }}
                      transition={{ delay:0.25 + i * 0.07 }}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs ${
                        n.type === "alert"
                          ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20"
                          : n.type === "price"
                          ? "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-900/20"
                          : "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-900/20"
                      }`}>
                      <span className="text-sm flex-shrink-0">{NOTIF_ICON[n.type]}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{n.title}</p>
                        <p className="opacity-70 mt-0.5 line-clamp-1">{n.body}</p>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

          </div>
        </Reveal>

      </div>

      {/* ── Row 2 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">

        {/* Rainfall Chart */}
        <Reveal className="lg:col-span-7" delay={0.14}>
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Rainfall Trend</h3>
                <p className="text-xs mt-0.5" style={{ color:"var(--muted)" }}>
                  Rain probability from live 7-day forecast
                </p>
              </div>
            </div>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={rainData} margin={{ top:4, right:4, bottom:0, left:0 }}>
                  <defs>
                    <linearGradient id="rain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="m" tick={{ fontSize:11, fill:"var(--muted)" as string }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize:11, fill:"var(--muted)" as string }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip
                    contentStyle={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:10, fontSize:12 }}
                    formatter={(v: number) => [`${v}mm`, "Rainfall"]}
                  />
                  <Area type="monotone" dataKey="mm" stroke="#38bdf8" fill="url(#rain)"
                    strokeWidth={2.5} dot={{ fill:"#38bdf8", r:3 }} activeDot={{ r:5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        {/* Tasks + Market */}
        <Reveal className="lg:col-span-5" delay={0.16}>
          <div className="card p-5 h-full flex flex-col gap-4">

            {/* Today's Tasks */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm">
                  Today&apos;s Tasks
                  <span className="ml-2 badge badge-gray">{todayTasks.length}</span>
                </h3>
                <Link href="/planner" className="text-xs text-primary hover:underline">View all →</Link>
              </div>
              {todayTasks.length > 0 ? (
                <>
                  <ProgressBar value={donePct} color="#22c55e" />
                  <div className="mt-2 space-y-1.5">
                    {todayTasks.slice(0, 3).map(t => (
                      <div key={t.id} className="flex items-center gap-2 text-sm">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          t.priority === "high" ? "bg-red-500" : t.priority === "medium" ? "bg-amber-500" : "bg-green-500"
                        }`} />
                        <span className={`flex-1 text-xs truncate ${t.completed ? "line-through opacity-40" : ""}`}>
                          {t.title}
                        </span>
                        {t.completed && <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs py-2 text-center" style={{ color:"var(--muted)" }}>
                  No tasks for today 🎉
                </p>
              )}
            </div>

            <div className="h-px" style={{ background:"var(--border)" }} />

            {/* Market Snapshot */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm">Market Snapshot</h3>
                <Link href="/market" className="text-xs text-primary hover:underline">Live →</Link>
              </div>
              {marketLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-6 rounded-lg animate-pulse" style={{ background:"var(--border)" }} />
                  ))}
                </div>
              ) : marketSnap.length === 0 ? (
                <p className="text-xs py-3 text-center" style={{ color:"var(--muted)" }}>
                  Market data unavailable.{" "}
                  <Link href="/market" className="text-primary underline">View full prices →</Link>
                </p>
              ) : (
                <div className="space-y-2">
                  {marketSnap.map((m, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-lg flex-shrink-0">{m.e}</span>
                      <span className="text-sm font-medium flex-1">{m.crop}</span>
                      <span className="text-sm font-bold">₹{m.p.toLocaleString("en-IN")}</span>
                      <span className={`text-xs font-bold w-12 text-right ${m.up ? "text-green-600" : "text-red-500"}`}>
                        {m.up ? "+" : ""}{m.t}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </Reveal>

      </div>

      {/* ── Row 3 — AI Feature Banners ── */}
      <Reveal delay={0.18}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              href:  "/crop-doctor",
              bg:    "linear-gradient(135deg,#14532d,#166534)",
              emoji: "🔬",
              title: "Crop Doctor AI",
              desc:  "94% accurate disease detection. Upload any leaf photo.",
              cta:   "Scan Now",
            },
            {
              href:  "/chat",
              bg:    "linear-gradient(135deg,#2e1065,#4c1d95)",
              emoji: "🤖",
              title: "Farmora AI Chat",
              desc:  "Ask any farming question. Get expert answers instantly.",
              cta:   "Ask AI",
            },
            {
              href:  "/weather",
              bg:    "linear-gradient(135deg,#0c4a6e,#075985)",
              emoji: "🌤️",
              title: "Live Weather Intel",
              desc:  "7-day forecast with irrigation and harvest planning.",
              cta:   "View Forecast",
            },
          ].map((b, i) => (
            <Link key={i} href={b.href}>
              <motion.div whileHover={{ scale:1.02, y:-2 }} whileTap={{ scale:0.98 }}
                className="relative overflow-hidden rounded-2xl p-5 cursor-pointer"
                style={{ background:b.bg }}>
                <div className="text-3xl mb-2">{b.emoji}</div>
                <h4 className="font-bold text-white text-sm mb-1">{b.title}</h4>
                <p className="text-xs mb-3" style={{ color:"rgba(255,255,255,0.6)" }}>{b.desc}</p>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-white bg-white/15 px-3 py-1.5 rounded-lg">
                  {b.cta} <ArrowRight className="w-3 h-3"/>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </Reveal>

    </AppShell>
  );
}
