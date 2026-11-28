"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import { safeRedirect } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function loginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("senha") ?? "");
  const redirectTo = safeRedirect(String(formData.get("redirect") ?? ""));

  if (!email || !password) {
    return { error: "Informe e-mail e senha.", fieldErrors: {} };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "E-mail ou senha incorretos.", fieldErrors: {} };
  }

  redirect(redirectTo);
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
