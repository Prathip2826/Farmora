"use client";
import { useState } from "react";
import { Bell, Moon, Globe, Shield, Trash2, LogOut, ChevronRight, Sun, Smartphone } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal } from "@/components/ui";
import { useThemeStore } from "@/store";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)}
      className="relative w-11 h-6 rounded-full transition-colors"
      style={{ background: checked ? "var(--primary)" : "var(--border)" }}>
      <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
        style={{ transform: checked ? "translateX(20px)" : "none" }} />
    </button>
  );
}

export default function SettingsPage() {
  const { theme, toggle } = useThemeStore();
  const [notifs, setNotifs] = useState({ pest:true, weather:true, price:true, tasks:true });
  const [units,  setUnits]  = useState("metric");
  const [lang,   setLang]   = useState("en");

  return (
    <AppShell>
      <Reveal className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>Manage your preferences and account</p>
      </Reveal>

      <div className="max-w-2xl space-y-5">
        {/* Appearance */}
        <Reveal delay={0.05}>
          <Card className="p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Sun className="w-4 h-4 text-amber-500"/> Appearance</h3>
            <div className="flex items-center justify-between py-3 border-b border-theme">
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Switch between light and dark themes</p>
              </div>
              <Toggle checked={theme === "dark"} onChange={toggle} />
            </div>
            <div className="py-3">
              <p className="text-sm font-medium mb-2">Measurement Units</p>
              <div className="flex gap-2">
                {["metric","imperial"].map(u=>(
                  <button key={u} onClick={() => setUnits(u)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all capitalize ${
                      units===u ? "border-primary bg-[var(--primary-bg)] text-primary" : "border-theme"}`}>
                    {u === "metric" ? "Metric (kg, km)" : "Imperial (lb, mi)"}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </Reveal>

        {/* Notifications */}
        <Reveal delay={0.1}>
          <Card className="p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Bell className="w-4 h-4 text-red-500"/> Notifications</h3>
            {[
              { key:"pest",    label:"Pest Alerts",      desc:"Nearby pest outbreak warnings" },
              { key:"weather", label:"Weather Alerts",   desc:"Severe weather warnings for your location" },
              { key:"price",   label:"Price Alerts",     desc:"When crops hit your target price" },
              { key:"tasks",   label:"Task Reminders",   desc:"Upcoming farm task notifications" },
            ].map((n, i, arr) => (
              <div key={n.key} className={`flex items-center justify-between py-3 ${i<arr.length-1?"border-b border-theme":""}`}>
                <div>
                  <p className="text-sm font-medium">{n.label}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{n.desc}</p>
                </div>
                <Toggle checked={notifs[n.key as keyof typeof notifs]}
                  onChange={v => setNotifs(prev => ({ ...prev, [n.key]: v }))} />
              </div>
            ))}
          </Card>
        </Reveal>

        {/* Language */}
        <Reveal delay={0.12}>
          <Card className="p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Globe className="w-4 h-4 text-sky-500"/> Language</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { code:"en", label:"English" }, { code:"hi", label:"हिंदी" },
                { code:"ta", label:"தமிழ்" }, { code:"te", label:"తెలుగు" },
                { code:"mr", label:"मराठी" }, { code:"pa", label:"ਪੰਜਾਬੀ" },
              ].map(l => (
                <button key={l.code} onClick={() => setLang(l.code)}
                  className={`p-3 rounded-xl text-sm font-medium border text-left transition-all ${
                    lang===l.code ? "border-primary bg-[var(--primary-bg)] text-primary" : "border-theme hover:border-primary/40"}`}>
                  {l.label}
                </button>
              ))}
            </div>
          </Card>
        </Reveal>

        {/* About + actions */}
        <Reveal delay={0.14}>
          <Card className="p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-green-500"/> Account</h3>
            {[
              { label:"Privacy Policy",    icon:<ChevronRight className="w-4 h-4"/> },
              { label:"Terms of Service",  icon:<ChevronRight className="w-4 h-4"/> },
              { label:"Help & Support",    icon:<ChevronRight className="w-4 h-4"/> },
              { label:"Send Feedback",     icon:<ChevronRight className="w-4 h-4"/> },
            ].map((item, i) => (
              <button key={i} className="w-full flex items-center justify-between py-3 border-b border-theme last:border-0 hover:text-primary transition-colors text-sm">
                {item.label}
                {item.icon}
              </button>
            ))}
            <div className="flex gap-3 mt-4">
              <button className="btn btn-ghost btn-sm flex-1 justify-center">
                <LogOut className="w-4 h-4"/> Sign Out
              </button>
              <button className="btn btn-danger btn-sm flex-1 justify-center">
                <Trash2 className="w-4 h-4"/> Delete Account
              </button>
            </div>
          </Card>
        </Reveal>

        <p className="text-xs text-center" style={{ color: "var(--muted)" }}>
          Farmora v2.0.0 · Built for Indian Farmers · Free Forever
        </p>
      </div>
    </AppShell>
  );
}
