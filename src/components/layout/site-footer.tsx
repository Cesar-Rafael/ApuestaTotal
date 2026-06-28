import { ShieldCheck } from "lucide-react";

import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo onDark />
          <p className="max-w-sm text-sm text-white/50">
            Demo técnica de un timeline de apuestas deportivas. Las apuestas y
            cuotas son simuladas y no representan dinero real.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm text-white/70">
          <ShieldCheck className="size-5 text-primary" />
          <span>
            Juega responsablemente.{" "}
            <span className="font-semibold text-white">+18</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
