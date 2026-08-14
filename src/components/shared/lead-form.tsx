"use client";
// Reusable lead capture form — used on landing, labs-b2b, corps-b2b
import * as React from "react";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Send, CheckCircle2 } from "lucide-react";

// Internal label (UI) → API value (lowercase per validation schema)
export type LeadType = "USER" | "LAB" | "CORP";
const LEAD_TYPE_TO_API: Record<LeadType, "user" | "lab" | "corp"> = {
  USER: "user",
  LAB: "lab",
  CORP: "corp",
};

const PHONE_RE = /^\+998\d{9}$/;

export function LeadForm({
  defaultType = "USER",
  compact = false,
  title,
  description,
}: {
  defaultType?: LeadType;
  compact?: boolean;
  title?: string;
  description?: string;
}) {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("+998");
  const [type, setType] = React.useState<LeadType>(defaultType);
  const [message, setMessage] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error("Ismni to'liq kiriting");
      return;
    }
    if (!PHONE_RE.test(phone)) {
      toast.error("Telefon formati: +998XXXXXXXXX (9 ta raqam)");
      return;
    }
    setLoading(true);
    try {
      await api.post("/api/leads", {
        name: trimmedName,
        phone,
        type: LEAD_TYPE_TO_API[type],
        message: message.trim() || undefined,
      });
      toast.success("So'rovingiz qabul qilindi! Tez orada bog'lanamiz.");
      setDone(true);
      setName("");
      setPhone("+998");
      setMessage("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "So'rov yuborilmadi";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  if (done && compact) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/60 dark:bg-emerald-950/40">
        <CheckCircle2 className="size-8 text-emerald-600" aria-hidden="true" />
        <p className="font-medium text-emerald-900 dark:text-emerald-200">
          Rahmat! So'rovingiz qabul qilindi.
        </p>
        <p className="text-sm text-emerald-800 dark:text-emerald-300">
          Tez orada bog'lanamiz.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => setDone(false)}
        >
          Yana so'rov yuborish
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="lead-name">Ism</Label>
        <Input
          id="lead-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ismingiz"
          autoComplete="name"
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="lead-phone">Telefon</Label>
        <Input
          id="lead-phone"
          value={phone}
          onChange={(e) => {
            const v = e.target.value;
            if (!v.startsWith("+998")) {
              setPhone("+998");
              return;
            }
            const rest = v.slice(4).replace(/\D/g, "").slice(0, 9);
            setPhone("+998" + rest);
          }}
          inputMode="tel"
          placeholder="+998 90 123 45 67"
          autoComplete="tel"
          required
        />
        <p className="text-xs text-muted-foreground">
          Format: +998 XXX XXX XXX
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="lead-type">So'rov turi</Label>
        <Select
          value={type}
          onValueChange={(v) => setType(v as LeadType)}
        >
          <SelectTrigger id="lead-type" className="w-full">
            <SelectValue placeholder="Tanlang" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USER">Foydalanuvchi — tahlil tushuntirish</SelectItem>
            <SelectItem value="LAB">Laboratoriya — hamkorlik</SelectItem>
            <SelectItem value="CORP">Korxona — xodimlar salomatligi</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="lead-message">Xabar (ixtiyoriy)</Label>
        <Textarea
          id="lead-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Qisqacha savol yoki izoh..."
          rows={3}
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full gap-2">
        {loading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="size-4" aria-hidden="true" />
        )}
        {loading ? "Yuborilmoqda..." : "Yuborish"}
      </Button>
      {title && description && !compact && (
        <p className="text-center text-xs text-muted-foreground">
          Ma&apos;lumotlaringiz O&apos;zbekiston hududida saqlanadi va
          uchinchi shaxslarga uzatilmaydi.
        </p>
      )}
    </form>
  );
}

