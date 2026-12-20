"use client";
// Farmora demo-mode auth: no login wall. Every visitor is the demo farmer.
import { createContext, useContext, type ReactNode } from "react";

export interface DemoUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

interface AuthCtx {
  user: DemoUser | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const DEMO_USER: DemoUser = {
  uid: "demo-farmer",
  displayName: "Murugan (Demo Farmer)",
  email: "demo@farmora.app",
  photoURL: null,
};

const Ctx = createContext<AuthCtx>({ user: DEMO_USER, loading: false, logout: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <Ctx.Provider value={{ user: DEMO_USER, loading: false, logout: async () => {} }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
