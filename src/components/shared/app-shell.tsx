"use client";
// App shell wrapper — header + main + footer, boots session on mount
import * as React from "react";
import { useApp } from "@/lib/store";
import { bootstrapSession } from "@/lib/api-client";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { Skeleton } from "@/components/ui/skeleton";

export function AppShell({ children }: { children: React.ReactNode }) {
  const bootstrapped = useApp((s) => s.bootstrapped);

  React.useEffect(() => {
    if (!bootstrapped) {
      void bootstrapSession();
    }
  }, [bootstrapped]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {bootstrapped ? (
          children
        ) : (
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-3">
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
