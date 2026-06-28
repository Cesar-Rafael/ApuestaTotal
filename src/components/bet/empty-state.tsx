import Link from "next/link";
import { TicketX } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyState({
  title = "Aún no tienes apuestas",
  description = "Cuando registres una apuesta en el timeline, aparecerá aquí.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-accent text-primary">
        <TicketX className="size-8" />
      </div>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Explorar partidos</Link>
      </Button>
    </div>
  );
}
