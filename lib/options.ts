import { requireSession } from "@/lib/auth";
import type { EntityDef } from "@/lib/entities";
import { createClient } from "@/lib/supabase/server";

export async function relationOptions(entity: EntityDef) {
  const session = await requireSession();
  const supabase = await createClient();
  const options: Record<string, { value: string; label: string }[]> = {};

  for (const field of entity.fields) {
    if (!field.relation) continue;
    const { table, labelField } = field.relation;
    const { data } = await supabase
      .from(table)
      .select("*")
      .eq("organization_id", session.organizationId)
      .order(labelField, { ascending: true });

    options[field.name] = (data ?? []).map((row) => {
      const values = row as Record<string, unknown>;
      return {
        value: String(values.id),
        label: String(values[labelField] ?? "—"),
      };
    });
  }

  return options;
}
