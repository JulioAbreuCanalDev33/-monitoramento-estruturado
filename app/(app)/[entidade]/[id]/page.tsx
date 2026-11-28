import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, UploadCloud } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { ENTITY_MAP } from "@/lib/entities";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { uploadAttachment } from "@/lib/attachment-actions";
import { AttachmentList } from "@/components/AttachmentList";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ entidade: string; id: string }>;
  searchParams: Promise<{ sucesso?: string; erro?: string }>;
};

const MENSAGENS: Record<string, string> = {
  anexo: "Anexo enviado com sucesso.",
  "anexo-excluido": "Anexo removido com sucesso.",
  "anexo-vazio": "Selecione um arquivo para enviar.",
  "anexo-grande": "O arquivo deve ter no máximo 4 MB.",
  "anexo-tipo": "Tipo de arquivo não permitido.",
  "anexo-falha": "Não foi possível processar o anexo.",
  "anexo-inexistente": "Anexo não encontrado.",
};

function valor(value: unknown, type: string) {
  if (value === null || value === undefined || value === "") return "—";
  if (type === "datetime" || type === "date") return formatDateTime(String(value));
  if (type === "money") return formatCurrency(Number(value));
  if (type === "boolean") return value ? "Sim" : "Não";
  return String(value);
}

export default async function EntityDetailPage({ params, searchParams }: Props) {
  const { entidade, id } = await params;
  const feedback = await searchParams;
  const entity = ENTITY_MAP[entidade];
  if (!entity) notFound();

  const session = await requireSession();
  const supabase = await createClient();

  const [{ data: record }, { data: anexos }, { data: relatedClient }, { data: relatedAgent }] =
    await Promise.all([
      supabase
        .from(entity.table)
        .select("*")
        .eq("id", id)
        .eq("organization_id", session.organizationId)
        .single(),
      supabase
        .from("anexos")
        .select("id, nome, content_type, tamanho, created_at")
        .eq("organization_id", session.organizationId)
        .eq("entidade", entity.slug)
        .eq("entidade_id", id)
        .order("created_at", { ascending: false }),
      (entity.fields.some((f) => f.name === "cliente_id")
        ? supabase.from("clientes").select("id, nome_empresa").eq("organization_id", session.organizationId)
        : Promise.resolve({ data: [] as { id: string; nome_empresa: string }[] })),
      (entity.fields.some((f) => f.name === "agente_id")
        ? supabase.from("agentes").select("id, nome").eq("organization_id", session.organizationId)
        : Promise.resolve({ data: [] as { id: string; nome: string }[] })),
    ]);

  if (!record) notFound();

  const relationLabels: Record<string, string> = {};
  for (const row of relatedClient ?? []) relationLabels[row.id] = row.nome_empresa;
  for (const row of relatedAgent ?? []) relationLabels[row.id] = row.nome;

  const mensagem = feedback.sucesso ? MENSAGENS[feedback.sucesso] : undefined;
  const erro = feedback.erro ? MENSAGENS[feedback.erro] : undefined;

  return (
    <div className="space-y-5">
      <Link
        href={`/${entity.slug}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar para {entity.title.toLowerCase()}
      </Link>

      {(mensagem || erro) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            erro
              ? "border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
              : "border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {erro ?? mensagem}
        </div>
      )}

      <div className="app-card overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 dark:border-slate-800 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{entity.singular}</h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Registro criado em {formatDateTime(String(record.created_at))}
            </p>
          </div>
          <Link href={`/${entity.slug}/${id}/editar`} className="app-btn-soft">
            <Pencil className="h-4 w-4" aria-hidden />
            Editar
          </Link>
        </div>

        <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
          {entity.fields.map((field) => {
            const raw = (record as Record<string, unknown>)[field.name];
            const display =
              field.relation && raw
                ? (relationLabels[String(raw)] ?? "—")
                : valor(raw, field.type);
            return (
              <div key={field.name} className="min-w-0">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {field.label}
                </dt>
                <dd className="mt-1 break-words text-sm text-slate-800 dark:text-slate-200">
                  {field.type === "textarea" ? (
                    <span className="whitespace-pre-wrap">{display}</span>
                  ) : (
                    display
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      <section className="app-card overflow-hidden">
        <div className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Anexos</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Imagens, PDFs e documentos deste registro. Máximo 4 MB por arquivo.
          </p>
        </div>

        <form action={uploadAttachment} className="flex flex-col gap-3 border-b border-slate-100 dark:border-slate-800 p-5 sm:flex-row sm:items-end">
          <input type="hidden" name="slug" value={entity.slug} />
          <input type="hidden" name="entity_id" value={id} />
          <div className="flex-1">
            <label className="app-label" htmlFor="anexo">Selecionar arquivo</label>
            <input
              id="anexo"
              name="arquivo"
              type="file"
              required
              accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
              className="app-input file:mr-3 file:rounded-lg file:border-0 file:bg-sky-50 dark:file:bg-sky-950/40 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-sky-700 dark:file:text-sky-300"
            />
          </div>
          <button type="submit" className="app-btn-primary sm:w-44">
            <UploadCloud className="h-4 w-4" aria-hidden />
            Enviar anexo
          </button>
        </form>

        <AttachmentList
          anexos={(anexos ?? []) as {
            id: string;
            nome: string;
            tamanho: number | null;
            created_at: string;
          }[]}
          slug={entity.slug}
          entityId={id}
          canDelete={session.role === "admin"}
        />
      </section>
    </div>
  );
}
