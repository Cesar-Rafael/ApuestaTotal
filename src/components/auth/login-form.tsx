"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "motion/react";
import { LogIn, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO = { email: "demo@apuestatotal.pe", password: "demo123" };

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/profile";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, startTransition] = useTransition();

  async function authenticate(values: { email: string; password: string }) {
    const res = await signIn("credentials", { ...values, redirect: false });
    if (res?.error) {
      toast.error("No pudimos iniciar sesión", {
        description: "Verifica tu correo y contraseña (mín. 4 caracteres).",
      });
      return;
    }
    toast.success("¡Bienvenido!", { description: "Sesión iniciada." });
    router.push(callbackUrl);
    router.refresh();
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => authenticate({ email, password }));
  }

  function onDemo() {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    startTransition(() => authenticate(DEMO));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-xl"
    >
      <div className="mb-6 space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight">Inicia sesión</h1>
        <p className="text-sm text-muted-foreground">
          Accede para apostar y revisar tu perfil.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LogIn className="size-4" />
          )}
          Entrar
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        o
        <div className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={onDemo}
        disabled={pending}
      >
        <Sparkles className="size-4 text-primary" />
        Entrar con cuenta demo
      </Button>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Es una demo: cualquier correo válido con contraseña de 4+ caracteres
        funciona.
      </p>
    </motion.div>
  );
}
