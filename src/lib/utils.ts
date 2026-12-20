import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));

export const fmt  = (n: number) => n.toLocaleString("en-IN");
export const fmtC = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const getTodayString = () =>
  new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" });

export const getNow = () =>
  new Date().toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" });

export const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
};

export const timeAgo = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (d < 60)    return `${d}s ago`;
  if (d < 3600)  return `${Math.floor(d/60)}m ago`;
  if (d < 86400) return `${Math.floor(d/3600)}h ago`;
  return `${Math.floor(d/86400)}d ago`;
};

export const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
