"use client";
// Legal — full consent text article
import * as React from "react";
import { useApp } from "@/lib/store";
import { CONSENT_TEXT_UZ, CONSENT_VERSION } from "@/lib/config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ShieldCheck, ArrowLeft, FileText } from "lucide-react";

export default function LegalConsentView() {
  const setView = useApp((s) => s.setView);
  const [text, setText] = React.useState<string>(CONSENT_TEXT_UZ);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/consent/text");
        if (res.ok) {
          const data = await res.json();
          if (mounted && data?.textUz) setText(data.textUz);
        }
      } catch {
        // keep local fallback
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setView("landing")}
        className="mb-4 gap-1"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Bosh sahifa
      </Button>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Rozilik matni
                </h1>
                <p className="text-sm text-muted-foreground">
                  Sog&apos;liq ma&apos;lumotini qayta ishlashga rozilik
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="gap-1">
              <FileText className="size-3" aria-hidden="true" />
              Versiya: {CONSENT_VERSION}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none pt-6 dark:prose-invert">
          {loading ? (
            <div className="space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            </div>
          ) : (
            <pre className="whitespace-pre-line font-sans text-sm leading-relaxed text-foreground/90">
              {text}
            </pre>
          )}

          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-medium">Huquqiy asos</p>
            <p className="mt-1">
              O&apos;zbekiston Respublikasining &quot;Shaxsiy ma&apos;lumotlar
              to&apos;g&apos;risida&quot;gi qonuni (ZRU-547) va VM-570 qaroriga
              muvofiq.
            </p>
          </div>
        </CardContent>
      </Card>
    </article>
  );
}
