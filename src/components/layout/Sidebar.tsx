"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Stethoscope, Sprout, CloudSun, TrendingUp,
  MessageSquare, CalendarDays, Users, BookOpen, User,
  Settings, X, Leaf, Bell, ChevronRight, LogOut,
} from "lucide-react";
import { useThemeStore, useNotifStore } from "@/store";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { tl } from "@/lib/i18n";
import { useLangStore } from "@/store";

const NAV = [
  { section: "Main" },
  { href:"/dashboard",           icon:LayoutDashboard, label:"Dashboard"          },
  { href:"/crop-doctor",         icon:Stethoscope,     label:"Crop Doctor",   badge:"AI" },
  { href:"/crop-recommendation", icon:Sprout,          label:"Crop Advisor",  badge:"AI" },
  { href:"/chat",                icon:MessageSquare,   label:"AI Chat",       badge:"AI" },
  { section: "Farm" },
  { href:"/weather",             icon:CloudSun,        label:"Weather"            },
  { href:"/market",              icon:TrendingUp,      label:"Market Prices"      },
  { href:"/planner",             icon:CalendarDays,    label:"Farm Planner"       },
  { section: "Community" },
  { href:"/community",           icon:Users,           label:"Community"          },
  { href:"/knowledge",           icon:BookOpen,        label:"Knowledge Center"   },
  { section: "Account" },
  { href:"/profile",             icon:User,            label:"Profile"            },
  { href:"/settings",            icon:Settings,        label:"Settings"           },
];

interface Props { open: boolean; onClose: () => void; }

export function Sidebar({ open, onClose }: Props) {
  const pathname  = usePathname();
  const { theme } = useThemeStore();
  const notifs    = useNotifStore(s => s.notifs);
  const unread    = notifs.filter(n => !n.read).length;
  const { user, logout } = useAuth();
  const { lang } = useLangStore();

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Farmer";
  const initials    = displayName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
  const photoURL    = user?.photoURL;

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside className={cn("sidebar", open && "open")}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-theme">
          <Link href="/dashboard" className="flex items-center gap-2.5 font-bold text-lg" onClick={onClose}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--primary)" }}>
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span>Farm<span style={{ color: "var(--primary)" }}>ora</span></span>
          </Link>
          <button onClick={onClose} className="lg:hidden btn btn-ghost btn-icon" aria-label="Close menu">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-0.5">
          {NAV.map((item, i) => {
            if ("section" in item) {
              return (
                <p key={i} className="px-3 pt-4 pb-1.5 text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--muted)", letterSpacing: "0.08em" }}>
                  {item.section}
                </p>
              );
            }
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href!} onClick={onClose}
                className={cn("nav-item", active && "active")}>
                <item.icon className="nav-icon" />
                <span className="flex-1">{tl(item.label, lang)}</span>
                {item.badge && !active && (
                  <span className="badge badge-green" style={{ fontSize: "10px", padding: "1px 6px" }}>
                    {item.badge}
                  </span>
                )}
                {active && <ChevronRight className="w-3.5 h-3.5 opacity-40" />}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div className="p-3 border-t border-theme space-y-2">
          <Link href="/profile" onClick={onClose}>
            <div className="card p-3 flex items-center gap-3 hover:border-primary/30 transition-colors cursor-pointer">
              {/* Avatar */}
              {photoURL ? (
                <img src={photoURL} alt={displayName}
                  className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
              ) : (
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ background: "var(--primary)" }}>
                  {initials}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{displayName}</p>
                <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                  {user?.email || "Farmer"}
                </p>
              </div>
              {/* Notification dot */}
              <div className="relative flex-shrink-0">
                <Bell className="w-4 h-4" style={{ color: "var(--muted)" }} />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full text-white flex items-center justify-center"
                    style={{ fontSize: "8px", fontWeight: 700 }}>
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </div>
            </div>
          </Link>

          {/* Logout button */}
          <button onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
            style={{ color: "var(--muted)" }}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
