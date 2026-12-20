"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sprout, Droplets, TrendingUp, Clock, Search, Filter, ChevronDown } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal, StaggerList, StaggerItem } from "@/components/ui";
import type { CropCard } from "@/types";

const CROPS: CropCard[] = [
  { name:"Wheat",     emoji:"🌾", season:"Rabi (Oct–Mar)",  water:"medium", expectedYield:"35–45 q/acre", profitPotential:"high",      duration:"120–150 days", soilTypes:["Loamy","Clay Loam"],           description:"India's most important cereal. Best for Punjab, Haryana, UP. MSP guaranteed.",                       marketDemand:"high"    },
  { name:"Rice",      emoji:"🍚", season:"Kharif (Jun–Nov)",water:"high",   expectedYield:"20–30 q/acre", profitPotential:"high",      duration:"100–130 days", soilTypes:["Clay","Alluvial"],             description:"Staple food crop with assured market demand. Requires standing water.",                               marketDemand:"high"    },
  { name:"Cotton",    emoji:"☁️", season:"Kharif (May–Dec)",water:"medium", expectedYield:"8–12 q/acre",  profitPotential:"very-high", duration:"160–180 days", soilTypes:["Black Cotton","Deep Alluvial"],description:"Cash crop with highest profit margin. Bt cotton recommended. Long duration.",                        marketDemand:"high"    },
  { name:"Soybean",   emoji:"🫘", season:"Kharif (Jun–Oct)",water:"medium", expectedYield:"10–15 q/acre", profitPotential:"high",      duration:"90–110 days",  soilTypes:["Well-drained","Loamy"],        description:"High protein legume. Improves soil nitrogen. Good for Madhya Pradesh farmers.",                      marketDemand:"high"    },
  { name:"Mustard",   emoji:"🌼", season:"Rabi (Oct–Feb)",  water:"low",    expectedYield:"6–10 q/acre",  profitPotential:"high",      duration:"90–120 days",  soilTypes:["Sandy Loam","Loamy"],          description:"Oilseed crop with low water requirement. Good for Rajasthan and UP farmers.",                        marketDemand:"high"    },
  { name:"Tomato",    emoji:"🍅", season:"Year-round",      water:"medium", expectedYield:"80–120 q/acre",profitPotential:"very-high", duration:"60–90 days",   soilTypes:["Sandy Loam","Loamy"],          description:"Vegetable crop with very high yield. Price volatile but profit potential excellent.",                marketDemand:"high"    },
  { name:"Maize",     emoji:"🌽", season:"Kharif (Jun–Oct)",water:"medium", expectedYield:"20–30 q/acre", profitPotential:"medium",    duration:"80–100 days",  soilTypes:["Loamy","Alluvial"],            description:"Feed and food grain. Growing demand from poultry industry. Easy to cultivate.",                      marketDemand:"high"    },
  { name:"Groundnut", emoji:"🥜", season:"Kharif (Jun–Oct)",water:"medium", expectedYield:"8–12 q/acre",  profitPotential:"high",      duration:"100–120 days", soilTypes:["Sandy Loam","Light Loam"],     description:"Oilseed crop with good protein content. Popular in Gujarat and Andhra Pradesh.",                    marketDemand:"medium"  },
  { name:"Chickpea",  emoji:"🫘", season:"Rabi (Oct–Mar)",  water:"low",    expectedYield:"8–12 q/acre",  profitPotential:"medium",    duration:"90–110 days",  soilTypes:["Sandy Loam","Clay Loam"],      description:"Pulse crop with high protein. Low water requirement. Popular in Madhya Pradesh.",                    marketDemand:"medium"  },
  { name:"Sugarcane", emoji:"🎋", season:"Year-round",      water:"high",   expectedYield:"250–350 q/acre",profitPotential:"very-high",duration:"10–14 months", soilTypes:["Deep Loamy","Alluvial"],       description:"Long-term cash crop with assured government pricing. Dominant in UP and Maharashtra.",                marketDemand:"high"    },
  { name:"Onion",     emoji:"🧅", season:"Rabi (Oct–Mar)",  water:"medium", expectedYield:"80–120 q/acre",profitPotential:"very-high", duration:"90–120 days",  soilTypes:["Sandy Loam","Loamy"],          description:"Highly profitable vegetable. Price varies widely. Maharashtra is the leading producer.",             marketDemand:"high"    },
  { name:"Turmeric",  emoji:"🟡", season:"Kharif (Jun–Nov)",water:"medium", expectedYield:"20–30 q/acre", profitPotential:"very-high", duration:"7–9 months",   soilTypes:["Well-drained Loamy","Sandy"],  description:"Spice crop with consistent demand. Easy organic cultivation. Good for Andhra Pradesh, Tamil Nadu.",  marketDemand:"high"    },
];

