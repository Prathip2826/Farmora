import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FarmTask, Notification, ChatMessage } from "@/types";

// ── Theme ─────────────────────────────────────────────────────────────────
interface ThemeStore {
  theme:  "light" | "dark";
  toggle: () => void;
}
export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: "light",
      toggle: () => {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", next === "dark");
        }
      },
    }),
    { name: "farmora-theme" },
  ),
);

// ── Tasks ─────────────────────────────────────────────────────────────────
interface TaskStore {
  tasks:      FarmTask[];
  addTask:    (t: FarmTask) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<FarmTask>) => void;
}
export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      addTask:    (t)     => set((s) => ({ tasks: [...s.tasks, t] })),
      toggleTask: (id)    => set((s) => ({ tasks: s.tasks.map((t) => t.id === id ? { ...t, completed: !t.completed } : t) })),
      deleteTask: (id)    => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      updateTask: (id, p) => set((s) => ({ tasks: s.tasks.map((t) => t.id === id ? { ...t, ...p } : t) })),
    }),
    { name: "km-tasks" },
  ),
);

// ── Notifications ─────────────────────────────────────────────────────────
interface NotifStore {
  notifs:   Notification[];
  addNotif: (n: Notification) => void;
  markRead: (id: string) => void;
  markAll:  () => void;
}
export const useNotifStore = create<NotifStore>()((set) => ({
  notifs: [],
  addNotif: (n)  => set((s) => ({ notifs: [n, ...s.notifs] })),
  markRead: (id) => set((s) => ({
    notifs: s.notifs.map((n) => n.id === id ? { ...n, read: true } : n),
  })),
  markAll: () => set((s) => ({
    notifs: s.notifs.map((n) => ({ ...n, read: true })),
  })),
}));

// ── Chat ──────────────────────────────────────────────────────────────────
interface ChatStore {
  messages:   ChatMessage[];
  addMessage: (m: ChatMessage) => void;
  updateLast: (content: string) => void;
  clearChat:  () => void;
}
export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      messages: [],
      addMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
      updateLast: (content) => set((s) => ({
        messages: s.messages.map((m, i) =>
          i === s.messages.length - 1
            ? { ...m, content, thinking: false }
            : m
        ),
      })),
      clearChat: () => set({ messages: [] }),
    }),
    { name: "km-chat" },
  ),
);

// ── Language (Farmora) ────────────────────────────────────────────────────
export type Lang = "en" | "ta";
interface LangStore {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
}
export const useLangStore = create<LangStore>()(
  persist(
    (set, get) => ({
      lang: "ta",
      setLang: (lang) => set({ lang }),
      toggleLang: () => set({ lang: get().lang === "ta" ? "en" : "ta" }),
    }),
    { name: "farmora-lang" },
  ),
);
