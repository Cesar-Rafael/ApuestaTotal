"use client";

import { SessionProvider } from "next-auth/react";

import { BetSlipProvider } from "@/components/bet/bet-slip-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <BetSlipProvider>{children}</BetSlipProvider>
    </SessionProvider>
  );
}