const WATER_COLOR = { low:"#22c55e", medium:"#f59e0b", high:"#0ea5e9" };
const PROFIT_COLOR = { low:"#64748b", medium:"#f59e0b", high:"#22c55e", "very-high":"#8b5cf6" };
const PROFIT_LABEL = { low:"Low", medium:"Medium", high:"High", "very-high":"Very High ⭐" };

const SEASONS   = ["All Seasons", "Kharif", "Rabi", "Year-round"];
const WATER_REQ = ["Any Water", "Low Water", "Medium Water", "High Water"];
const PROFITS   = ["Any Profit", "High Profit", "Very High Profit"];

export default function CropRecommendationPage() {
  const [search, setSearch] = useState("");
  const [season, setSeason] = useState("All Seasons");
  const [water,  setWater]  = useState("Any Water");
  const [profit, setProfit] = useState("Any Profit");
  const [sel,    setSel]    = useState<CropCard | null>(null);

  const filtered = CROPS.filter(c => {
    const s = c.name.toLowerCase().includes(search.toLowerCase());
    const se = season === "All Seasons" || c.season.includes(season.replace(" (",""));
    const w  = water  === "Any Water"   || c.water === water.split(" ")[0].toLowerCase();
    const p  = profit === "Any Profit"  || (profit==="High Profit"&&(c.profitPotential==="high"||c.profitPotential==="very-high")) || (profit==="Very High Profit"&&c.profitPotential==="very-high");
    return s && se && w && p;
  });

  return (
    <AppShell>
      <Reveal className="mb-6">
        <p className="section-tag mb-1">AI Crop Advisor</p>
        <h1 className="text-2xl font-bold mb-1">Crop Recommendation</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Find the best crops for your soil, season and location. Based on agri-data from across India.
        </p>
      </Reveal>

      {/* Filters */}
      <Reveal delay={0.05} className="mb-6">
        <div className="card p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search crop…" className="input pl-9 text-sm" />
          </div>
          {[
            { val: season, set: setSeason, opts: SEASONS },
            { val: water,  set: setWater,  opts: WATER_REQ },
            { val: profit, set: setProfit, opts: PROFITS },
          ].map((f, i) => (
            <div key={i} className="relative">
              <select value={f.val} onChange={e => f.set(e.target.value)}
                className="input text-sm pr-8 appearance-none cursor-pointer"
                style={{ minWidth: 140 }}>
                {f.opts.map(o => <option key={o}>{o}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                style={{ color: "var(--muted)" }} />
            </div>
          ))}
          <div className="flex items-center gap-1 text-sm" style={{ color: "var(--muted)" }}>
            <Filter className="w-4 h-4" /> {filtered.length} crops
          </div>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Crop grid */}
        <div className="xl:col-span-2">
          <StaggerList className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map(crop => (
              <StaggerItem key={crop.name}>
                <motion.div
                  whileHover={{ y: -3 }}
                  onClick={() => setSel(sel?.name === crop.name ? null : crop)}
                  className={`card p-4 cursor-pointer transition-all ${sel?.name === crop.name ? "ring-2 ring-primary/60" : "card-interactive card-glow"}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{crop.emoji}</div>
                      <div>
                        <h3 className="font-bold">{crop.name}</h3>
                        <p className="text-xs" style={{ color: "var(--muted)" }}>{crop.season}</p>
                      </div>
                    </div>
                    <span className="badge" style={{
                      background: `${PROFIT_COLOR[crop.profitPotential]}18`,
                      color: PROFIT_COLOR[crop.profitPotential],
                      border: `1px solid ${PROFIT_COLOR[crop.profitPotential]}30`,
                    }}>
                      {PROFIT_LABEL[crop.profitPotential]}
                    </span>
                  </div>

                  <p className="text-xs mb-3 leading-relaxed" style={{ color: "var(--muted)" }}>
                    {crop.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg" style={{ background: "var(--bg)" }}>
                      <div className="text-xs font-bold" style={{ color: "var(--primary)" }}>{crop.expectedYield}</div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>Yield</div>
                    </div>
                    <div className="p-2 rounded-lg" style={{ background: "var(--bg)" }}>
                      <div className="flex items-center justify-center gap-1">
                        <Droplets className="w-3 h-3" style={{ color: WATER_COLOR[crop.water] }} />
                        <span className="text-xs font-bold capitalize" style={{ color: WATER_COLOR[crop.water] }}>{crop.water}</span>
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>Water</div>
                    </div>
                    <div className="p-2 rounded-lg" style={{ background: "var(--bg)" }}>
                      <div className="flex items-center justify-center gap-1">
                        <Clock className="w-3 h-3" style={{ color: "var(--muted)" }} />
                        <span className="text-xs font-bold">{crop.duration.split("–")[0]}d+</span>
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>Duration</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {crop.soilTypes.map(s => (
                      <span key={s} className="badge badge-gray text-xs">{s}</span>
                    ))}
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerList>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🌾</div>
              <p className="font-bold mb-2">No crops match your filters</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>Try adjusting the season or water requirements</p>
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div className="xl:col-span-1">
          <AnimatePresence mode="wait">
            {sel ? (
              <motion.div key={sel.name} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                className="sticky top-20 space-y-4">
                <Card className="p-5">
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-2 animate-float">{sel.emoji}</div>
                    <h2 className="text-xl font-bold">{sel.name}</h2>
                    <p className="text-sm" style={{ color: "var(--muted)" }}>{sel.season}</p>
                  </div>

                  <div className="space-y-3 mb-4">
                    {[
                      { l: "Expected Yield",   v: sel.expectedYield,               icon: "📦" },
                      { l: "Duration",         v: sel.duration,                    icon: "⏱️" },
                      { l: "Water Needed",     v: `${sel.water} requirement`,       icon: "💧" },
                      { l: "Market Demand",    v: sel.marketDemand + " demand",     icon: "📈" },
                      { l: "Profit Potential", v: PROFIT_LABEL[sel.profitPotential],icon: "💰" },
                    ].map(r => (
                      <div key={r.l} className="flex items-center justify-between py-2 border-b border-theme last:border-0">
                        <span className="text-sm" style={{ color: "var(--muted)" }}>
                          {r.icon} {r.l}
                        </span>
                        <span className="text-sm font-semibold">{r.v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mb-4">
                    <p className="text-xs font-bold mb-2" style={{ color: "var(--muted)" }}>SUITABLE SOIL TYPES</p>
                    <div className="flex flex-wrap gap-1.5">
                      {sel.soilTypes.map(s => (
                        <span key={s} className="badge badge-green">{s}</span>
                      ))}
                    </div>
                  </div>

                  <button className="btn btn-primary w-full justify-center">
                    <Sprout className="w-4 h-4" /> Get Full Growing Guide
                  </button>
                </Card>

                {/* AI tip card */}
                <Card className="p-4" style={{ background: "var(--primary-bg)", borderColor: "var(--primary-border)" }}>
                  <p className="text-xs font-bold text-primary mb-2">🤖 AI Recommendation</p>
                  <p className="text-sm">
                    {sel.name} is an excellent choice for {new Date().toLocaleDateString("en-IN",{month:"long"})}. 
                    Based on current market trends and weather patterns, expected profit is{" "}
                    <strong style={{ color: PROFIT_COLOR[sel.profitPotential] }}>
                      {PROFIT_LABEL[sel.profitPotential].toLowerCase()}
                    </strong>.
                  </p>
                  <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                    Ask Farmora AI for a personalised planting schedule.
                  </p>
                </Card>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="card p-8 text-center">
                <div className="text-4xl mb-3 animate-float">👆</div>
                <p className="font-semibold mb-1">Select a Crop</p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  Click any crop card to see detailed growing information and AI recommendations.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AppShell>
  );
}
