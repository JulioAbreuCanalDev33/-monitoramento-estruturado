import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SessionContext = {
  userId: string;
  email: string;
  organizationId: string;
  role: "admin" | "user";
  nome: string;
};

export function safeRedirect(target: string | null | undefined): string {
  if (!target) return "/dashboard";
  if (!target.startsWith("/") || target.startsWith("//")) return "/dashboard";
  return target;
}

export async function getSessionContext(): Promise<SessionContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, role, nome, ativo")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.ativo) return null;

  return {
    userId: user.id,
    email: user.email ?? "",
    organizationId: profile.organization_id,
    role: profile.role as "admin" | "user",
    nome: profile.nome,
  };
}

export async function requireSession(): Promise<SessionContext> {
  const context = await getSessionContext();
  if (!context) redirect("/login");
  return context;
}

export async function requireAdmin(): Promise<SessionContext> {
  const context = await requireSession();
  if (context.role !== "admin") redirect("/dashboard");
  return context;
}
