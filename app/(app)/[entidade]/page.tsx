import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Plus, Search } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { ENTITY_MAP } from "@/lib/entities";
import { EntityTable } from "@/components/EntityTable";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ entidade: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string; sucesso?: string }>;
};

const PAGE_SIZE = 20;

export default async function EntityListPage({ params, searchParams }: Props) {
  const { entidade } = await params;
  const filters = await searchParams;
  const entity = ENTITY_MAP[entidade];
  if (!entity) notFound();

  const session = await requireSession();
  const supabase = await createClient();

  const page = Math.max(1, Number(filters.page) || 1);
  const q = (filters.q ?? "").trim();
  const safeQuery = q.replace(/[%,()\\]/g, " ").trim();

  let query = supabase
    .from(entity.table)
    .select("*", { count: "exact" })
    .eq("organization_id", session.organizationId);

  if (safeQuery) {
    const orParts = entity.searchFields.map((field) => `${field}.ilike.%${safeQuery}%`);
    query = query.or(orParts.join(","));
  }

  if (filters.status && entity.statusField) {
    query = query.eq(entity.statusField, filters.status);
  }

  const ascending = ["nome", "nome_empresa"].includes(entity.defaultSort);
  const { data, count, error } = await query
    .order(entity.defaultSort, { ascending })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (error) console.error("list", entity.slug, error.message);

  const rows = (data ?? []) as Record<string, unknown>[];
  const labels: Record<string, Record<string, string>> = {};

  for (const field of entity.fields) {
    if (!field.relation || !field.list) continue;
    const ids = [...new Set(rows.map((row) => String(row[field.name])).filter((id) => id && id !== "null"))];
    if (ids.length === 0) {
      labels[field.name] = {};
      continue;
    }
    const { data: related } = await supabase
      .from(field.relation.table)
      .select("*")
      .eq("organization_id", session.organizationId)
      .in("id", ids);
    labels[field.name] = Object.fromEntries(
      (related ?? []).map((row) => {
        const values = row as Record<string, unknown>;
        return [
          String(values.id),
          String(values[field.relation!.labelField] ?? "—"),
        ];
      }),
    );
  }

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const statusField = entity.fields.find((field) => field.name === entity.statusField);
  const baseParams = new URLSearchParams();
  if (q) baseParams.set("q", q);
  if (filters.status) baseParams.set("status", filters.status);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{entity.title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{count ?? 0} registro(s) encontrado(s).</p>
        </div>
        <Link href={`/${entity.slug}/novo`} className="app-btn-primary">
          <Plus className="h-4 w-4" aria-hidden />
          Novo {entity.singular.toLowerCase()}
        </Link>
      </div>

      {filters.sucesso && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          {filters.sucesso === "excluido" && "Registro excluído com sucesso."}
          {filters.sucesso === "criado" && "Registro cadastrado com sucesso."}
          {filters.sucesso === "erro" && "Não foi possível excluir o registro."}
        </div>
      )}

      <form method="get" className="app-card flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="app-label" htmlFor="busca">Buscar</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
            <input id="busca" name="q" defaultValue={q} className="app-input !pl-9" placeholder="Digite um termo" />
          </div>
        </div>
        {statusField?.options && (
          <div className="sm:w-56">
            <label className="app-label" htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={filters.status ?? ""} className="app-input">
              <option value="">Todos</option>
              {statusField.options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" className="app-btn-soft">Filtrar</button>
        {(q || filters.status) && (
          <Link href={`/${entity.slug}`} className="app-btn-soft">Limpar</Link>
        )}
      </form>

      <EntityTable entity={entity} rows={rows} role={session.role} labels={labels} />

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Paginação">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((item) => {
            const params = new URLSearchParams(baseParams);
            params.set("page", String(item));
            return (
              <Link
                key={item}
                href={`/${entity.slug}?${params.toString()}`}
                className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold ${
                  item === page ? "bg-sky-700 text-white" : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {item}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
