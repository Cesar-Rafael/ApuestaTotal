import { Suspense } from "react";
import { Flame } from "lucide-react";

import { TimelineSection } from "@/components/timeline/timeline-section";
import { TimelineSkeleton } from "@/components/timeline/timeline-skeleton";
import { BetSlipShell } from "@/components/bet/bet-slip-shell";

export default function HomePage() {
  return (
    <main className="flex-1">
      <BetSlipShell>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 bg-ink text-ink-foreground">
        <div className="bg-grid absolute inset-0 opacity-[0.18]" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">
            <Flame className="size-3.5" /> En vivo hoy
          </span>
          <h1 className="mt-4 max-w-2xl text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
            Las apuestas del día,{" "}
            <span className="text-primary">hora por hora</span>
          </h1>
          <p className="mt-3 max-w-xl text-balance text-sm text-white/60 sm:text-base">
            Explora el timeline de partidos, elige 1, X o 2 y registra tu
            apuesta simulada en segundos.
          </p>
        </div>
      </section>

      {/* Timeline */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<TimelineSkeleton />}>
          <TimelineSection />
        </Suspense>
      </div>
      </BetSlipShell>
    </main>
  );
}
