"use client";

import { useActionState } from "react";
import { createUser } from "@/lib/actions";
import { initialFormState } from "@/lib/form-state";
import { SubmitButton } from "@/components/SubmitButton";

export function UserForm() {
  const [state, action] = useActionState(createUser, initialFormState);

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {state.error}
        </div>
      )}

      <div>
        <label className="app-label" htmlFor="nome">Nome completo</label>
        <input id="nome" name="nome" required minLength={2} className="app-input" placeholder="Nome do integrante" />
        {state.fieldErrors.nome && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{state.fieldErrors.nome}</p>}
      </div>

      <div>
        <label className="app-label" htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" required className="app-input" placeholder="integrante@empresa.com" />
        {state.fieldErrors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{state.fieldErrors.email}</p>}
      </div>

      <div>
        <label className="app-label" htmlFor="senha">Senha inicial</label>
        <input id="senha" name="senha" type="password" required minLength={8} className="app-input" placeholder="Mínimo 8 caracteres" />
        {state.fieldErrors.senha && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{state.fieldErrors.senha}</p>}
      </div>

      <div>
        <label className="app-label" htmlFor="role">Perfil</label>
        <select id="role" name="role" defaultValue="user" className="app-input">
          <option value="user">Operador</option>
          <option value="admin">Administrador</option>
        </select>
      </div>

      <SubmitButton>Criar acesso</SubmitButton>
    </form>
  );
}
