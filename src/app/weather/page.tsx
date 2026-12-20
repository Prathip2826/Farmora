"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Droplets, Wind, Eye, Thermometer, Gauge, Sun, MapPin, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal } from "@/components/ui";
import { useWeather } from "@/hooks/useWeather";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, Legend,
} from "recharts";

function farmAdvice(code: number, rain: number, temp: number): { text: string; color: string } {
  if (code >= 95) return { text: "⛈️ Severe storm warning — secure all equipment, stay indoors.", color: "#ef4444" };
  if (rain > 70)  return { text: "🌧️ Heavy rain expected — delay all spraying and fertiliser application.", color: "#0ea5e9" };
  if (rain > 40)  return { text: "🌦️ Moderate rain likely — plan operations for early morning.", color: "#f59e0b" };
  if (temp > 40)  return { text: "🌡️ Extreme heat — irrigate in evening, protect sensitive seedlings.", color: "#ef4444" };
  if (temp > 35)  return { text: "☀️ Hot day — reduce irrigation frequency, mulch bare soil.", color: "#f59e0b" };
  if (code === 0 || code === 1) return { text: "✅ Clear conditions — ideal for field operations and spraying.", color: "#22c55e" };
  return { text: "🌤️ Stable conditions — good day for most farming activities.", color: "#22c55e" };
}

