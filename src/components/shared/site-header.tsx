"use client";
// Sticky top header — logo, nav, user menu / login, lang toggle, mobile sheet
import * as React from "react";
import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type { Role } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Menu,
  LogOut,
  Settings,
  LayoutDashboard,
  LogIn,
  Globe,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { ViewKey } from "@/lib/store";

const NAV_LINKS: { label: string; view: ViewKey }[] = [
  { label: "Qanday ishlaydi", view: "how-it-works" },
  { label: "Narxlar", view: "pricing" },
  { label: "Laboratoriyalar", view: "labs-b2b" },
  { label: "Korxonalar", view: "corps-b2b" },
  { label: "Biz", view: "about" },
];

export function SiteHeader() {
  const { session, setSession, setView, goRoleHome, locale, setLocale } =
    useApp();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    try {
      await api.post<{ ok: boolean }>("/api/auth/logout");
    } catch {
      // ignore network errors — still clear locally
    }
    setSession(null);
    setView("landing");
    toast.success("Tizimdan chiqdingiz");
  }

  const navClick = (view: ViewKey) => {
    setView(view);
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur-md transition-colors",
        scrolled
          ? "bg-background/85 border-border shadow-sm"
          : "bg-background/60 border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          type="button"
          onClick={() => setView("landing")}
          className="flex items-center gap-2 text-left transition-opacity hover:opacity-80"
          aria-label="Bosh sahifa"
        >
          <span className="text-2xl" aria-hidden="true">
            🧬
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-semibold text-primary">
              Milliy Genom
            </span>
            <span className="text-[11px] text-muted-foreground">
              Sog&apos;liq Navigatori
            </span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Asosiy navigatsiya"
        >
          {NAV_LINKS.map((link) => (
            <Button
              key={link.view}
              variant="ghost"
              size="sm"
              onClick={() => navClick(link.view)}
              className="text-sm font-medium text-foreground/80 hover:text-foreground"
            >
              {link.label}
            </Button>
          ))}
        </nav>

        {/* Right: lang + auth */}
        <div className="flex items-center gap-2">
          {/* Lang toggle */}
          <div
            className="hidden items-center rounded-full border bg-background/60 p-0.5 sm:flex"
            role="group"
            aria-label="Til"
          >
            <button
              type="button"
              onClick={() => setLocale("uz")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                locale === "uz"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-pressed={locale === "uz"}
            >
              UZ
            </button>
            <button
              type="button"
              onClick={() => setLocale("ru")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                locale === "ru"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-pressed={locale === "ru"}
            >
              RU
            </button>
          </div>

          {/* Auth area */}
          {!session ? (
            <Button
              size="sm"
              onClick={() => setView("auth")}
              className="gap-1.5"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Kirish
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <span
                    className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                    aria-hidden="true"
                  >
                    {session.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[120px] truncate text-sm font-medium sm:inline">
                    {session.name}
                  </span>
                  <Badge
                    variant="secondary"
                    className="hidden bg-primary/10 text-primary md:inline-flex"
                  >
                    {ROLE_LABEL[session.role]}
                  </Badge>
                  <ChevronDown className="size-4 opacity-60" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="font-medium">{session.name}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {session.phone}
                  </span>
                  <Badge
                    variant="secondary"
                    className="mt-1 w-fit bg-primary/10 text-primary"
                  >
                    {ROLE_LABEL[session.role]}
                    {session.plan === "PREMIUM" && " · Premium"}
                  </Badge>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => goRoleHome(session.role)}
                  className="cursor-pointer gap-2"
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  {ROLE_LABEL[session.role]} kabineti
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setView("settings")}
                  className="cursor-pointer gap-2"
                >
                  <Settings className="size-4" aria-hidden="true" />
                  Sozlamalar
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setView("legal-consent")}
                  className="cursor-pointer gap-2"
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Rozilik matni
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Chiqish
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                aria-label="Menyu"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <span aria-hidden="true">🧬</span>
                  Milliy Genom
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobil navigatsiya">
                {NAV_LINKS.map((link) => (
                  <SheetClose asChild key={link.view}>
                    <Button
                      variant="ghost"
                      onClick={() => navClick(link.view)}
                      className="justify-start"
                    >
                      {link.label}
                    </Button>
                  </SheetClose>
                ))}
                <div className="my-2 h-px bg-border" />
                {session ? (
                  <>
                    <SheetClose asChild>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          goRoleHome(session.role);
                          setMobileOpen(false);
                        }}
                        className="justify-start gap-2"
                      >
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        {ROLE_LABEL[session.role]} kabineti
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setView("settings");
                          setMobileOpen(false);
                        }}
                        className="justify-start gap-2"
                      >
                        <Settings className="size-4" aria-hidden="true" />
                        Sozlamalar
                      </Button>
                    </SheetClose>
                    <Button
                      variant="ghost"
                      onClick={handleLogout}
                      className="justify-start gap-2 text-destructive hover:text-destructive"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      Chiqish
                    </Button>
                  </>
                ) : (
                  <SheetClose asChild>
                    <Button onClick={() => navClick("auth")} className="gap-2">
                      <LogIn className="size-4" aria-hidden="true" />
                      Kirish
                    </Button>
                  </SheetClose>
                )}
                <div className="my-2 h-px bg-border" />
                <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
                  <Globe className="size-3.5" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setLocale("uz")}
                    className={cn(
                      "rounded px-2 py-1",
                      locale === "uz"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    )}
                    aria-pressed={locale === "uz"}
                  >
                    O&apos;zbekcha
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("ru")}
                    className={cn(
                      "rounded px-2 py-1",
                      locale === "ru"
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    )}
                    aria-pressed={locale === "ru"}
                  >
                    Русский
                  </button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
