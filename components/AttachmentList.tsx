"use client";

import { Download, FileText, Trash2 } from "lucide-react";
import { deleteAttachment, downloadAttachment } from "@/lib/attachment-actions";
import { formatDateTime } from "@/lib/format";

type Anexo = {
  id: string;
  nome: string;
  tamanho: number | null;
  created_at: string;
};

export function AttachmentList({
  anexos,
  slug,
  entityId,
  canDelete,
}: {
  anexos: Anexo[];
  slug: string;
  entityId: string;
  canDelete: boolean;
}) {
  if (anexos.length === 0) {
    return (
      <p className="flex items-center gap-2 px-5 py-8 text-sm text-slate-500 dark:text-slate-400">
        <FileText className="h-4 w-4" aria-hidden />
        Nenhum anexo enviado.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {anexos.map((anexo) => (
        <li
          key={anexo.id}
          className="flex flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{anexo.nome}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {formatDateTime(anexo.created_at)} ·{" "}
              {anexo.tamanho ? `${(anexo.tamanho / 1024).toFixed(0)} KB` : "—"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <form action={downloadAttachment}>
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="entity_id" value={entityId} />
              <input type="hidden" name="id" value={anexo.id} />
              <button type="submit" className="app-btn-soft !px-3 !py-2" title="Baixar">
                <Download className="h-4 w-4" aria-hidden />
              </button>
            </form>
            {canDelete && (
              <form action={deleteAttachment}>
                <input type="hidden" name="slug" value={slug} />
                <input type="hidden" name="entity_id" value={entityId} />
                <input type="hidden" name="id" value={anexo.id} />
                <button
                  type="submit"
                  className="rounded-lg p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  title="Excluir anexo"
                  onClick={(event) => {
                    if (!window.confirm("Deseja realmente excluir este anexo?")) {
                      event.preventDefault();
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </form>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
