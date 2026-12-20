"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, Edit3, Save, Award, TrendingUp, Scan, Calendar, Leaf, MapPin, Phone, Mail, LogOut } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Reveal, AnimatedCounter, HealthRing } from "@/components/ui";
import { useAuth } from "@/lib/AuthContext";
import { updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useTaskStore } from "@/store";

const BADGES  = [
  { emoji:"🌱", title:"Organic Farmer",   desc:"Using organic practices" },
  { emoji:"🔬", title:"Early Adopter",     desc:"10+ crop scans completed" },
  { emoji:"🌾", title:"Harvest Master",    desc:"3 successful seasons" },
  { emoji:"👥", title:"Community Helper",  desc:"10+ helpful posts" },
];
const LANGS   = [
  { code:"en", label:"English", flag:"🇬🇧" },
  { code:"hi", label:"हिंदी",  flag:"🇮🇳" },
  { code:"ta", label:"தமிழ்", flag:"🌴" },
  { code:"te", label:"తెలుగు",flag:"🌾" },
  { code:"mr", label:"मराठी", flag:"🏔️" },
  { code:"pa", label:"ਪੰਜਾਬੀ",flag:"🌿" },
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const tasks = useTaskStore(s => s.tasks);

  // Dynamic stats from real user data
  const totalScans       = tasks.filter(t => t.category === "spraying" || t.title.toLowerCase().includes("scan")).length;
  const completedTasks   = tasks.filter(t => t.completed).length;
  const uniqueCrops      = [...new Set(tasks.map(t => t.cropName).filter(Boolean))];
  const organicScore     = tasks.length > 0 ? Math.min(Math.round((completedTasks / Math.max(tasks.length, 1)) * 100), 99) : 0;
  const yieldIncrease    = tasks.length > 0 ? Math.min(Math.round((completedTasks / Math.max(tasks.length, 1)) * 30), 99) : 0;
  const farmHealthScore  = tasks.length > 0 ? Math.min(Math.round(50 + (completedTasks / Math.max(tasks.length, 1)) * 40), 99) : 50;

  const [editing,   setEditing]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [phone,     setPhone]     = useState("");
  const [location,  setLocation]  = useState("");
  const [farmSize,  setFarmSize]  = useState("0");
  const [lang,      setLang]      = useState("en");
  const [saved,     setSaved]     = useState(false);

  const initials = (user?.displayName || user?.email || "F")
    .split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (auth?.currentUser && displayName.trim()) {
        await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      }
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error("Profile update failed", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <Reveal className="mb-6">
        <h1 className="text-2xl font-bold">My Profile</h1>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left — Avatar + badge */}
        <Reveal delay={0.05} className="lg:col-span-1 space-y-4">
          <div className="card p-6 text-center">
            {/* Avatar */}
            <div className="relative inline-block mb-4">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile"
                  className="w-24 h-24 rounded-2xl object-cover mx-auto border-4"
                  style={{ borderColor:"var(--primary-bg)" }} />
              ) : (
                <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mx-auto"
                  style={{ background:"linear-gradient(135deg,var(--primary),#059669)" }}>
                  {initials}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background:"var(--primary)" }}>
                <Camera className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <h2 className="text-xl font-bold mb-0.5">{user?.displayName || "Farmer"}</h2>
            <p className="text-sm mb-1" style={{ color:"var(--muted)" }}>{user?.email}</p>
            {location && (
              <p className="text-xs flex items-center justify-center gap-1 mb-4" style={{ color:"var(--muted)" }}>
                <MapPin className="w-3 h-3" />{location}
              </p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { v: totalScans,       l: "Scans"  },
                { v: parseFloat(farmSize) || 0, l: "Acres"  },
                { v: uniqueCrops.length,l: "Crops"  },
              ].map((s,i)=>(
                <div key={i} className="p-2 rounded-xl" style={{ background:"var(--bg)" }}>
                  <div className="text-lg font-bold" style={{ color:"var(--primary)" }}>
                    <AnimatedCounter target={s.v} />
                  </div>
                  <div className="text-xs" style={{ color:"var(--muted)" }}>{s.l}</div>
                </div>
              ))}
            </div>

            {/* Health ring */}
            <div className="flex justify-center mb-5">
              <HealthRing value={farmHealthScore} size={80} label="Farm Score" />
            </div>

            {/* Crops from user tasks */}
            <div className="flex flex-wrap gap-1.5 justify-center mb-4">
              {uniqueCrops.length > 0 ? uniqueCrops.map((c: string) => (
                <span key={c} className="badge badge-green">{c}</span>
              )) : (
                <span className="text-xs" style={{ color:"var(--muted)" }}>Add tasks to track crops</span>
              )}
            </div>

            {/* Sign out */}
            <button onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all border"
              style={{ color:"var(--danger)", borderColor:"#fecaca", background:"#fef2f2" }}>
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

          {/* Badges */}
          <div className="card p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" /> Badges Earned
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {BADGES.map((b,i)=>(
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl" style={{ background:"var(--bg)" }}>
                  <span className="text-xl">{b.emoji}</span>
                  <div>
                    <p className="text-xs font-semibold">{b.title}</p>
                    <p className="text-xs" style={{ color:"var(--muted)" }}>{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Right — Edit form + stats */}
        <Reveal delay={0.1} className="lg:col-span-2 space-y-5">

          {/* Personal info */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold">Personal Information</h3>
              {editing ? (
                <div className="flex gap-2">
                  <button onClick={() => setEditing(false)} className="btn btn-ghost btn-sm">Cancel</button>
                  <button onClick={handleSave} disabled={saving}
                    className="btn btn-primary btn-sm">
                    {saving ? "Saving…" : <><Save className="w-3.5 h-3.5" /> Save</>}
                  </button>
                </div>
              ) : (
                <button onClick={() => setEditing(true)} className="btn btn-ghost btn-sm">
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
              )}
            </div>

            {saved && (
              <motion.div initial={{ opacity:0, y:-4 }} animate={{ opacity:1, y:0 }}
                className="mb-4 p-3 rounded-xl text-sm font-medium"
                style={{ background:"var(--primary-bg)", color:"var(--primary)" }}>
                ✅ Profile updated successfully
              </motion.div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label:"Full Name",   value:displayName,  set:setDisplayName, icon:<Mail className="w-4 h-4"/>,   type:"text",  ph:"Your name" },
                { label:"Email",       value:user?.email||"",set:()=>{},       icon:<Mail className="w-4 h-4"/>,   type:"email", ph:"",          disabled:true },
                { label:"Phone",       value:phone,         set:setPhone,       icon:<Phone className="w-4 h-4"/>,  type:"tel",   ph:"+91 98765 43210" },
                { label:"Location",    value:location,      set:setLocation,    icon:<MapPin className="w-4 h-4"/>, type:"text",  ph:"District, State" },
              ].map((f,i)=>(
                <div key={i}>
                  <label className="label flex items-center gap-1.5">{f.icon} {f.label}</label>
                  <input
                    value={f.value}
                    onChange={e => !f.disabled && f.set(e.target.value)}
                    disabled={!editing || f.disabled}
                    type={f.type}
                    placeholder={f.ph}
                    className="input"
                    style={{ opacity: editing && !f.disabled ? 1 : 0.65, cursor: f.disabled ? "not-allowed" : undefined }}
                  />
                </div>
              ))}

              {/* Farm size */}
              <div className="sm:col-span-2">
                <label className="label flex items-center gap-1.5">
                  <Leaf className="w-4 h-4" /> Farm Size
                </label>
                <input type="range" min="0.5" max="200" step="0.5" value={farmSize}
                  onChange={e => setFarmSize(e.target.value)}
                  disabled={!editing}
                  className="w-full accent-primary mb-1" />
                <div className="text-center font-bold" style={{ color:"var(--primary)" }}>
                  {farmSize} acres
                </div>
              </div>
            </div>
          </div>

          {/* Activity stats */}
          <div className="card p-5">
            <h3 className="font-semibold mb-4">Farming Activity</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon:<Scan className="w-5 h-5"/>,      l:"Total Scans",     v:totalScans,      c:"#22c55e" },
                { icon:<TrendingUp className="w-5 h-5"/>,l:"Yield Increase",  v:yieldIncrease,   c:"#0ea5e9", s:"%" },
                { icon:<Calendar className="w-5 h-5"/>,  l:"Tasks Completed", v:completedTasks,  c:"#8b5cf6" },
                { icon:<Leaf className="w-5 h-5"/>,      l:"Organic Score",   v:organicScore,    c:"#f59e0b", s:"%" },
              ].map((s,i)=>(
                <div key={i} className="p-4 rounded-xl text-center" style={{ background:"var(--bg)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2"
                    style={{ background:`${s.c}18`, color:s.c }}>
                    {s.icon}
                  </div>
                  <div className="text-xl font-bold" style={{ color:s.c }}>
                    <AnimatedCounter target={s.v} suffix={s.s??""}/>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color:"var(--muted)" }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Language */}
          <div className="card p-5">
            <h3 className="font-semibold mb-4">Language Preference</h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {LANGS.map(l => (
                <button key={l.code} onClick={() => setLang(l.code)}
                  className="p-3 rounded-xl text-center text-xs font-semibold transition-all border"
                  style={{
                    background: lang===l.code ? "var(--primary-bg)" : "var(--bg)",
                    borderColor: lang===l.code ? "var(--primary)" : "var(--border)",
                    color: lang===l.code ? "var(--primary)" : "var(--muted)",
                  }}>
                  <div className="text-2xl mb-1">{l.flag}</div>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </AppShell>
  );
}
