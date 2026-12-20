"use client";
import { useState } from "react";
import { Search, BookOpen, Bug, Leaf, FlaskConical, TrendingUp, Clock, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal, StaggerList, StaggerItem } from "@/components/ui";

const ARTICLES = [
  { id:"1", emoji:"🌾", cat:"crop-guide",    title:"Complete Wheat Growing Guide for North India",    summary:"Everything from seed selection to harvest — variety choice, sowing time, fertilisation schedule, and common problems.", tags:["wheat","rabi","Punjab"], readTime:8,  author:"Dr. KVK Expert" },
  { id:"2", emoji:"🍚", cat:"crop-guide",    title:"Rice Cultivation in Kharif Season",               summary:"Best practices for paddy cultivation including transplanting, water management, and yield optimisation techniques.",  tags:["rice","kharif","water"], readTime:10, author:"ICAR Team" },
  { id:"3", emoji:"🦠", cat:"disease-guide", title:"Identifying and Treating Leaf Rust in Wheat",     summary:"Visual guide to wheat leaf rust symptoms, spread patterns, and both organic and chemical treatment options.",          tags:["wheat","disease","organic"],readTime:6, author:"Plant Pathologist" },
  { id:"4", emoji:"🐛", cat:"pest-control",  title:"Organic Pest Management: Complete Guide",         summary:"Chemical-free pest control methods using neem, Trichoderma, pheromone traps, and beneficial insects.",               tags:["organic","pests","neem"],  readTime:12, author:"Organic Farming Centre" },
  { id:"5", emoji:"🪨", cat:"fertilizer",    title:"Understanding NPK and Organic Soil Amendments",   summary:"How nitrogen, phosphorus, and potassium work in soil, and which organic sources to use for each nutrient.",          tags:["soil","NPK","organic"],    readTime:7,  author:"Soil Scientist" },
  { id:"6", emoji:"📈", cat:"market",        title:"How to Get the Best Price for Your Produce",      summary:"Tips on timing your sales, using mandi information, avoiding middlemen, and government procurement schemes.",       tags:["market","MSP","selling"],  readTime:5,  author:"Agri Economist" },
  { id:"7", emoji:"☁️", cat:"crop-guide",    title:"Cotton Farming: Bt vs Non-Bt Varieties",          summary:"Detailed comparison of cotton varieties, pest management strategies, and maximising fibre quality for better prices.", tags:["cotton","Bt","kharif"],    readTime:9,  author:"Cotton Research Institute" },
  { id:"8", emoji:"💧", cat:"fertilizer",    title:"Drip Irrigation: Save Water, Increase Yield",     summary:"How to set up drip irrigation, calculate water requirements, and combine with fertigation for best results.",        tags:["irrigation","water","tech"],readTime:8,  author:"Water Management Expert" },
];

const CATS = [
  { id:"all",          label:"All Articles",   icon:BookOpen,     color:"var(--primary)" },
  { id:"crop-guide",   label:"Crop Guides",    icon:Leaf,         color:"#22c55e" },
  { id:"disease-guide",label:"Disease Guides", icon:Bug,          color:"#ef4444" },
  { id:"pest-control", label:"Pest Control",   icon:Bug,          color:"#f59e0b" },
  { id:"fertilizer",   label:"Fertilizers",    icon:FlaskConical, color:"#8b5cf6" },
  { id:"market",       label:"Market Tips",    icon:TrendingUp,   color:"#0ea5e9" },
];

export default function KnowledgePage() {
  const [cat,    setCat]    = useState("all");
  const [search, setSearch] = useState("");

  const filtered = ARTICLES.filter(a =>
    (cat === "all" || a.cat === cat) &&
    (search === "" || a.title.toLowerCase().includes(search.toLowerCase()) || a.tags.some(t=>t.includes(search.toLowerCase())))
  );

  return (
    <AppShell>
      <Reveal className="mb-6">
        <p className="section-tag mb-1">Agriculture Education</p>
        <h1 className="text-2xl font-bold">Knowledge Center</h1>
        <p className="text-sm mt-0.5" style={{color:"var(--muted)"}}>
          Expert-written guides on crops, diseases, fertilisers, and market strategies.
        </p>
      </Reveal>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{color:"var(--muted)"}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search articles, crops, diseases…" className="input pl-9 text-sm"/>
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
        {CATS.map(c=>(
          <button key={c.id} onClick={()=>setCat(c.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
              cat===c.id ? "border-primary bg-[var(--primary-bg)] text-primary" : "border-theme bg-card text-muted hover:border-primary/40"}`}>
            <c.icon className="w-3.5 h-3.5" style={{color:cat===c.id?c.color:undefined}}/>{c.label}
          </button>
        ))}
      </div>

      <StaggerList className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map(a=>(
          <StaggerItem key={a.id}>
            <div className="card p-5 card-interactive card-glow cursor-pointer h-full flex flex-col">
              <div className="flex items-start gap-3 mb-3">
                <div className="text-3xl">{a.emoji}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm leading-tight mb-1">{a.title}</h3>
                  <div className="flex items-center gap-2 text-xs" style={{color:"var(--muted)"}}>
                    <Clock className="w-3 h-3"/>{a.readTime} min read
                    <span>· {a.author}</span>
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed mb-3 flex-1" style={{color:"var(--muted)"}}>{a.summary}</p>
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {a.tags.map(t=><span key={t} className="badge badge-gray">#{t}</span>)}
                </div>
                <button className="btn btn-secondary btn-sm">
                  Read <ChevronRight className="w-3 h-3"/>
                </button>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerList>

      {filtered.length===0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📚</div>
          <p className="font-bold mb-2">No articles found</p>
          <p className="text-sm" style={{color:"var(--muted)"}}>Try a different search term or category</p>
        </div>
      )}
    </AppShell>
  );
}
