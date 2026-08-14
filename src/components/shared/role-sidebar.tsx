"use client";

import { useState } from "react";
import { useApp, type ViewKey } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Users,
  FlaskConical,
  Building2,
  BookOpen,
  ScrollText,
  CreditCard,
  Inbox,
  ClipboardCheck,
  Stethoscope,
  Activity,
  Menu,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { ROLE_LABEL } from "@/lib/types";

interface NavItem {
  key: ViewKey;
  label: string;
  icon: LucideIcon;
}

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  ADMIN: [
    { key: "admin-kpi", label: "KPI dashboard", icon: LayoutDashboard },
    { key: "admin-users", label: "Foydalanuvchilar", icon: Users },
    { key: "admin-labs", label: "Laboratoriyalar", icon: FlaskConical },
    { key: "admin-corps", label: "Korxonalar", icon: Building2 },
    { key: "admin-kb", label: "Bilim bazasi", icon: BookOpen },
    { key: "admin-kb-diseases", label: "Kasalliklar bazasi", icon: BookOpen },
    { key: "admin-audit", label: "Audit loglar", icon: ScrollText },
    { key: "admin-payments", label: "To'lovlar", icon: CreditCard },
    { key: "admin-leads", label: "Leadlar", icon: Inbox },
  ],
  DOCTOR: [
    { key: "doctor-audit", label: "Audit navbati", icon: ClipboardCheck },
    { key: "doctor-kb", label: "Bilim bazasi", icon: BookOpen },
  ],
  LAB: [{ key: "lab", label: "Bemorlar", icon: Activity }],
  CORP: [{ key: "corp", label: "Dashboard", icon: LayoutDashboard }],
};

interface NavListProps {
  items: NavItem[];
  active: ViewKey;
  onNavigate: (v: ViewKey) => void;
}

function NavList({ items, active, onNavigate }: NavListProps) {
  return (
    <nav className="flex flex-col gap-1 p-3" aria-label="Sidebar navigatsiya">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onNavigate(item.key)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              "hover:bg-accent hover:text-accent-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive &&
                "bg-primary/10 text-primary font-semibold hover:bg-primary/15 hover:text-primary"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

interface RoleSidebarProps {
  onLogout?: () => void;
}

export function RoleSidebar({ onLogout }: RoleSidebarProps) {
  const { view, setView, session } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!session) return null;
  const items = NAV_BY_ROLE[session.role] ?? [];
  const roleLabel = ROLE_LABEL[session.role];

  const handleNavigate = (v: ViewKey) => {
    setView(v);
    setMobileOpen(false);
  };

  const brand = (
    <div className="flex items-center gap-2 px-4 py-4 border-b">
      <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Stethoscope className="size-5" aria-hidden="true" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-sm font-semibold">Milliy Genom</span>
        <span className="text-xs text-muted-foreground">{roleLabel} kabineti</span>
      </div>
    </div>
  );

  const footer = (
    <div className="mt-auto border-t p-3">
      <div className="mb-2 px-2 text-xs text-muted-foreground">
        {session.name}
        <br />
        <span className="text-[11px]">{session.phone}</span>
      </div>
      {onLogout && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
          onClick={onLogout}
        >
          <LogOut className="size-4" aria-hidden="true" />
          Chiqish
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (md+) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 md:border-r bg-sidebar/60 sticky top-0 h-screen">
        {brand}
        <div className="flex-1 overflow-y-auto scroll-mg">
          <NavList items={items} active={view} onNavigate={handleNavigate} />
        </div>
        {footer}
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between border-b bg-background px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Stethoscope className="size-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold">Milliy Genom</span>
        </div>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Menyu">
              <Menu className="size-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">Navigatsiya</SheetTitle>
            {brand}
            <div className="flex-1 overflow-y-auto scroll-mg h-[calc(100vh-200px)]">
              <NavList items={items} active={view} onNavigate={handleNavigate} />
            </div>
            {footer}
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
