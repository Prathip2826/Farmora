"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Bell, Search, MapPin, Info, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal } from "@/components/ui";
import { getTodayString } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";

const MSP: Record<string, number> = {
  "Rice (Common)":2300,"Wheat":2275,"Cotton (Long)":7521,"Soybean":4892,
  "Mustard":5650,"Maize":2090,"Groundnut":6783,"Tomato":0,"Onion":0,
};

const CROPS = [
  { name:"Rice (Common)",emoji:"🍚",price:2280,minPrice:2200,maxPrice:2380,unit:"quintal",mandi:"Ludhiana",state:"Punjab",    trend:+2.1,
    history:[{d:"08/03",p:2230},{d:"09/03",p:2235},{d:"10/03",p:2248},{d:"11/03",p:2255},{d:"12/03",p:2262},{d:"13/03",p:2271},{d:"14/03",p:2280}]},
  { name:"Wheat",        emoji:"🌾",price:2340,minPrice:2280,maxPrice:2400,unit:"quintal",mandi:"Amritsar",state:"Punjab",    trend:-0.9,
    history:[{d:"08/03",p:2362},{d:"09/03",p:2358},{d:"10/03",p:2354},{d:"11/03",p:2350},{d:"12/03",p:2345},{d:"13/03",p:2342},{d:"14/03",p:2340}]},
  { name:"Cotton (Long)",emoji:"☁️",price:7200,minPrice:7050,maxPrice:7450,unit:"quintal",mandi:"Bathinda",state:"Punjab",    trend:+4.3,
    history:[{d:"08/03",p:6900},{d:"09/03",p:6960},{d:"10/03",p:7020},{d:"11/03",p:7080},{d:"12/03",p:7120},{d:"13/03",p:7160},{d:"14/03",p:7200}]},
  { name:"Soybean",      emoji:"🫘",price:4750,minPrice:4680,maxPrice:4850,unit:"quintal",mandi:"Nagpur",  state:"Maharashtra",trend:+1.8,
    history:[{d:"08/03",p:4666},{d:"09/03",p:4688},{d:"10/03",p:4702},{d:"11/03",p:4718},{d:"12/03",p:4730},{d:"13/03",p:4742},{d:"14/03",p:4750}]},
  { name:"Tomato",       emoji:"🍅",price:1450,minPrice:1200,maxPrice:1800,unit:"quintal",mandi:"Pune",    state:"Maharashtra",trend:-14.2,
    history:[{d:"08/03",p:2100},{d:"09/03",p:1980},{d:"10/03",p:1850},{d:"11/03",p:1740},{d:"12/03",p:1650},{d:"13/03",p:1540},{d:"14/03",p:1450}]},
  { name:"Onion",        emoji:"🧅",price:1520,minPrice:1380,maxPrice:1680,unit:"quintal",mandi:"Nashik",  state:"Maharashtra",trend:+5.5,
    history:[{d:"08/03",p:1440},{d:"09/03",p:1455},{d:"10/03",p:1468},{d:"11/03",p:1482},{d:"12/03",p:1495},{d:"13/03",p:1508},{d:"14/03",p:1520}]},
  { name:"Mustard",      emoji:"🌼",price:5480,minPrice:5380,maxPrice:5600,unit:"quintal",mandi:"Jaipur",  state:"Rajasthan",  trend:+3.1,
    history:[{d:"08/03",p:5315},{d:"09/03",p:5340},{d:"10/03",p:5368},{d:"11/03",p:5395},{d:"12/03",p:5420},{d:"13/03",p:5452},{d:"14/03",p:5480}]},
  { name:"Maize",        emoji:"🌽",price:2120,minPrice:2050,maxPrice:2200,unit:"quintal",mandi:"Davangere",state:"Karnataka", trend:+1.4,
    history:[{d:"08/03",p:2090},{d:"09/03",p:2095},{d:"10/03",p:2100},{d:"11/03",p:2106},{d:"12/03",p:2110},{d:"13/03",p:2115},{d:"14/03",p:2120}]},
  { name:"Groundnut",    emoji:"🥜",price:6450,minPrice:6300,maxPrice:6600,unit:"quintal",mandi:"Rajkot",  state:"Gujarat",    trend:+0.8,
    history:[{d:"08/03",p:6398},{d:"09/03",p:6408},{d:"10/03",p:6420},{d:"11/03",p:6430},{d:"12/03",p:6438},{d:"13/03",p:6444},{d:"14/03",p:6450}]},
];

function advice(trend:number, price:number, msp:number): string {
  if (!msp) return "No MSP for this crop. Monitor weekly and sell when trend turns positive.";
  const above = price >= msp;
  if (trend>=0&&above)  return "✅ Price rising and above MSP — excellent time to sell.";
  if (trend>=0&&!above) return "⚠️ Rising but below MSP — sell only if storage costs are high.";
  if (trend<0&&above)   return "⏳ Falling but above MSP — consider waiting 1–2 weeks.";
  return "🔴 Below MSP and falling — sell now or approach NAFED/FCI at guaranteed MSP.";
}

