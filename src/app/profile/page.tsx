import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { getBetStats, getBetsWithMatch } from "@/lib/data";
import { StatsOverview } from "@/components/profile/stats-overview";
import { ProfileBets } from "@/components/profile/profile-bets";
import { EmptyState } from "@/components/bet/empty-state";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/profile");

  const bets = getBetsWithMatch();
  const stats = getBetStats(bets);
  const firstName = session.user.name?.split(" ")[0] ?? "apostador";

  return (
    <main className="flex-1">
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <p className="text-sm text-muted-foreground">Hola de nuevo,</p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Este es el resumen de tu actividad y todas tus apuestas.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        {bets.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <StatsOverview stats={stats} />
            <section className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight">Mis apuestas</h2>
              <ProfileBets bets={bets} />
            </section>
          </>
        )}
      </div>
    </main>
  );
}
