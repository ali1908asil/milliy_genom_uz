"use client";
// Auth view — OTP phone login + demo accounts + (mock) Telegram
import * as React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { api } from "@/lib/api-client";
import type { SessionUser } from "@/lib/types";
import { DEMO_ACCOUNTS } from "@/lib/config";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Phone,
  Send,
  ShieldCheck,
  ChevronDown,
  FlaskConical,
  MessageCircle,
} from "lucide-react";

const PHONE_RE = /^\+998\d{9}$/;

interface SendOtpResp {
  ok: boolean;
  mock: boolean;
  mockCode?: string;
  message?: string;
}
interface VerifyOtpResp {
  session: SessionUser;
}
interface DemoLoginResp {
  session: SessionUser;
}

export default function AuthView() {
  const { setSession, setView, goRoleHome } = useApp();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [phone, setPhone] = React.useState("+998");
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [mockCode, setMockCode] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);
  const [demoOpen, setDemoOpen] = React.useState(false);

  const phoneValid = PHONE_RE.test(phone);

  function applySessionThenRoute(s: SessionUser) {
    setSession(s);
    // Consent gate only applies to USER role (patients accessing their own health data).
    // Staff roles (DOCTOR/LAB/CORP/ADMIN) access operational/anonymized data — no personal consent needed.
    if (s.role === "USER" && !s.hasConsent) {
      setView("consent");
    } else {
      goRoleHome(s.role);
    }
  }

  async function sendOtp() {
    if (!phoneValid) {
      toast.error("Telefon formati: +998XXXXXXXXX (9 ta raqam)");
      return;
    }
    setSending(true);
    try {
      const res = await api.post<SendOtpResp>("/api/auth/otp/send", { phone });
      if (res.mock && res.mockCode) {
        setMockCode(res.mockCode);
        toast.info(`🧪 MOCK SMS: kod — ${res.mockCode}`);
      } else {
        toast.success("SMS kod yuborildi");
        setMockCode(null);
      }
      setStep(2);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Kod yuborilmadi");
    } finally {
      setSending(false);
    }
  }

  async function verifyOtp() {
    if (code.length !== 6) {
      toast.error("6 xonali kodni kiriting");
      return;
    }
    setVerifying(true);
    try {
      const res = await api.post<VerifyOtpResp>("/api/auth/otp/verify", {
        phone,
        code,
        name: name.trim() || undefined,
      });
      toast.success("Xush kelibsiz!");
      applySessionThenRoute(res.session);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Kod noto'g'ri");
    } finally {
      setVerifying(false);
    }
  }

  async function demoLogin(phone: string, label: string) {
    try {
      const res = await api.post<DemoLoginResp>("/api/auth/demo-login", {
        phone,
      });
      toast.success(`${label} sifatida kirdingiz`);
      applySessionThenRoute(res.session);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Demo kirish amalga oshmadi");
    }
  }

  function telegramLogin() {
    // MOCK: just inform user
    toast.info("Telegram kirish (tez orada) — demo user bilan kiring");
  }

  const demoList: { label: string; phone: string; emoji: string }[] = [
    { label: "Admin demo", phone: DEMO_ACCOUNTS.admin, emoji: "🛡️" },
    { label: "Doktor demo", phone: DEMO_ACCOUNTS.doctor, emoji: "👨‍⚕️" },
    { label: "Lab demo", phone: DEMO_ACCOUNTS.lab, emoji: "🧪" },
    { label: "Corp demo", phone: DEMO_ACCOUNTS.corp, emoji: "🏢" },
    { label: "User1 demo", phone: DEMO_ACCOUNTS.user1, emoji: "👤" },
    { label: "User2 demo", phone: DEMO_ACCOUNTS.user2, emoji: "👥" },
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      {/* Teal tinted bg */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/8 via-teal-50/40 to-emerald-50/30 dark:from-primary/15 dark:via-teal-950/30 dark:to-emerald-950/20" />
      <div className="absolute inset-0 -z-10 bg-grid-teal opacity-50" />

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-primary/20 shadow-lg">
            <CardHeader className="space-y-2 text-center">
              <button
                type="button"
                onClick={() => setView("landing")}
                className="absolute left-4 top-4 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Bosh sahifaga"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Bosh sahifa
              </button>
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-3xl">
                🧬
              </div>
              <CardTitle className="text-2xl">
                Kirish yoki ro&apos;yxatdan o&apos;tish
              </CardTitle>
              <CardDescription>
                Telefon raqamingizga SMS kod yuboramiz
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Step indicator */}
              <div className="flex items-center justify-center gap-2 text-xs">
                <Badge
                  variant={step === 1 ? "default" : "secondary"}
                  className="gap-1"
                >
                  1. Telefon
                </Badge>
                <div className="h-px w-6 bg-border" aria-hidden="true" />
                <Badge
                  variant={step === 2 ? "default" : "secondary"}
                  className="gap-1"
                >
                  2. Tasdiqlash
                </Badge>
              </div>

              {step === 1 ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="auth-phone">Telefon raqam</Label>
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="auth-phone"
                        value={phone}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (!v.startsWith("+998")) {
                            setPhone("+998");
                            return;
                          }
                          const rest = v
                            .slice(4)
                            .replace(/\D/g, "")
                            .slice(0, 9);
                          setPhone("+998" + rest);
                        }}
                        inputMode="tel"
                        placeholder="+998 90 123 45 67"
                        className="pl-9"
                        autoComplete="tel"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Format: +998 XXX XXX XXX
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="auth-name">Ism (ixtiyoriy)</Label>
                    <Input
                      id="auth-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ismingiz"
                      autoComplete="name"
                    />
                  </div>

                  <Button
                    onClick={sendOtp}
                    disabled={!phoneValid || sending}
                    className="w-full gap-2"
                  >
                    {sending ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="size-4" aria-hidden="true" />
                    )}
                    {sending ? "Yuborilmoqda..." : "Kod yuborish"}
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">
                        yoki
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    onClick={telegramLogin}
                    className="w-full gap-2"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Telegram orqali kirish
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="auth-otp">Tasdiqlash kodi</Label>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{phone}</span>{" "}
                      raqamiga yuborilgan 6 xonali kodni kiriting.
                    </p>
                    <InputOTP
                      id="auth-otp"
                      maxLength={6}
                      value={code}
                      onChange={(v) => setCode(v)}
                      containerClassName="justify-center"
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} className="size-10" />
                        <InputOTPSlot index={1} className="size-10" />
                        <InputOTPSlot index={2} className="size-10" />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup>
                        <InputOTPSlot index={3} className="size-10" />
                        <InputOTPSlot index={4} className="size-10" />
                        <InputOTPSlot index={5} className="size-10" />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>

                  {mockCode && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                      <FlaskConical
                        className="mr-1 inline size-3.5"
                        aria-hidden="true"
                      />
                      🧪 MOCK SMS: kod —{" "}
                      <span className="font-mono font-bold">{mockCode}</span>
                    </div>
                  )}

                  <Button
                    onClick={verifyOtp}
                    disabled={code.length !== 6 || verifying}
                    className="w-full gap-2"
                  >
                    {verifying ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <ShieldCheck className="size-4" aria-hidden="true" />
                    )}
                    {verifying ? "Tasdiqlanmoqda..." : "Tasdiqlash"}
                  </Button>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setCode("");
                        setMockCode(null);
                      }}
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      Raqamni o&apos;zgartirish
                    </button>
                    <button
                      type="button"
                      onClick={sendOtp}
                      disabled={sending}
                      className="text-primary hover:underline disabled:opacity-50"
                    >
                      Qayta yuborish
                    </button>
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              {/* Trust line */}
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Rozilik majburiy · Ma&apos;lumot UZ da saqlanadi
              </p>

              {/* Demo logins */}
              <Collapsible
                open={demoOpen}
                onOpenChange={setDemoOpen}
                className="w-full"
              >
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="w-full gap-1">
                    <ChevronDown
                      className={`size-3.5 transition-transform ${demoOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                    Demo akkauntlar (test)
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-2">
                  <p className="text-center text-xs text-muted-foreground">
                    Demo uchun tayyor akkauntlar — to&apos;ldirilgan ma&apos;lumotlar
                    bilan.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {demoList.map((d) => (
                      <Button
                        key={d.label}
                        variant="outline"
                        size="sm"
                        onClick={() => demoLogin(d.phone, d.label)}
                        className="justify-start gap-1.5 text-xs"
                      >
                        <span aria-hidden="true">{d.emoji}</span>
                        {d.label}
                      </Button>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </CardFooter>
          </Card>
        </motion.div>

        <p className="mt-6 flex items-center justify-center gap-1 text-center text-xs text-muted-foreground">
          Kirish orqali siz{" "}
          <button
            onClick={() => setView("legal-oferta")}
            className="text-primary hover:underline"
          >
            Ommaviy oferta
          </button>{" "}
          va{" "}
          <button
            onClick={() => setView("legal-privacy")}
            className="text-primary hover:underline"
          >
            Maxfiylik siyosatiga
          </button>{" "}
          rozilik bildirasiz.
          <ArrowRight className="size-3" aria-hidden="true" />
        </p>
      </div>
    </div>
  );
}
