"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Sun, Moon, Bell, X, Languages } from "lucide-react";
import { tl } from "@/lib/i18n";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useThemeStore, useNotifStore, useLangStore } from "@/store";
import { useAuth } from "@/lib/AuthContext";
import { getTodayString } from "@/lib/utils";
import { LayoutDashboard, Stethoscope, MessageSquare, TrendingUp, User } from "lucide-react";

const TITLE: Record<string, string> = {
  "/dashboard":           "Dashboard",
  "/crop-doctor":         "Crop Doctor",
  "/crop-recommendation": "Crop Advisor",
  "/weather":             "Weather",
  "/market":              "Market Prices",
  "/chat":                "AI Chat",
  "/planner":             "Farm Planner",
  "/community":           "Community",
  "/knowledge":           "Knowledge Center",
  "/profile":             "Profile",
  "/settings":            "Settings",
};

const MOB_NAV = [
  { href:"/dashboard",   icon:LayoutDashboard, label:"Home"    },
  { href:"/crop-doctor", icon:Stethoscope,     label:"Scan"    },
  { href:"/chat",        icon:MessageSquare,   label:"AI Chat" },
  { href:"/market",      icon:TrendingUp,      label:"Market"  },
  { href:"/profile",     icon:User,            label:"Profile" },
];

const NOTIF_EMOJI: Record<string, string> = {
  alert:"⚠️", weather:"🌧️", price:"📈", tip:"💡", task:"📋",
};

interface Props { onMenuClick: () => void; }

export function Header({ onMenuClick }: Props) {
  const pathname = usePathname();
  const { theme, toggle } = useThemeStore();
  const { notifs, markAll, markRead } = useNotifStore();
  const { user } = useAuth();
  const { lang, toggleLang } = useLangStore();
  const unread = notifs.filter(n => !n.read).length;
  const [notifOpen, setNotifOpen] = useState(false);

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Farmer";
  const initials    = displayName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
  const photoURL    = user?.photoURL;

  return (
    <>
      <header className="header gap-3">
        {/* Hamburger */}
        <button onClick={onMenuClick} className="btn btn-ghost btn-icon lg:hidden">
          <Menu className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold truncate">{TITLE[pathname] ? tl(TITLE[pathname], lang) : "Farmora"}</h1>
          <p className="text-xs hidden sm:block" style={{ color:"var(--muted)" }}>{getTodayString()}</p>
        </div>

        {/* Theme toggle */}
        <button onClick={toggleLang} className="btn btn-secondary btn-sm flex-shrink-0" aria-label="Language">
          <Languages className="w-4 h-4" /> {lang === "ta" ? "EN" : "தமிழ்"}
        </button>
        <button onClick={toggle} className="btn btn-ghost btn-icon flex-shrink-0" aria-label="Toggle theme">
          {theme === "dark"
            ? <Sun  className="w-4 h-4 text-amber-400" />
            : <Moon className="w-4 h-4" style={{ color:"var(--muted)" }} />}
        </button>

        {/* Notifications */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setNotifOpen(o => !o)}
            className="btn btn-ghost btn-icon relative"
            aria-label="Notifications">
            <Bell className="w-4 h-4" style={{ color:"var(--muted)" }} />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white flex items-center justify-center"
                style={{ fontSize:"8px", fontWeight:700 }}>
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <>
                {/* Backdrop */}
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <motion.div
                  initial={{ opacity:0, y:-8, scale:0.96 }}
                  animate={{ opacity:1, y:0, scale:1 }}
                  exit={{ opacity:0, y:-8, scale:0.96 }}
                  transition={{ duration:0.16 }}
                  className="absolute right-0 top-12 w-80 card z-50 overflow-hidden"
                  style={{ boxShadow:"0 8px 32px rgba(0,0,0,0.14)" }}>

                  <div className="flex items-center justify-between p-4 border-b border-theme">
                    <h3 className="font-bold text-sm">Notifications</h3>
                    <div className="flex items-center gap-2">
                      {unread > 0 && (
                        <button onClick={markAll}
                          className="text-xs font-medium hover:underline"
                          style={{ color:"var(--primary)" }}>
                          Mark all read
                        </button>
                      )}
                      <button onClick={() => setNotifOpen(false)} className="btn btn-ghost btn-icon">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto no-scrollbar">
                    {notifs.length === 0 ? (
                      <p className="text-sm text-center py-8" style={{ color:"var(--muted)" }}>
                        No notifications
                      </p>
                    ) : (
                      notifs.map(n => (
                        <div key={n.id}
                          onClick={() => markRead(n.id)}
                          className="flex items-start gap-3 p-4 border-b border-theme cursor-pointer hover:bg-[var(--bg)] transition-colors"
                          style={{ background: !n.read ? "var(--primary-bg)" : undefined }}>
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${
                            n.type==="alert"   ? "bg-red-100   dark:bg-red-900/30"   :
                            n.type==="price"   ? "bg-amber-100 dark:bg-amber-900/30" :
                            n.type==="weather" ? "bg-blue-100  dark:bg-blue-900/30"  :
                            "bg-green-100 dark:bg-green-900/30"
                          }`}>
                            {NOTIF_EMOJI[n.type] ?? "💡"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold">{n.title}</p>
                            <p className="text-xs mt-0.5 line-clamp-2" style={{ color:"var(--muted)" }}>{n.body}</p>
                          </div>
                          {!n.read && (
                            <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0"
                              style={{ background:"var(--primary)" }} />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* User avatar — links to profile */}
        <Link href="/profile" className="flex-shrink-0">
          {photoURL ? (
            <img src={photoURL} alt={displayName}
              className="w-8 h-8 rounded-xl object-cover border-2"
              style={{ borderColor:"var(--border)" }} />
          ) : (
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold cursor-pointer"
              style={{ background:"var(--primary)" }}>
              {initials}
            </div>
          )}
        </Link>
      </header>

      {/* Mobile bottom nav */}
      <nav className="mobile-nav">
        {MOB_NAV.map(item => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}
              className="flex-1 flex flex-col items-center gap-1 py-1 text-xs font-medium transition-colors"
              style={{ color: active ? "var(--primary)" : "var(--muted)" }}>
              <item.icon className="w-5 h-5" />
              <span>{tl(item.label, lang)}</span>
              {active && (
                <div className="w-4 h-0.5 rounded-full" style={{ background:"var(--primary)" }} />
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
