# Monitoramento Estruturado

Sistema web de gestão para empresas de monitoramento e vigilância, reconstruído em **Next.js + TypeScript** com **Supabase** como banco, autenticação e storage. Substitui o antigo projeto PHP estruturado, preservando o domínio funcional (clientes, agentes, atendimentos, rondas, ocorrências, vigilância veicular e prestadores) com uma arquitetura mais segura, tipada e fácil de manter.

> Repositório: `JulioAbreuCanalDev33/-monitoramento-estruturado`  
> Produção: `https://monitoramento-estruturado.vercel.app`

---

## 🎯 Visão geral

A aplicação é multiusuário e multiorganização. Cada usuário pertence a uma **organização** e recebe um dos papéis:

| Papel | Permissões |
| --- | --- |
| **Admin** | CRUD completo, relatórios, gestão de usuários, exclusões e auditoria |
| **User** | CRUD operacional das entidades, relatórios e uploads; não exclui nem gere usuários |

O isolamento entre organizações é feito por **Row Level Security (RLS)** no Supabase: nenhuma consulta consegue ler ou alterar registros de outra organização, mesmo se a URL ou o ID forem conhecidos.

---

## 🧱 Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend e rotas | **Next.js 16** (App Router) + **React 19** |
| Linguagem | **TypeScript** (strict mode) |
| Estilo | **Tailwind CSS 4** (mobile-first) |
| Banco | **Supabase Postgres** |
| Autenticação | **Supabase Auth** com cookies via `@supabase/ssr` |
| Autorização | **RLS** + perfis (`admin` / `user`) |
| Arquivos | **Supabase Storage** (bucket privado `anexos`) |
| Validação | **Zod** |
| Ícones | **lucide-react** |
| Relatórios | **PDFKit** (PDF) + **ExcelJS** (XLSX) |
| Deploy | **Vercel** |

Não há PHP, MySQL, sessões em disco, `mysqli`, `wkhtmltopdf` nem uploads locais.

---

## ✅ Funcionalidades

### Núcleo

- Login com e-mail e senha; sessão em cookie `HttpOnly`, `Secure` e `SameSite=Lax`.
- Recuperação de sessão e renovamento automático via middleware.
- Redirecionamento seguro para a URL solicitada após o login.
- Painel com contadores reais e atividade recente.
- Gestão de usuários internos (admin): criar, editar papel e desativar/excluir.
- Modo escuro: segue a preferência do sistema e permite alternância manual persistida no navegador.

### Módulos operacionais

| Módulo | Principais campos |
| --- | --- |
| **Clientes** | Empresa, CNPJ, contato, endereço, status e observações |
| **Agentes** | Nome, CPF/RG, função, contato, endereço e status |
| **Atendimentos** | Cliente, agente, data/hora, descrição, local, status, km, tempo e valor |
| **Rondas** | Cliente, agente, data/hora, local, descrição, status e duração |
| **Ocorrências** | Cliente, veículo, placa, número, data/hora, descrição, status e valor |
| **Vigilância veicular** | Veículo, placa, condutor, CPF, recuperação, proprietário e status |
| **Prestadores** | Nome, CPF/CNPJ, serviço, contato, banco/agência/conta/PIX e status |

Todos os módulos têm:

- listagem com busca, filtro por status e paginação;
- cadastro, edição e visualização;
- exclusão protegida por confirmação (somente admin);
- validação server-side com Zod;
- trilha de auditoria (`audit_logs`) com usuário, ação, entidade e data.

### Anexos e relatórios

- Upload de até **4 MB** por arquivo diretamente para o Supabase Storage.
- Anexos por entidade, com nome, tipo MIME, tamanho e data.
- Download e exclusão de anexos respeitando a organização.
- Exportação de cada entidade em **PDF** e **Excel**, com filtros de período e status.
- PDFs usam fontes padrão embutidas no bundle do PDFKit, com acentos em pt-BR e sem dependência de arquivos no servidor.

---

## 📁 Estrutura

```text
app/
  (app)/                  # área autenticada
    dashboard/
    [entidade]/           # listagem, novo, detalhe e edição genéricos
    relatorios/
    usuarios/
  api/
    upload/               # upload de anexos
    relatorios/[entidade]/# exportação PDF/XLSX
  login/
components/               # tabelas, formulários, sidebar, topbar
lib/
  supabase/               # clients server/client/middleware
  entities.ts             # definição única das 7 entidades
  actions.ts              # Server Actions de CRUD e usuários
  validation.ts           # esquemas Zod derivados das entidades
middleware.ts             # renovação de sessão e proteção de rotas
supabase/
  schema.sql              # tabelas, RLS, storage e dados iniciais
scripts/seed.mjs          # criação dos usuários de demonstração
```

A definição em `lib/entities.ts` alimenta formulários, tabelas, validação, rotas e relatórios. Isso evita o principal problema do legado PHP: campos diferentes entre formulário, controller, model e banco.

