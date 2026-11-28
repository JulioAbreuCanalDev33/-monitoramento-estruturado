"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import type { EntityDef } from "@/lib/entities";
import { formatCurrency, formatDateTime, shortText } from "@/lib/format";
import { deleteEntity } from "@/lib/actions";

type Props = {
  entity: EntityDef;
  rows: Record<string, unknown>[];
  role: "admin" | "user";
  labels: Record<string, Record<string, string>>;
};

function displayValue(
  value: unknown,
  type: string,
  fallback?: string,
): string {
  if (fallback) return fallback;
  if (value === null || value === undefined || value === "") return "—";
  if (type === "datetime" || type === "date") return formatDateTime(String(value));
  if (type === "money") return formatCurrency(Number(value));
  if (type === "boolean") return value ? "Sim" : "Não";
  return shortText(String(value), 48);
}

export function EntityTable({ entity, rows, role, labels }: Props) {
  const columns = entity.fields.filter((field) => field.list).slice(0, 6);

  return (
    <div className="app-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="app-table w-full min-w-[720px]">
          <thead>
            <tr>
              {columns.map((field) => (
                <th key={field.name} scope="col">{field.label}</th>
              ))}
              <th scope="col" className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="py-10 text-center text-slate-500 dark:text-slate-400">
                  Nenhum registro encontrado.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={String(row.id)}>
                  {columns.map((field) => (
                    <td key={field.name}>
                      {field.name === entity.statusField ? (
                        <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {displayValue(row[field.name], field.type)}
                        </span>
                      ) : (
                        displayValue(row[field.name], field.type, field.relation ? labels[field.name]?.[String(row[field.name])] : undefined)
                      )}
                    </td>
                  ))}
                  <td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link href={`/${entity.slug}/${row.id}`} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40">
                        Ver
                      </Link>
                      <Link href={`/${entity.slug}/${row.id}/editar`} className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" title="Editar" aria-label="Editar">
                        <Pencil className="h-4 w-4" aria-hidden />
                      </Link>
                      {role === "admin" && (
                        <form action={deleteEntity}>
                          <input type="hidden" name="slug" value={entity.slug} />
                          <input type="hidden" name="id" value={String(row.id)} />
                          <button
                            type="submit"
                            className="rounded-lg p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Excluir"
                            aria-label="Excluir"
                            onClick={(event) => {
                              if (!window.confirm("Deseja realmente excluir este registro?")) event.preventDefault();
                            }}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden />
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
