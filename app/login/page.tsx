import { Radar } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { safeRedirect } from "@/lib/auth";

type Props = {
  searchParams: Promise<{ redirect?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-950 via-sky-800 to-slate-900 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <Radar className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold">Monitoramento Estruturado</h1>
          <p className="mt-1 text-sm text-sky-100">Painel administrativo</p>
        </div>

        <div className="app-card p-6 sm:p-8">
          <h2 className="mb-1 text-lg font-semibold text-slate-900 dark:text-slate-100">Bem-vindo de volta</h2>
          <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Use as credenciais fornecidas pelo administrador.</p>
          <LoginForm redirectTo={redirectTo} />
        </div>

        <p className="mt-6 text-center text-xs text-sky-200/70">
          Sistema protegido por autenticação e controle de acesso.
        </p>
      </div>
    </main>
  );
}
