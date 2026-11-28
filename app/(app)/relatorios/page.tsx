import { FileBarChart, FileSpreadsheet, FileText } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { ENTITIES } from "@/lib/entities";

function hoje() {
  return new Date().toISOString().slice(0, 10);
}

function haTrintaDias() {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().slice(0, 10);
}

export default async function RelatoriosPage() {
  await requireSession();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Relatórios</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Exporte os dados da sua organização em PDF ou Excel, com filtros de período e status.
        </p>
      </div>

      <section className="app-card p-5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300">
            <FileBarChart className="h-4 w-4" aria-hidden />
          </span>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Período padrão</h2>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Use os filtros em cada módulo para refinar antes de exportar. Também é possível gerar
          relatórios diretamente pelas rotas <code className="rounded bg-slate-100 dark:bg-slate-800 px-1">/api/relatorios</code>.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ENTITIES.map((entity) => {
          const params = new URLSearchParams({
            inicio: haTrintaDias(),
            fim: hoje(),
          });
          const statusField = entity.fields.find((field) => field.name === entity.statusField);
          const statuses = statusField?.options ?? [];

          return (
            <section key={entity.slug} className="app-card p-5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{entity.title}</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Últimos 30 dias · até {new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date())}
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <a
                  href={`/api/relatorios/${entity.slug}?formato=pdf&${params.toString()}`}
                  className="app-btn-soft justify-start !px-3"
                >
                  <FileText className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden />
                  PDF
                </a>
                <a
                  href={`/api/relatorios/${entity.slug}?formato=xlsx&${params.toString()}`}
                  className="app-btn-soft justify-start !px-3"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" aria-hidden />
                  Excel
                </a>
              </div>

              {statuses.length > 0 && (
                <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Por status
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {statuses.map((option) => {
                      const statusParams = new URLSearchParams(params);
                      statusParams.set("status", option.value);
                      return (
                        <a
                          key={option.value}
                          href={`/api/relatorios/${entity.slug}?formato=xlsx&${statusParams.toString()}`}
                          className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                          title={`Exportar ${option.label} em Excel`}
                        >
                          {option.label}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
