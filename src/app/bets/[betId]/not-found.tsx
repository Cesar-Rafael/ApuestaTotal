import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function BetNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-accent text-primary">
        <SearchX className="size-8" />
      </div>
      <h1 className="mt-5 text-2xl font-bold">Apuesta no encontrada</h1>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        No pudimos encontrar esta apuesta. Puede que el enlace sea incorrecto.
      </p>
      <Button asChild className="mt-6">
        <Link href="/profile">Volver a mi perfil</Link>
      </Button>
    </main>
  );
}
