import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ENTITY_MAP } from "@/lib/entities";
import { updateEntity } from "@/lib/actions";
import { requireSession } from "@/lib/auth";
import { relationOptions } from "@/lib/options";
import { EntityForm } from "@/components/EntityForm";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ entidade: string; id: string }> };

export default async function EditEntityPage({ params }: Props) {
  const { entidade, id } = await params;
  const entity = ENTITY_MAP[entidade];
  if (!entity) notFound();

  const session = await requireSession();
  const supabase = await createClient();
  const { data } = await supabase
    .from(entity.table)
    .select("*")
    .eq("id", id)
    .eq("organization_id", session.organizationId)
    .single();

  if (!data) notFound();

  const options = await relationOptions(entity);
  const action = updateEntity.bind(null, entity.slug, id);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href={`/${entity.slug}/${id}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar para o registro
      </Link>

      <div className="app-card p-5 sm:p-7">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Editar {entity.singular.toLowerCase()}</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">Atualize os campos necessários e salve.</p>
        <EntityForm
          entity={entity}
          action={action}
          values={data as Record<string, unknown>}
          selectOptions={options}
          mode="edit"
        />
      </div>
    </div>
  );
}
