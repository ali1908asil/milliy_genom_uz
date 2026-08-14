"use client";
// Root page — SPA view router (single-page constraint per sandbox)
// Renders the active view from Zustand store, with role-based access guards.
import { useApp } from "@/lib/store";
import { AppShell } from "@/components/shared/app-shell";
import type { Role } from "@/lib/types";

// Public views (3-a)
import LandingView from "@/components/views/landing";
import AuthView from "@/components/views/auth";
import ConsentView from "@/components/views/consent";
import LegalConsentView from "@/components/views/legal-consent";
import LegalPrivacyView from "@/components/views/legal-privacy";
import LegalOfertaView from "@/components/views/legal-oferta";
import HowItWorksView from "@/components/views/how-it-works";
import PricingView from "@/components/views/pricing";
import LabsB2bView from "@/components/views/labs-b2b";
import CorpsB2bView from "@/components/views/corps-b2b";
import AboutView from "@/components/views/about";

// User cabinet views (3-b)
import CabinetView from "@/components/views/cabinet";
import ResultNewView from "@/components/views/result-new";
import ResultDetailView from "@/components/views/result-detail";
import HistoryView from "@/components/views/history";
import SubscriptionView from "@/components/views/subscription";
import SettingsView from "@/components/views/settings";

// Doctor / Lab / Corp / Admin views (3-c)
import DoctorAuditView from "@/components/views/doctor-audit";
import DoctorKbView from "@/components/views/doctor-kb";
import LabView from "@/components/views/lab";
import CorpView from "@/components/views/corp";
import AdminKpiView from "@/components/views/admin-kpi";
import AdminUsersView from "@/components/views/admin-users";
import AdminLabsView from "@/components/views/admin-labs";
import AdminCorpsView from "@/components/views/admin-corps";
import AdminKbView from "@/components/views/admin-kb";
import AdminKbDiseasesView from "@/components/views/admin-kb-diseases";
import AdminAuditView from "@/components/views/admin-audit";
import AdminPaymentsView from "@/components/views/admin-payments";
import AdminLeadsView from "@/components/views/admin-leads";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { RoleSidebar } from "@/components/shared/role-sidebar";

// Views that get the staff sidebar (B2B / admin / doctor / lab / corp panels)
const STAFF_VIEWS = new Set([
  "doctor-audit",
  "doctor-kb",
  "lab",
  "corp",
  "admin-kpi",
  "admin-users",
  "admin-labs",
  "admin-corps",
  "admin-kb",
  "admin-kb-diseases",
  "admin-audit",
  "admin-payments",
  "admin-leads",
]);

// Role required for each non-public view
const VIEW_ROLE: Record<string, Role[]> = {
  cabinet: ["USER", "ADMIN"],
  "result-new": ["USER", "ADMIN"],
  "result-detail": ["USER", "DOCTOR", "ADMIN"],
  history: ["USER", "ADMIN"],
  subscription: ["USER", "ADMIN"],
  settings: ["USER", "DOCTOR", "LAB", "CORP", "ADMIN"],
  "doctor-audit": ["DOCTOR", "ADMIN"],
  "doctor-kb": ["DOCTOR", "ADMIN"],
  lab: ["LAB", "ADMIN"],
  corp: ["CORP", "ADMIN"],
  "admin-kpi": ["ADMIN"],
  "admin-users": ["ADMIN"],
  "admin-labs": ["ADMIN"],
  "admin-corps": ["ADMIN"],
  "admin-kb": ["ADMIN"],
  "admin-kb-diseases": ["ADMIN"],
  "admin-audit": ["ADMIN"],
  "admin-payments": ["ADMIN"],
  "admin-leads": ["ADMIN"],
};

// Views that require active consent (health data)
const CONSENT_VIEWS = new Set([
  "cabinet",
  "result-new",
  "result-detail",
  "history",
  "doctor-audit",
  "lab",
]);

