import type { BetStatus, Pick } from "@/types";

const TZ = "America/Lima";

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TZ,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TZ,
  }).format(new Date(iso));
}

/** Hour bucket key like "18:00" used to group the timeline. */
export function hourBucket(iso: string): string {
  const h = new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    hour12: false,
    timeZone: TZ,
  }).format(new Date(iso));
  return `${h.padStart(2, "0")}:00`;
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(value);
}

/** Label shown on the 1X2 selector. */
export const PICK_SLOT: Record<Pick, "1" | "X" | "2"> = {
  HOME: "1",
  DRAW: "X",
  AWAY: "2",
};

export function pickLabel(pick: Pick, home: string, away: string): string {
  if (pick === "HOME") return home;
  if (pick === "AWAY") return away;
  return "Empate";
}

export const STATUS_LABEL: Record<BetStatus, string> = {
  PENDING: "Pendiente",
  WON: "Ganada",
  LOST: "Perdida",
};