export default function MarketPage() {
  const [sel,    setSel]    = useState(0);
  const [search, setSearch] = useState("");
  const [alert,  setAlert]  = useState("");
  const [alerted,setAlerted]= useState(false);

  const filtered = CROPS.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.state.toLowerCase().includes(search.toLowerCase())
  );
  const crop    = CROPS[sel];
  const msp     = MSP[crop.name] ?? 0;
  const chart   = crop.history.map(h => ({ date: h.d, price: h.p }));
  const mspPct  = msp > 0 ? ((crop.price - msp) / msp * 100) : null;
  const avg7    = Math.round(crop.history.reduce((a,b)=>a+b.p,0)/crop.history.length);

  return (
    <AppShell>
      <Reveal className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="section-tag mb-1">Live Mandi Rates</p>
          <h1 className="text-2xl font-bold">Market Prices</h1>
          <p className="text-sm mt-0.5" style={{ color:"var(--muted)" }}>{getTodayString()} · Reference prices + MSP 2024-25</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color:"var(--muted)" }} />
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search crop or state…" className="input pl-9 w-52 text-sm" />
        </div>
      </Reveal>

      {/* API info */}
      <Reveal delay={0.02} className="mb-4">
        <div className="flex items-start gap-3 p-3 rounded-xl text-xs border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20">
          <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <span style={{color:"var(--muted)"}}>
            <strong className="text-amber-700 dark:text-amber-400">Using reference prices. </strong>
            For live Agmarknet data, register free at{" "}
            <a href="https://data.gov.in" target="_blank" className="text-primary underline">data.gov.in</a>
            {" "}and add <code className="bg-black/10 dark:bg-white/10 px-1 rounded">NEXT_PUBLIC_DATA_GOV_API_KEY</code> to .env.local.
            MSP values shown are official 2024-25 government rates.
          </span>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* List */}
        <Reveal delay={0.05} className="lg:col-span-4">
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-3" style={{color:"var(--muted)"}}>COMMODITIES ({filtered.length})</h3>
            <div className="space-y-1 max-h-[560px] overflow-y-auto no-scrollbar">
              {filtered.map((c,i)=>{
                const idx    = CROPS.indexOf(c);
                const up     = c.trend >= 0;
                const cm     = MSP[c.name] ?? 0;
                const above  = cm > 0 && c.price >= cm;
                return (
                  <motion.button key={i} whileHover={{x:3}} whileTap={{scale:0.98}}
                    onClick={()=>{ setSel(idx); setAlerted(false); setAlert(""); }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors"
                    style={{ background:idx===sel?"rgba(34,197,94,0.09)":"transparent", border:`1px solid ${idx===sel?"rgba(34,197,94,0.28)":"transparent"}` }}>
                    <span className="text-2xl">{c.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold truncate">{c.name}</p>
                        {cm>0 && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${above?"bg-green-500":"bg-red-400"}`} />}
                      </div>
                      <p className="text-xs" style={{color:"var(--muted)"}}>₹{c.price.toLocaleString("en-IN")} · {c.state}</p>
                    </div>
                    <span className={`flex items-center gap-0.5 text-xs font-bold ${up?"text-green-600":"text-red-500"}`}>
                      {up?<TrendingUp className="w-3 h-3"/>:<TrendingDown className="w-3 h-3"/>}
                      {Math.abs(c.trend).toFixed(1)}%
                    </span>
                  </motion.button>
                );
              })}
            </div>
            <div className="pt-3 mt-3 border-t border-theme text-xs" style={{color:"var(--muted)"}}>
              <span className="inline-flex items-center gap-1 mr-3"><span className="w-2 h-2 rounded-full bg-green-500"/>Above MSP</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"/>Below MSP</span>
            </div>
          </Card>
        </Reveal>

        {/* Details */}
        <Reveal delay={0.1} className="lg:col-span-8 space-y-4">
          <Card className="p-5">
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{crop.emoji}</span>
                <div>
                  <h2 className="text-2xl font-bold">{crop.name}</h2>
                  <div className="flex items-center gap-1 text-xs mt-0.5" style={{color:"var(--muted)"}}>
                    <MapPin className="w-3 h-3"/> {crop.mandi}, {crop.state}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">₹{crop.price.toLocaleString("en-IN")}</div>
                <div className="text-xs mb-1" style={{color:"var(--muted)"}}>per {crop.unit}</div>
                <span className={`badge ${crop.trend>=0?"badge-green":"badge-red"}`}>
                  {crop.trend>=0?<TrendingUp className="w-3 h-3"/>:<TrendingDown className="w-3 h-3"/>}
                  {crop.trend>=0?"+":""}{crop.trend.toFixed(1)}% (7d)
                </span>
              </div>
            </div>

            {/* Min/Max/MSP */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { l:"Min",   v:`₹${crop.minPrice.toLocaleString("en-IN")}`, c:"text-red-500"   },
                { l:"Max",   v:`₹${crop.maxPrice.toLocaleString("en-IN")}`, c:"text-green-600" },
                { l:"MSP",   v:msp>0?`₹${msp.toLocaleString("en-IN")}`:"No MSP",
                  c:msp>0?(crop.price>=msp?"text-green-600":"text-red-500"):"text-muted" },
              ].map((s,i)=>(
                <div key={i} className="p-3 rounded-xl text-center" style={{background:"var(--bg)"}}>
                  <div className={`text-base font-bold ${s.c}`}>{s.v}</div>
                  <div className="text-xs mt-0.5" style={{color:"var(--muted)"}}>{s.l}</div>
                </div>
              ))}
            </div>

            {/* MSP comparison */}
            {msp>0 && mspPct!==null && (
              <div className={`mb-4 p-3 rounded-xl text-sm border ${mspPct>=0?"border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20":"border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20"}`}>
                <p className={`font-semibold ${mspPct>=0?"text-green-700 dark:text-green-400":"text-red-600 dark:text-red-400"}`}>
                  {mspPct>=0?"✅":"🔴"} Market price is {mspPct>=0?"+":""}{mspPct.toFixed(1)}% vs MSP (₹{msp.toLocaleString("en-IN")}/q)
                </p>
                <p className="text-xs mt-0.5" style={{color:"var(--muted)"}}>
                  {mspPct>=0 ? "Earning above government guaranteed floor price." : "Below MSP — approach NAFED/FCI for guaranteed floor price procurement."}
                </p>
              </div>
            )}

            {/* Chart */}
            <div className="h-48 mb-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chart}>
                  <defs>
                    <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={crop.trend>=0?"#22c55e":"#ef4444"} stopOpacity={0.2}/>
                      <stop offset="95%" stopColor={crop.trend>=0?"#22c55e":"#ef4444"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                  <XAxis dataKey="date" tick={{fontSize:11,fill:"var(--muted)"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:"var(--muted)"}} axisLine={false} tickLine={false} width={64} tickFormatter={v=>`₹${v}`} domain={["auto","auto"]}/>
                  <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:10,fontSize:12}}
                    formatter={(v:number)=>[`₹${v.toLocaleString("en-IN")}`, "Price"]}/>
                  {msp>0 && <ReferenceLine y={msp} stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1.5}
                    label={{value:`MSP ₹${msp.toLocaleString("en-IN")}`,position:"insideTopRight",fontSize:10,fill:"#f59e0b"}}/>}
                  <Area type="monotone" dataKey="price" stroke={crop.trend>=0?"#22c55e":"#ef4444"}
                    fill="url(#pg)" strokeWidth={2.5} dot={{fill:crop.trend>=0?"#22c55e":"#ef4444",r:3}} activeDot={{r:5}}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-center" style={{color:"var(--muted)"}}>
              7-day modal price trend · Dashed line = MSP (Govt floor price)
            </p>
          </Card>

          {/* Advice + alert */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-3">💡 Sell Advice</h3>
              <div className="p-3 rounded-xl text-sm mb-3" style={{background:"var(--bg)",borderLeft:"3px solid var(--primary)"}}>
                {advice(crop.trend, crop.price, msp)}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl" style={{background:"var(--bg)"}}>
                  <p className="text-xs mb-0.5" style={{color:"var(--muted)"}}>7-Day Average</p>
                  <p className="font-bold text-sm">₹{avg7.toLocaleString("en-IN")}</p>
                </div>
                <div className="p-3 rounded-xl" style={{background:"var(--bg)"}}>
                  <p className="text-xs mb-0.5" style={{color:"var(--muted)"}}>Target (+8%)</p>
                  <p className="font-bold text-sm">₹{Math.round(crop.price*1.08).toLocaleString("en-IN")}</p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold text-sm mb-3">🔔 Price Alert</h3>
              <div className="flex gap-2 mb-2">
                <input type="number" value={alert} onChange={e=>setAlert(e.target.value)}
                  placeholder={`₹${Math.round(crop.price*1.05)}`}
                  className="input flex-1 text-sm"/>
                <button onClick={()=>{ if(alert) setAlerted(true); }} className="btn btn-primary btn-sm">
                  <Bell className="w-4 h-4"/>
                </button>
              </div>
              <AnimatePresence>
                {alerted && (
                  <motion.p initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                    className="text-xs text-green-600 mb-2">
                    ✅ Alert set at ₹{parseInt(alert).toLocaleString("en-IN")}/q for {crop.name}
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="text-xs" style={{color:"var(--muted)"}}>
                Get notified when {crop.name} hits your target at {crop.mandi} mandi.
              </p>
              {msp>0 && crop.price<msp && (
                <a href="https://agmarknet.gov.in" target="_blank" rel="noopener"
                  className="btn btn-ghost btn-sm mt-3 w-full justify-center">
                  <ExternalLink className="w-3.5 h-3.5"/> Sell at MSP via NAFED
                </a>
              )}
            </Card>
          </div>
        </Reveal>
      </div>
    </AppShell>
  );
}