export default function WeatherPage() {
  const { data, loading, error } = useWeather(11.3428, 77.7279, "Tiruchengode, Tamil Nadu");
  const [sel, setSel] = useState(0);

  const tempData = data?.forecast.map(d => ({
    day: d.date, max: d.maxTemp, min: d.minTemp, rain: d.rainProb,
  })) ?? [];

  return (
    <AppShell>
      <Reveal className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">Tiruchengode, Tamil Nadu</span>
        </div>
        <h1 className="text-2xl font-bold">Weather Intelligence</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Live data from Open-Meteo · Refreshes hourly
        </p>
      </Reveal>

      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i=><div key={i} className="skeleton h-36 rounded-2xl"/>)}
        </div>
      )}

      {error && (
        <Card className="border-red-200 dark:border-red-800 text-red-600 text-sm p-4">{error}</Card>
      )}

      {!loading && data && (
        <>
          {/* Current */}
          <Reveal delay={0.05} className="mb-5">
            <div className="card p-5" style={{ background: "linear-gradient(135deg,#0f2744,#0a1628)", border: "none" }}>
              <div className="flex flex-col sm:flex-row gap-6 text-white">
                <div className="flex items-center gap-5">
                  <div className="text-7xl">{data.current.emoji}</div>
                  <div>
                    <div className="text-5xl font-bold">{data.current.temp}°C</div>
                    <div className="text-lg font-medium opacity-90">{data.current.condition}</div>
                    <div className="text-sm opacity-60 mt-0.5">Feels like {data.current.feelsLike}°C</div>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { icon:<Droplets className="w-4 h-4"/>,    v:`${data.current.humidity}%`,       l:"Humidity",   c:"#38bdf8" },
                    { icon:<Wind     className="w-4 h-4"/>,    v:`${data.current.windSpeed} km/h`,  l:`Wind ${data.current.windDir}`, c:"#a78bfa" },
                    { icon:<Eye      className="w-4 h-4"/>,    v:`${data.current.visibility} km`,   l:"Visibility", c:"#34d399" },
                    { icon:<Gauge    className="w-4 h-4"/>,    v:`${data.current.pressure} hPa`,    l:"Pressure",   c:"#fb923c" },
                    { icon:<Sun      className="w-4 h-4"/>,    v:`UV ${data.current.uvIndex}`,      l:"UV Index",   c:"#fbbf24" },
                    { icon:<Thermometer className="w-4 h-4"/>, v:`${data.current.feelsLike}°C`,     l:"Feels Like", c:"#f87171" },
                  ].map((s,i)=>(
                    <div key={i} className="p-3 rounded-xl text-center" style={{background:"rgba(255,255,255,0.08)"}}>
                      <div className="flex justify-center mb-1" style={{color:s.c,opacity:0.9}}>{s.icon}</div>
                      <div className="text-sm font-bold">{s.v}</div>
                      <div className="text-xs opacity-50">{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 p-3 rounded-xl text-sm font-medium"
                style={{ background: "rgba(255,255,255,0.08)", color: "#fff" }}>
                🌾 Farm Advisory: {farmAdvice(data.current.weatherCode, data.forecast[0]?.rainProb??0, data.current.temp).text}
              </div>
            </div>
          </Reveal>

          {/* 7-day strip */}
          <Reveal delay={0.1} className="mb-5">
            <Card className="p-5">
              <h3 className="font-semibold mb-4">7-Day Forecast</h3>
              <div className="grid grid-cols-7 gap-2">
                {data.forecast.map((d,i)=>(
                  <motion.button key={i} whileHover={{scale:1.04}} whileTap={{scale:0.97}}
                    onClick={()=>setSel(i)}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all"
                    style={{
                      background: sel===i ? "rgba(34,197,94,0.1)" : "var(--bg)",
                      border: `1px solid ${sel===i ? "rgba(34,197,94,0.35)" : "var(--border)"}`,
                    }}>
                    <span className="text-xs font-medium" style={{color:"var(--muted)"}}>{d.date}</span>
                    <span className="text-2xl">{d.emoji}</span>
                    <span className="text-sm font-bold">{d.maxTemp}°</span>
                    <span className="text-xs" style={{color:"var(--muted)"}}>{d.minTemp}°</span>
                    {d.rainProb>10 && (
                      <span className="text-xs font-semibold" style={{color:"#0ea5e9"}}>{d.rainProb}%</span>
                    )}
                  </motion.button>
                ))}
              </div>
            </Card>
          </Reveal>

          {/* Selected day + charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            <Reveal delay={0.12}>
              <Card className="p-5">
                <h3 className="font-semibold mb-3">
                  {data.forecast[sel].date} · {data.forecast[sel].day} — {data.forecast[sel].condition}
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { l:"Max Temp",  v:`${data.forecast[sel].maxTemp}°C`,      c:"#f97316" },
                    { l:"Min Temp",  v:`${data.forecast[sel].minTemp}°C`,      c:"#38bdf8" },
                    { l:"Rain %",    v:`${data.forecast[sel].rainProb}%`,      c:"#0ea5e9" },
                    { l:"Wind",      v:`${data.forecast[sel].windSpeed} km/h`, c:"#a78bfa" },
                    { l:"UV Index",  v:String(data.forecast[sel].uvIndex),     c:"#fbbf24" },
                    { l:"Sunrise",   v:data.forecast[sel].sunrise,             c:"#fb923c" },
                  ].map((s,i)=>(
                    <div key={i} className="p-3 rounded-xl" style={{background:"var(--bg)"}}>
                      <div className="text-lg font-bold" style={{color:s.c}}>{s.v}</div>
                      <div className="text-xs" style={{color:"var(--muted)"}}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-xl text-sm"
                  style={{
                    background: `${farmAdvice(0, data.forecast[sel].rainProb, data.forecast[sel].maxTemp).color}12`,
                    borderLeft: `3px solid ${farmAdvice(0, data.forecast[sel].rainProb, data.forecast[sel].maxTemp).color}`,
                  }}>
                  🌾 {farmAdvice(0, data.forecast[sel].rainProb, data.forecast[sel].maxTemp).text}
                </div>
              </Card>
            </Reveal>

            <Reveal delay={0.14}>
              <Card className="p-5">
                <h3 className="font-semibold mb-4">Temperature & Rain Trend</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tempData} barGap={2}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="day" tick={{fontSize:10,fill:"var(--muted)"}} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="temp" tick={{fontSize:10,fill:"var(--muted)"}} axisLine={false} tickLine={false} width={30} />
                      <YAxis yAxisId="rain" orientation="right" tick={{fontSize:10,fill:"var(--muted)"}} axisLine={false} tickLine={false} width={30} tickFormatter={v=>`${v}%`} />
                      <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:10,fontSize:11}}/>
                      <Bar yAxisId="temp" dataKey="max" name="Max°C" fill="#f97316" radius={[4,4,0,0]} />
                      <Bar yAxisId="temp" dataKey="min" name="Min°C" fill="#38bdf8" radius={[4,4,0,0]} />
                      <Bar yAxisId="rain" dataKey="rain" name="Rain%" fill="#818cf8" radius={[4,4,0,0]} opacity={0.7} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </Reveal>
          </div>

          {/* Irrigation planner */}
          <Reveal delay={0.16}>
            <Card className="p-5">
              <h3 className="font-semibold mb-4">💧 7-Day Irrigation Planner</h3>
              <div className="grid grid-cols-7 gap-2">
                {data.forecast.map((d,i)=>{
                  const skip   = d.rainProb > 60;
                  const reduce = d.rainProb > 30 && !skip;
                  return (
                    <div key={i} className="text-center">
                      <div className="text-xs mb-1.5 font-medium" style={{color:"var(--muted)"}}>{d.date}</div>
                      <div className={`p-2 rounded-xl text-lg mb-1 ${skip?"bg-blue-50 dark:bg-blue-900/20":reduce?"bg-amber-50 dark:bg-amber-900/20":"bg-green-50 dark:bg-green-900/20"}`}>
                        {skip ? "⛔" : reduce ? "⚠️" : "💧"}
                      </div>
                      <div className={`text-xs font-bold ${skip?"text-blue-600":reduce?"text-amber-600":"text-green-600"}`}>
                        {skip ? "Skip" : reduce ? "Reduce" : "Water"}
                      </div>
                      <div className="text-xs mt-0.5" style={{color:"var(--muted)"}}>{d.rainProb}% rain</div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </Reveal>
        </>
      )}
    </AppShell>
  );
}