---

## 🚀 Instalação local

### Pré-requisitos

- Node.js 20.9+ (recomendado 22+)
- npm 10+
- Conta no Supabase e na Vercel

### Passos

```bash
git clone https://github.com/JulioAbreuCanalDev33/-monitoramento-estruturado.git
cd -monitoramento-estruturado
npm install
cp .env.example .env.local
```

Preencha `.env.local` com as credenciais do Supabase (veja a seção abaixo) e execute:

```bash
# 1. Aplique supabase/schema.sql no SQL Editor do Supabase
# 2. Crie os usuários iniciais
npm run seed

# 3. (Opcional) popule dados de demonstração realistas
npm run seed:demo

# 4. Suba a aplicação
npm run dev
```

Acesse `http://localhost:3000`.

---

## 🔐 Variáveis de ambiente

| Variável | Onde usar | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | cliente e servidor | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | cliente e servidor | chave pública (publishable); protegida por RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **somente servidor** | usada apenas no seed e em operações administrativas de usuários |
| `NEXT_PUBLIC_APP_URL` | cliente e servidor | URL base da aplicação |
| `SEED_ADMIN_EMAIL` | seed | e-mail do administrador inicial |
| `SEED_ADMIN_PASSWORD` | seed | senha do administrador inicial |
| `SEED_USER_EMAIL` | seed | e-mail do usuário inicial |
| `SEED_USER_PASSWORD` | seed | senha do usuário inicial |

> A `SUPABASE_SERVICE_ROLE_KEY` **nunca** deve ser usada em código client, receber prefixo `NEXT_PUBLIC_` ou ser commitada. `.env.local` está no `.gitignore`.

---

## 🗄️ Banco de dados

O arquivo `supabase/schema.sql` cria:

- `organizations`, `profiles`, `audit_logs`;
- `clientes`, `agentes`, `atendimentos`, `rondas`, `ocorrencias`, `vigilancias`, `prestadores`;
- `anexos` e o bucket privado `anexos`;
- funções `current_org_id()` e `is_admin()`;
- policies de RLS para todas as tabelas;
- índices e gatilhos de `updated_at`;
- uma organização de demonstração.

Exclusões são restritas a administradores. Usuários comuns podem criar e editar, mas não apagar registros nem gerenciar usuários.

---

## 🧪 Scripts

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run start` | serve o build local |
| `npm run typecheck` | checagem TypeScript sem emitir arquivos |
| `npm run seed` | cria administrador e usuário inicial no Supabase Auth |
| `npm run seed:demo` | insere/atualiza clientes, agentes, atendimentos, rondas, ocorrências, vigilâncias, prestadores, auditoria e um anexo de exemplo |

---

## 🔒 Segurança

- Senhas armazenadas pelo Supabase Auth; a aplicação nunca recebe ou grava senha em texto.
- CSRF inerente às Server Actions do Next.js, reforçado por `SameSite=Lax`.
- Sessão em cookie com `HttpOnly` e `Secure` em produção.
- Autorização no banco via RLS por `organization_id`; service key restrita ao servidor.
- Validação Zod antes de qualquer escrita.
- Upload com allowlist de MIME, limite de tamanho e caminho gerado no servidor.
- Escape automático de JSX, sem `htmlspecialchars()` na entrada.
- Log de auditoria para ações sensíveis.
- Sem credenciais padrão exibidas na tela de login; senhas iniciais vêm do seed e devem ser trocadas.

---

## ☁️ Deploy na Vercel

1. Importe o repositório na Vercel (framework **Next.js**, root do projeto).
2. Configure as variáveis de ambiente do painel da Vercel.
3. Faça o deploy; a URL de produção será `https://monitoramento-estruturado.vercel.app`.
4. Aplique `supabase/schema.sql` e rode `npm run seed` apontando para o projeto de produção. Para uma demonstração completa, rode também `npm run seed:demo`.

O build é feito com `npm run build`. Nenhuma variável pública expõe a chave secreta.

---

## 🔄 Migração do legado PHP

O repositório manteve todo o histórico do sistema PHP original. A versão atual substitui:

| Legado PHP | Versão atual |
| --- | --- |
| MySQL + `mysqli` | Supabase Postgres via `@supabase/ssr` |
| `session_start()` em disco | cookies gerenciados pelo Supabase Auth |
| Upload em `uploads/` | Supabase Storage privado |
| Formulários com nomes divergentes | `lib/entities.ts` como fonte única |
| CSRF manual ausente | Server Actions do Next.js |
| DomPDF / PhpSpreadsheet desatualizados | PDFKit + ExcelJS |
| `wkhtmltopdf` e `shell_exec` | removidos |
| Instalador web do banco | `supabase/schema.sql` executado no SQL Editor |
| Credenciais `root/1234` e admin exposto | variáveis de ambiente e seed controlado |

---

## 📄 Licença

Uso proprietário. Destinado à comercialização para empresas de monitoramento.
