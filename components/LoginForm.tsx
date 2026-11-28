"use client";

import { useActionState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { loginAction } from "@/lib/auth-actions";
import { initialFormState } from "@/lib/form-state";

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, action, pending] = useActionState(loginAction, initialFormState);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="redirect" value={redirectTo} />

      {state.error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {state.error}
        </div>
      )}

      <div>
        <label className="app-label" htmlFor="email">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="app-input"
          placeholder="voce@empresa.com"
        />
      </div>

      <div>
        <label className="app-label" htmlFor="senha">Senha</label>
        <input
          id="senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          required
          className="app-input"
          placeholder="Sua senha"
        />
      </div>

      <button type="submit" disabled={pending} className="app-btn-primary w-full">
        <LockKeyhole className="h-4 w-4" aria-hidden />
        {pending ? "Entrando..." : "Entrar no painel"}
      </button>

      <p className="flex items-center justify-center gap-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="h-4 w-4" aria-hidden />
        Acesso restrito à equipe autorizada
      </p>
    </form>
  );
}
