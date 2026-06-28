"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, Layers, Loader2, Trash2, TrendingUp, X } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { formatMoney, PICK_SLOT, pickLabel } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  oddOf,
  useBetSlip,
  type BetMode,
} from "@/components/bet/bet-slip-context";

const STAKE_CHIPS = [10, 20, 50, 100];
const DEFAULT_STAKE = 20;

/** Amount field — currency-prefixed numeric input. */
function StakeInput({
  value,
  onChange,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center rounded-lg border border-border bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30",
        className,
      )}
    >
      <span className="pl-2.5 text-xs font-semibold text-muted-foreground">
        PEN
      </span>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step={1}
        value={value === 0 ? "" : value}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(Number.isFinite(n) && n >= 0 ? n : 0);
        }}
        placeholder="0"
        className="w-full bg-transparent px-2 py-1.5 text-right text-sm font-bold tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
    </div>
  );
}

export function BetSlipContent({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const { status } = useSession();
  const { selections, mode, setMode, remove, clear, combinedOdd } =
    useBetSlip();

  // Per-selection stake (Simple) keyed by matchId, and a single combined stake.
  const [stakes, setStakes] = useState<Record<string, number>>({});
  const [combinedStake, setCombinedStake] = useState(DEFAULT_STAKE);
  const [pending, setPending] = useState(false);

  const count = selections.length;
  const canCombine = count >= 2;
  const effectiveMode: BetMode = canCombine ? mode : "SINGLE";

  const stakeOf = (matchId: string) => stakes[matchId] ?? DEFAULT_STAKE;
  const setStake = (matchId: string, value: number) =>
    setStakes((prev) => ({ ...prev, [matchId]: value }));

  const singleTotalStake = selections.reduce(
    (sum, s) => sum + stakeOf(s.match.id),
    0,
  );
  const singleTotalReturn = selections.reduce(
    (sum, s) => sum + oddOf(s.match, s.pick) * stakeOf(s.match.id),
    0,
  );

  const totalStake =
    effectiveMode === "COMBINED" ? combinedStake : singleTotalStake;
  const potential =
    effectiveMode === "COMBINED"
      ? combinedOdd * combinedStake
      : singleTotalReturn;

  const invalidStake =
    effectiveMode === "COMBINED"
      ? combinedStake <= 0
      : selections.some((s) => stakeOf(s.match.id) <= 0);

  async function confirm() {
    if (count === 0 || invalidStake) return;

    if (status !== "authenticated") {
      toast.info("Inicia sesión para apostar", {
        description: "Te llevamos al inicio de sesión.",
      });
      router.push("/login?callbackUrl=/");
      return;
    }

    setPending(true);
    try {
      if (effectiveMode === "COMBINED") {
        const res = await fetch("/api/bets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            legs: selections.map((s) => ({
              matchId: s.match.id,
              pick: s.pick,
            })),
            stake: combinedStake,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "No se pudo registrar la apuesta");
        }
        toast.success("¡Combinada registrada!", {
          description: `${count} selecciones · cuota ${combinedOdd.toFixed(
            2,
          )} → posible ${formatMoney(combinedOdd * combinedStake)}`,
          action: {
            label: "Ver perfil",
            onClick: () => router.push("/profile"),
          },
        });
      } else {
        // Place each selection as its own simple bet with its own stake.
        const results = await Promise.all(
          selections.map((s) =>
            fetch("/api/bets", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                matchId: s.match.id,
                pick: s.pick,
                stake: stakeOf(s.match.id),
              }),
            }),
          ),
        );
        const failed = results.filter((r) => !r.ok).length;
        if (failed === results.length) {
          throw new Error("No se pudo registrar la apuesta");
        }
        toast.success(
          count === 1 ? "¡Apuesta registrada!" : `¡${count} apuestas registradas!`,
          {
            description:
              failed > 0
                ? `${count - failed} ok · ${failed} con error`
                : `Total apostado ${formatMoney(singleTotalStake)}`,
            action: {
              label: "Ver perfil",
              onClick: () => router.push("/profile"),
            },
          },
        );
      }

      clear();
      router.refresh();
    } catch (err) {
      toast.error("Error al apostar", {
        description: err instanceof Error ? err.message : "Intenta de nuevo.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex min-w-6 items-center justify-center rounded-md bg-primary px-1.5 text-xs font-bold text-primary-foreground">
            {count}
          </span>
          <span className="text-sm font-bold uppercase tracking-wider">
            Cupón
          </span>
        </div>
        <div className="flex items-center gap-1">
          {count > 0 && (
            <button
              type="button"
              onClick={clear}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Trash2 className="size-3.5" /> Limpiar
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar cupón"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode tabs */}
      {canCombine && (
        <div className="grid grid-cols-2 gap-1 border-b border-border p-2">
          {(["SINGLE", "COMBINED"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "rounded-md py-1.5 text-xs font-semibold transition-colors",
                effectiveMode === m
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m === "SINGLE" ? "Simple" : "Múltiple"}
            </button>
          ))}
        </div>
      )}

      {/* Selections */}
      <div className="flex-1 overflow-y-auto p-3">
        {count === 0 ? (
          <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <Layers className="size-7 opacity-40" />
            <p>Selecciona 1, X o 2 en un partido para empezar.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {selections.map((s) => {
              const odd = oddOf(s.match, s.pick);
              return (
                <li
                  key={s.match.id}
                  className="rounded-lg border border-border bg-secondary/40 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs text-muted-foreground">
                        {s.match.homeTeam.name} vs {s.match.awayTeam.name}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                        <span className="inline-flex size-5 items-center justify-center rounded bg-primary text-[11px] font-bold text-primary-foreground">
                          {PICK_SLOT[s.pick]}
                        </span>
                        {pickLabel(
                          s.pick,
                          s.match.homeTeam.name,
                          s.match.awayTeam.name,
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold tabular-nums">
                        {odd.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(s.match.id)}
                        aria-label="Quitar selección"
                        className="flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-lost"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Per-selection stake (Simple mode only) */}
                  {effectiveMode === "SINGLE" && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <TrendingUp className="size-3.5 text-won" />
                        {formatMoney(odd * stakeOf(s.match.id))}
                      </span>
                      <StakeInput
                        value={stakeOf(s.match.id)}
                        onChange={(v) => setStake(s.match.id, v)}
                        className="w-28"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer */}
      {count > 0 && (
        <div className="space-y-3 border-t border-border p-4">
          {effectiveMode === "COMBINED" ? (
            <>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Monto de la combinada
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <StakeInput
                    value={combinedStake}
                    onChange={setCombinedStake}
                    className="flex-1"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {STAKE_CHIPS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCombinedStake(value)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition-colors",
                        combinedStake === value
                          ? "bg-ink text-ink-foreground"
                          : "bg-secondary text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {formatMoney(value)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-secondary/40 px-3 py-2 text-sm">
                <span className="text-muted-foreground">Cuota combinada</span>
                <span className="font-bold tabular-nums text-primary">
                  {combinedOdd.toFixed(2)}
                </span>
              </div>
            </>
          ) : (
            count > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Aplicar a todas:
                </span>
                {STAKE_CHIPS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setStakes(
                        Object.fromEntries(
                          selections.map((s) => [s.match.id, value]),
                        ),
                      )
                    }
                    className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold tabular-nums text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {formatMoney(value)}
                  </button>
                ))}
              </div>
            )
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Apuesta total</span>
            <span className="font-semibold tabular-nums">
              {formatMoney(totalStake)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-secondary/40 px-3 py-2.5 text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <TrendingUp className="size-4 text-won" /> Retorno posible
            </span>
            <span className="font-bold tabular-nums text-won">
              {formatMoney(potential)}
            </span>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={confirm}
            disabled={pending || invalidStake}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            Realizar apuesta · {formatMoney(totalStake)}
          </Button>
        </div>
      )}
    </div>
  );
}
