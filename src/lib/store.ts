"use client";
// Global SPA store — view routing + session state (single-page constraint)
import { create } from "zustand";
import type { SessionUser, Role, Locale } from "@/lib/types";

export type ViewKey =
  | "landing"
  | "auth"
  | "consent"
  | "cabinet"
  | "result-new"
  | "result-detail"
  | "history"
  | "subscription"
  | "settings"
  | "doctor-audit"
  | "doctor-kb"
  | "lab"
  | "corp"
  | "admin-kpi"
  | "admin-users"
  | "admin-labs"
  | "admin-corps"
  | "admin-kb"
  | "admin-audit"
  | "admin-payments"
  | "admin-leads"
  | "legal-consent"
  | "legal-privacy"
  | "legal-oferta"
  | "how-it-works"
  | "pricing"
  | "labs-b2b"
  | "corps-b2b"
  | "about";

interface AppState {
  // Session
  session: SessionUser | null;
  setSession: (s: SessionUser | null) => void;

  // View routing
  view: ViewKey;
  setView: (v: ViewKey) => void;

  // Selected entities (for detail views)
  selectedResultId: string | null;
  setSelectedResultId: (id: string | null) => void;

  // Locale
  locale: Locale;
  setLocale: (l: Locale) => void;

  // Loading flag for session bootstrap
  bootstrapped: boolean;
  setBootstrapped: (b: boolean) => void;

  // Helper: navigate based on role after login
  goRoleHome: (role: Role) => void;
}

export const useApp = create<AppState>((set, get) => ({
  session: null,
  setSession: (s) => set({ session: s }),

  view: "landing",
  setView: (v) => {
    set({ view: v });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },

  selectedResultId: null,
  setSelectedResultId: (id) => set({ selectedResultId: id }),

  locale: "uz",
  setLocale: (l) => set({ locale: l }),

  bootstrapped: false,
  setBootstrapped: (b) => set({ bootstrapped: b }),

  goRoleHome: (role) => {
    const map: Record<Role, ViewKey> = {
      USER: "cabinet",
      DOCTOR: "doctor-audit",
      LAB: "lab",
      CORP: "corp",
      ADMIN: "admin-kpi",
    };
    get().setView(map[role]);
  },
}));
