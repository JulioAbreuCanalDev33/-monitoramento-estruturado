import Link from "next/link";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";
import { ENTITIES } from "@/lib/entities";

export function Topbar({ nome, email, role }: { nome: string; email: string; role: "admin" | "user" }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">Olá, {nome}</p>
          <p className="truncate text-xs text-slate-500">{email}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="badge hidden bg-slate-100 text-slate-600 sm:inline-flex">
            {role === "admin" ? "Administrador" : "Operador"}
          </span>
          <form action={logoutAction}>
            <button type="submit" className="app-btn-soft !px-3" title="Sair">
              <LogOut className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </form>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden" aria-label="Navegação mobile">
        <Link href="/dashboard" className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
          Painel
        </Link>
        {ENTITIES.map((entity) => (
          <Link
            key={entity.slug}
            href={`/${entity.slug}`}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            {entity.title}
          </Link>
        ))}
        <Link href="/relatorios" className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
          Relatórios
        </Link>
        {role === "admin" && (
          <Link href="/usuarios" className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
            Usuários
          </Link>
        )}
      </nav>
    </header>
  );
}
