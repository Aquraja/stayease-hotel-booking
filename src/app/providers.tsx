"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { PageTransition } from "@/components/common/PageTransition";

export function AppProviders({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SessionProvider>
      <PageTransition>{children}</PageTransition>
      <Toaster position="top-right" richColors />
    </SessionProvider>
  );
}
