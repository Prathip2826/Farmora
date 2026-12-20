"use client";
import { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useThemeStore } from "@/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme } = useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div style={{ background:"var(--bg)", color:"var(--text)", minHeight:"100vh" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Header onMenuClick={() => setSidebarOpen(o => !o)} />
      <main className="main-content">
        <div className="px-4 sm:px-6 py-6 pb-24 lg:pb-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
