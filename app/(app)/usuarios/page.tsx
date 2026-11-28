import { CheckCircle2, UserCog } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { UserForm } from "@/components/UserForm";
import { UserTable } from "@/components/UserTable";

type Props = {
  searchParams: Promise<{ sucesso?: string; erro?: string }>;
};

const MENSAGENS: Record<string, string> = {
  criado: "Acesso criado com sucesso.",
  atualizado: "Acesso atualizado com sucesso.",
  excluido: "Acesso excluído com sucesso.",
  erro: "Não foi possível concluir a operação.",
  "proprio-acesso": "Você não pode alterar ou excluir o seu próprio acesso por aqui.",
};

export default async function UsuariosPage({ searchParams }: Props) {
  const session = await requireAdmin();
  const feedback = await searchParams;
  const admin = createAdminClient();

  const [{ data: profiles }, { data: authUsers }] = await Promise.all([
    admin
      .from("profiles")
      .select("id, nome, role, ativo, created_at")
      .eq("organization_id", session.organizationId)
      .order("nome", { ascending: true }),
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);

  const emails = new Map(
    (authUsers?.users ?? []).map((user) => [user.id, user.email ?? "—"]),
  );

  const usuarios = (profiles ?? []).map((profile) => ({
    id: profile.id,
    nome: profile.nome,
    email: emails.get(profile.id) ?? "—",
    role: profile.role as "admin" | "user",
    ativo: profile.ativo,
    criado_em: profile.created_at,
  }));

  const mensagem = feedback.sucesso ? MENSAGENS[feedback.sucesso] : undefined;
  const erro = feedback.erro ? MENSAGENS[feedback.erro] : undefined;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Usuários</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Gerencie quem pode acessar o painel da sua organização.
        </p>
      </div>

      {(mensagem || erro) && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            erro
              ? "border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
              : "border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {!erro && <CheckCircle2 className="h-4 w-4" aria-hidden />}
          {erro ?? mensagem}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="app-card p-5 lg:col-span-1">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300">
              <UserCog className="h-4 w-4" aria-hidden />
            </span>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Novo integrante</h2>
          </div>
          <UserForm />
        </div>

        <div className="lg:col-span-2">
          <UserTable usuarios={usuarios} currentUserId={session.userId} />
        </div>
      </div>
    </div>
  );
}