function AccessDenied({ message }: { message: string }) {
  const setView = useApp((s) => s.setView);
  const session = useApp((s) => s.session);
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-10 text-center">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-4 p-8">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            <ShieldAlert className="size-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Ruxsat cheklangan</h1>
          <p className="text-sm text-muted-foreground">{message}</p>
          <Button
            variant="outline"
            onClick={() =>
              session
                ? useApp.getState().goRoleHome(session.role)
                : setView("landing")
            }
            className="gap-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {session ? "Kabinetga qaytish" : "Bosh sahifa"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function CurrentView() {
  const view = useApp((s) => s.view);
  const session = useApp((s) => s.session);
  const setView = useApp((s) => s.setView);
  const setSession = useApp((s) => s.setSession);

  // Guard: role-based access control
  const requiredRoles = VIEW_ROLE[view];
  if (requiredRoles) {
    if (!session) {
      return <AccessDenied message="Bu bo'lim uchun avval tizimga kiring." />;
    }
    if (!requiredRoles.includes(session.role)) {
      return (
        <AccessDenied message="Sizning rolingiz uchun bu bo'lim mavjud emas." />
      );
    }
  }

  // Guard: consent gate for health-data views
  if (CONSENT_VIEWS.has(view) && session && !session.hasConsent && session.role === "USER") {
    return <ConsentView />;
  }

  const content = renderView(view);

  // Staff views get a sidebar layout
  if (STAFF_VIEWS.has(view) && session) {
    return (
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 gap-0">
        <RoleSidebar
          onLogout={async () => {
            try {
              await fetch("/api/auth/logout", { method: "POST" });
            } catch {
              /* ignore */
            }
            setSession(null);
            setView("landing");
          }}
        />
        <div className="min-w-0 flex-1 px-4 py-6 md:px-6 md:py-8">{content}</div>
      </div>
    );
  }

  return content;
}

function renderView(view: string) {
  switch (view) {
    // Public
    case "landing":
      return <LandingView />;
    case "auth":
      return <AuthView />;
    case "consent":
      return <ConsentView />;
    case "legal-consent":
      return <LegalConsentView />;
    case "legal-privacy":
      return <LegalPrivacyView />;
    case "legal-oferta":
      return <LegalOfertaView />;
    case "how-it-works":
      return <HowItWorksView />;
    case "pricing":
      return <PricingView />;
    case "labs-b2b":
      return <LabsB2bView />;
    case "corps-b2b":
      return <CorpsB2bView />;
    case "about":
      return <AboutView />;

    // User cabinet
    case "cabinet":
      return <CabinetView />;
    case "result-new":
      return <ResultNewView />;
    case "result-detail":
      return <ResultDetailView />;
    case "history":
      return <HistoryView />;
    case "subscription":
      return <SubscriptionView />;
    case "settings":
      return <SettingsView />;

    // Doctor
    case "doctor-audit":
      return <DoctorAuditView />;
    case "doctor-kb":
      return <DoctorKbView />;

    // Lab + Corp
    case "lab":
      return <LabView />;
    case "corp":
      return <CorpView />;

    // Admin
    case "admin-kpi":
      return <AdminKpiView />;
    case "admin-users":
      return <AdminUsersView />;
    case "admin-labs":
      return <AdminLabsView />;
    case "admin-corps":
      return <AdminCorpsView />;
    case "admin-kb":
      return <AdminKbView />;
    case "admin-kb-diseases":
      return <AdminKbDiseasesView />;
    case "admin-audit":
      return <AdminAuditView />;
    case "admin-payments":
      return <AdminPaymentsView />;
    case "admin-leads":
      return <AdminLeadsView />;

    default:
      return <LandingView />;
  }
}

export default function Home() {
  const session = useApp((s) => s.session);
  const view = useApp((s) => s.view);
  const setView = useApp((s) => s.setView);

  // If user lands on "auth" while already logged in, send them to their role home
  useEffect(() => {
    if (view === "auth" && session) {
      // Consent gate only for USER role (patients). Staff go straight to their panel.
      if (session.role === "USER" && !session.hasConsent) {
        setView("consent");
      } else {
        useApp.getState().goRoleHome(session.role);
      }
    }
  }, [view, session, setView]);

  return (
    <AppShell>
      <CurrentView />
    </AppShell>
  );
}
