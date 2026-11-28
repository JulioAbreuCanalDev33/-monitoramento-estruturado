import Link from "next/link";
import { AlertTriangle, ArrowRight, ClipboardList, Route, ShieldCheck, Users } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { ENTITIES } from "@/lib/entities";
import { formatDateTime, shortText } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

const cards = [
  { slug: "clientes", label: "Clientes", icon: Users, tone: "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300" },
  { slug: "agentes", label: "Agentes", icon: ShieldCheck, tone: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300" },
  { slug: "atendimentos", label: "Atendimentos", icon: ClipboardList, tone: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300" },
  { slug: "rondas", label: "Rondas", icon: Route, tone: "bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300" },
  { slug: "ocorrencias", label: "Ocorrências", icon: AlertTriangle, tone: "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300" },
  { slug: "vigilancias", label: "Vigilâncias", icon: ShieldCheck, tone: "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300" },
];

export default async function DashboardPage() {
  const session = await requireSession();
  const supabase = await createClient();

  const counts = await Promise.all(
    ENTITIES.map(async (entity) => {
      const { count } = await supabase
        .from(entity.table)
        .select("id", { count: "exact", head: true })
        .eq("organization_id", session.organizationId);
      return { slug: entity.slug, count: count ?? 0 };
    }),
  );
  const countMap = Object.fromEntries(counts.map((item) => [item.slug, item.count]));

  const [{ data: atendimentos }, { data: ocorrencias }] = await Promise.all([
    supabase
      .from("atendimentos")
      .select("id, descricao, status, data_hora")
      .eq("organization_id", session.organizationId)
      .order("data_hora", { ascending: false })
      .limit(5),
    supabase
      .from("ocorrencias")
      .select("id, descricao, status, data_hora")
      .eq("organization_id", session.organizationId)
      .order("data_hora", { ascending: false })
      .limit(5),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Painel administrativo</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Visão geral das operações da sua organização.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.slug} href={`/${card.slug}`} className="app-card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{countMap[card.slug] ?? 0}</span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{card.label}</span>
                <ArrowRight className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden />
              </div>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RecentList
          title="Últimos atendimentos"
          href="/atendimentos"
          rows={(atendimentos ?? []).map((item) => ({
            id: item.id,
            primary: shortText(item.descricao),
            status: item.status,
            date: item.data_hora,
          }))}
        />
        <RecentList
          title="Últimas ocorrências"
          href="/ocorrencias"
          rows={(ocorrencias ?? []).map((item) => ({
            id: item.id,
            primary: shortText(item.descricao),
            status: item.status,
            date: item.data_hora,
          }))}
        />
      </section>
    </div>
  );
}

function RecentList({
  title,
  href,
  rows,
}: {
  title: string;
  href: string;
  rows: { id: string; primary: string; status: string | null; date: string | null }[];
}) {
  return (
    <div className="app-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        <Link href={href} className="text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline">
          Ver todos
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">Nenhum registro ainda.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-4 px-5 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm text-slate-800 dark:text-slate-200">{row.primary}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{formatDateTime(row.date)}</p>
              </div>
              <span className="badge shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">{row.status ?? "—"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
