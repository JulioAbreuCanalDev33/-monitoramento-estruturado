import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local");
  process.exit(1);
}

const orgId = "11111111-1111-1111-1111-111111111111";
const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const accounts = [
  {
    email: process.env.SEED_ADMIN_EMAIL ?? "admin@monitoramento.com",
    password: process.env.SEED_ADMIN_PASSWORD ?? "troque-esta-senha",
    nome: "Administrador",
    role: "admin",
  },
  {
    email: process.env.SEED_USER_EMAIL ?? "usuario@monitoramento.com",
    password: process.env.SEED_USER_PASSWORD ?? "troque-esta-senha",
    nome: "Operador",
    role: "user",
  },
];

async function ensureOrganization() {
  const { error } = await supabase
    .from("organizations")
    .upsert({ id: orgId, nome: "Monitoramento Demonstração" });
  if (error) throw new Error(`organização: ${error.message}`);
}

async function ensureUser(account) {
  const { data: existing, error: lookupError } =
    await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (lookupError) throw new Error(`busca de usuários: ${lookupError.message}`);

  const found = existing.users.find((user) => user.email === account.email);
  let userId = found?.id;

  if (!userId) {
    const { data: created, error } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: { nome: account.nome },
    });
    if (error || !created?.user) throw new Error(`criar ${account.email}: ${error?.message}`);
    userId = created.user.id;
  } else {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password: account.password,
      email_confirm: true,
    });
    if (error) throw new Error(`atualizar senha de ${account.email}: ${error.message}`);
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: userId,
    organization_id: orgId,
    nome: account.nome,
    role: account.role,
    ativo: true,
  });
  if (profileError) throw new Error(`perfil de ${account.email}: ${profileError.message}`);

  console.log(`✓ ${account.role}: ${account.email}`);
}

async function main() {
  await ensureOrganization();
  for (const account of accounts) await ensureUser(account);
  console.log("\nSeed concluído. Troque as senhas após o primeiro acesso.");
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
