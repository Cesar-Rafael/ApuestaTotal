"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import type { BetStatus, BetWithMatch } from "@/types";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BetCard } from "@/components/bet/bet-card";
import { EmptyState } from "@/components/bet/empty-state";

type Filter = "ALL" | BetStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "PENDING", label: "Pendientes" },
  { value: "WON", label: "Ganadas" },
  { value: "LOST", label: "Perdidas" },
];

export function ProfileBets({ bets }: { bets: BetWithMatch[] }) {
  const [filter, setFilter] = useState<Filter>("ALL");

  const counts: Record<Filter, number> = {
    ALL: bets.length,
    PENDING: bets.filter((b) => b.status === "PENDING").length,
    WON: bets.filter((b) => b.status === "WON").length,
    LOST: bets.filter((b) => b.status === "LOST").length,
  };

  const visible =
    filter === "ALL" ? bets : bets.filter((b) => b.status === filter);

  return (
    <Tabs
      value={filter}
      onValueChange={(v) => setFilter(v as Filter)}
      className="space-y-5"
    >
      <TabsList className="w-full justify-start overflow-x-auto no-scrollbar sm:w-auto">
        {FILTERS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
            <span className="ml-1 rounded-full bg-border px-1.5 text-[10px] font-bold tabular-nums text-muted-foreground data-[state=active]:bg-primary/15">
              {counts[value]}
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {visible.length === 0 ? (
        <EmptyState
          title="Sin apuestas en este filtro"
          description="Prueba con otra pestaña o registra una nueva apuesta."
        />
      ) : (
        <motion.div layout className="grid gap-3 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visible.map((bet) => (
              <motion.div
                key={bet.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                <BetCard bet={bet} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </Tabs>
  );
}
