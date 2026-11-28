import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ENTITY_MAP } from "@/lib/entities";
import { createEntity } from "@/lib/actions";
import { relationOptions } from "@/lib/options";
import { EntityForm } from "@/components/EntityForm";

type Props = { params: Promise<{ entidade: string }> };

export default async function NewEntityPage({ params }: Props) {
  const { entidade } = await params;
  const entity = ENTITY_MAP[entidade];
  if (!entity) notFound();

  const options = await relationOptions(entity);
  const action = createEntity.bind(null, entity.slug);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href={`/${entity.slug}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar para {entity.title.toLowerCase()}
      </Link>

      <div className="app-card p-5 sm:p-7">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Novo {entity.singular.toLowerCase()}</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500 dark:text-slate-400">Preencha os dados abaixo. Campos com * são obrigatórios.</p>
        <EntityForm entity={entity} action={action} mode="create" selectOptions={options} />
      </div>
    </div>
  );
}
