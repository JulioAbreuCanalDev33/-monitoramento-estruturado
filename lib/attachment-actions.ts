"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEntity } from "@/lib/entities";
import { requireAdmin, requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MAX_SIZE = 4 * 1024 * 1024;

function safeName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(-120);
}

export async function uploadAttachment(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const entityId = String(formData.get("entity_id") ?? "");
  const entity = getEntity(slug);

  if (!entity || !entityId) redirect("/dashboard");

  const session = await requireSession();
  const supabase = await createClient();

  const file = formData.get("arquivo");
  if (!(file instanceof File) || file.size === 0) {
    redirect(`/${slug}/${entityId}?erro=anexo-vazio`);
  }

  if (file.size > MAX_SIZE) {
    redirect(`/${slug}/${entityId}?erro=anexo-grande`);
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    redirect(`/${slug}/${entityId}?erro=anexo-tipo`);
  }

  const extensao = safeName(file.name).split(".").pop() ?? "bin";
  const path = `${session.organizationId}/${entity.slug}/${entityId}/${crypto.randomUUID()}.${extensao}`;

  const { error } = await supabase.storage
    .from("anexos")
    .upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("uploadAttachment", error.message);
    redirect(`/${slug}/${entityId}?erro=anexo-falha`);
  }

  await supabase.from("anexos").insert({
    organization_id: session.organizationId,
    entidade: entity.slug,
    entidade_id: entityId,
    nome: safeName(file.name),
    path,
    content_type: file.type,
    tamanho: file.size,
  });

  revalidatePath(`/${slug}/${entityId}`);
  redirect(`/${slug}/${entityId}?sucesso=anexo`);
}

export async function downloadAttachment(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const entityId = String(formData.get("entity_id") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!slug || !entityId || !id) redirect("/dashboard");

  await requireSession();
  const supabase = await createClient();
  const { data } = await supabase
    .from("anexos")
    .select("path, nome")
    .eq("id", id)
    .eq("entidade", slug)
    .eq("entidade_id", entityId)
    .single();

  if (!data) redirect(`/${slug}/${entityId}?erro=anexo-inexistente`);

  const { data: signed, error } = await supabase.storage
    .from("anexos")
    .createSignedUrl(data.path, 60, { download: data.nome });

  if (error || !signed) redirect(`/${slug}/${entityId}?erro=anexo-falha`);
  redirect(signed.signedUrl);
}

export async function deleteAttachment(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const entityId = String(formData.get("entity_id") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!slug || !entityId || !id) redirect("/dashboard");

  const session = await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("anexos")
    .select("path")
    .eq("id", id)
    .eq("organization_id", session.organizationId)
    .eq("entidade", slug)
    .eq("entidade_id", entityId)
    .single();

  if (data) {
    await supabase.storage.from("anexos").remove([data.path]);
    await supabase.from("anexos").delete().eq("id", id);
    await supabase.from("audit_logs").insert({
      organization_id: session.organizationId,
      user_id: session.userId,
      acao: "excluir",
      entidade: "anexos",
      entidade_id: id,
    });
  }

  revalidatePath(`/${slug}/${entityId}`);
  redirect(`/${slug}/${entityId}?sucesso=anexo-excluido`);
}
