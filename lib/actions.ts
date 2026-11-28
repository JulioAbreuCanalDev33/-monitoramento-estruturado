"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEntity } from "@/lib/entities";
import type { FormState } from "@/lib/form-state";
import { parseEntityInput, toDateTimeISO } from "@/lib/validation";
import { requireAdmin, requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function fail(error: string, fieldErrors: Record<string, string> = {}): FormState {
  return { error, fieldErrors };
}

async function audit(
  supabase: Awaited<ReturnType<typeof createClient>>,
  organizationId: string,
  userId: string,
  acao: string,
  entidade: string,
  entidadeId?: string,
  detalhes: Record<string, unknown> = {},
) {
  await supabase.from("audit_logs").insert({
    organization_id: organizationId,
    user_id: userId,
    acao,
    entidade,
    entidade_id: entidadeId ?? null,
    detalhes,
  });
}

function normalizeValues(
  entity: ReturnType<typeof getEntity>,
  data: Record<string, unknown>,
) {
  if (!entity) return data;
  const values: Record<string, unknown> = { ...data };

  for (const field of entity.fields) {
    if (field.type === "datetime" || field.type === "date") {
      values[field.name] = toDateTimeISO(values[field.name]);
    }
    if (field.type === "money" || field.type === "number") {
      if (values[field.name] === "" || values[field.name] === undefined) {
        values[field.name] = null;
      }
    }
    if (field.type === "boolean") {
      values[field.name] = Boolean(values[field.name]);
    }
  }

  return values;
}

export async function createEntity(
  slug: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const entity = getEntity(slug);
  if (!entity) return fail("Entidade inválida.");

  const session = await requireSession();
  const parsed = parseEntityInput(entity, formData);
  if (Object.keys(parsed.errors).length > 0) {
    return fail("Revise os campos destacados.", parsed.errors);
  }

  const supabase = await createClient();
  const values = {
    ...normalizeValues(entity, parsed.data),
    organization_id: session.organizationId,
  };

  const { data, error } = await supabase.from(entity.table).insert(values).select("id").single();

  if (error) {
    console.error("createEntity", error.message);
    return fail("Não foi possível salvar o registro. Tente novamente.");
  }

  await audit(supabase, session.organizationId, session.userId, "criar", entity.slug, data?.id);
  revalidatePath(`/${entity.slug}`);
  redirect(`/${entity.slug}?sucesso=criado`);
}

export async function updateEntity(
  slug: string,
  id: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const entity = getEntity(slug);
  if (!entity) return fail("Entidade inválida.");

  const session = await requireSession();
  const parsed = parseEntityInput(entity, formData);
  if (Object.keys(parsed.errors).length > 0) {
    return fail("Revise os campos destacados.", parsed.errors);
  }

  const supabase = await createClient();
  const values = normalizeValues(entity, parsed.data);

  const { error } = await supabase
    .from(entity.table)
    .update(values)
    .eq("id", id)
    .eq("organization_id", session.organizationId);

  if (error) {
    console.error("updateEntity", error.message);
    return fail("Não foi possível atualizar o registro. Tente novamente.");
  }

  await audit(supabase, session.organizationId, session.userId, "editar", entity.slug, id);
  revalidatePath(`/${entity.slug}`);
  revalidatePath(`/${entity.slug}/${id}`);
  redirect(`/${entity.slug}/${id}?sucesso=atualizado`);
}

export async function deleteEntity(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const id = String(formData.get("id") ?? "");
  const entity = getEntity(slug);
  if (!entity || !id) redirect("/dashboard");

  const session = await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from(entity.table)
    .delete()
    .eq("id", id)
    .eq("organization_id", session.organizationId);

  if (!error) {
    await audit(supabase, session.organizationId, session.userId, "excluir", entity.slug, id);
  }

  revalidatePath(`/${entity.slug}`);
  redirect(`/${entity.slug}?sucesso=${error ? "erro" : "excluido"}`);
}

export async function createUser(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("senha") ?? "");
  const nome = String(formData.get("nome") ?? "").trim();
  const role = String(formData.get("role") ?? "user") === "admin" ? "admin" : "user";

  const fieldErrors: Record<string, string> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Informe um e-mail válido.";
  if (password.length < 8) fieldErrors.senha = "A senha deve ter ao menos 8 caracteres.";
  if (nome.length < 2) fieldErrors.nome = "Informe o nome do integrante.";
  if (Object.keys(fieldErrors).length > 0) return fail("Revise os campos destacados.", fieldErrors);

  const admin = createAdminClient();
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nome },
  });

  if (created.error || !created.data.user) {
    console.error("createUser", created.error?.message);
    return fail("Não foi possível criar o acesso. Verifique se o e-mail já está em uso.");
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.data.user.id,
    organization_id: session.organizationId,
    nome,
    role,
    ativo: true,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(created.data.user.id);
    console.error("createUser profile", profileError.message);
    return fail("Não foi possível vincular o usuário à organização.");
  }

  const supabase = await createClient();
  await audit(supabase, session.organizationId, session.userId, "criar", "usuarios", created.data.user.id, { email, role });

  revalidatePath("/usuarios");
  redirect("/usuarios?sucesso=criado");
}

export async function updateUser(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "user") === "admin" ? "admin" : "user";
  const ativo = formData.has("ativo");

  if (id === session.userId && (role !== "admin" || !ativo)) {
    redirect("/usuarios?erro=proprio-acesso");
  }

  const admin = createAdminClient();
  await admin
    .from("profiles")
    .update({ role, ativo })
    .eq("id", id)
    .eq("organization_id", session.organizationId);

  const supabase = await createClient();
  await audit(supabase, session.organizationId, session.userId, "editar", "usuarios", id, { role, ativo });

  revalidatePath("/usuarios");
  redirect("/usuarios?sucesso=atualizado");
}

export async function deleteUser(formData: FormData) {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id || id === session.userId) redirect("/usuarios?erro=proprio-acesso");

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id);

  if (!error) {
    const supabase = await createClient();
    await audit(supabase, session.organizationId, session.userId, "excluir", "usuarios", id);
  }

  revalidatePath("/usuarios");
  redirect(`/usuarios?sucesso=${error ? "erro" : "excluido"}`);
}
