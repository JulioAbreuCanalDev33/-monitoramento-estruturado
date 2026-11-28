# Monitoramento Estruturado

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev/)
[![PDFKit](https://img.shields.io/badge/PDFKit-000000?style=for-the-badge)](https://pdfkit.org/)
[![ExcelJS](https://img.shields.io/badge/ExcelJS-1D6F42?style=for-the-badge)](https://github.com/exceljs/exceljs)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![npm](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)](https://www.npmjs.com/)
[![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)](https://git-scm.com/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/JulioAbreuCanalDev33/-monitoramento-estruturado)

Sistema web de gestão para empresas de monitoramento e vigilância, reconstruído em **Next.js + TypeScript** com **Supabase** como banco, autenticação e storage. Substitui o antigo projeto PHP estruturado, preservando o domínio funcional (clientes, agentes, atendimentos, rondas, ocorrências, vigilância veicular e prestadores) com uma arquitetura mais segura, tipada e fácil de manter.

> **TypeScript** em toda a aplicação; **JavaScript** (`scripts/*.mjs`) nos scripts de seed.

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

## 🧱 Stack principal

| Camada | Tecnologia | Versão |
| --- | --- | --- |
| Frontend e rotas | **Next.js** (App Router, Server Actions) | 16.4.6 |
| Interface | **React** + **React DOM** | 19.3.1 |
| Linguagem da aplicação | **TypeScript** (`strict: true`) | 5.9.3 |
| Linguagem dos scripts | **JavaScript** (`.mjs`, via `node --env-file`) | Node 20.9+ |
| Estilo | **Tailwind CSS** + **PostCSS** (mobile-first) | 4.3.5 |
| Banco / Auth / Storage | **Supabase** (`@supabase/supabase-js`, `@supabase/ssr`) | 2.119.2 / 0.12.7 |
| Autorização | **RLS** no Postgres + perfis `admin` / `user` | — |
| Validação | **Zod** | 4.6.7 |
| Ícones | **lucide-react** | 0.545.0 |
| PDF | **PDFKit** (fontes padrão embutidas) | 0.21.0 |
| XLSX | **ExcelJS** | 4.4.0 |
| Deploy | **Vercel** (Hobby) | — |
| Versionamento | **Git** + **GitHub** | — |

Não há PHP, MySQL, sessões em disco, `mysqli`, `wkhtmltopdf` nem uploads locais.

---

## 🧰 Tudo que foi usado

Versões conferidas em `package.json`. A aplicação é TypeScript; os scripts de seed são JavaScript puro executados pelo Node.

### Dependências de execução

| Pacote | Versão | Onde é usado |
| --- | --- | --- |
| `next` | 16.4.6 | App Router, SSR, Server Actions, build e rotas de API |
| `react` | 19.3.1 | Componentes e `useActionState` |
| `react-dom` | 19.3.1 | Renderização no cliente/servidor |
| `@supabase/ssr` | 0.12.7 | Sessão em cookies, clients de servidor e proxy |
| `@supabase/supabase-js` | 2.119.2 | Auth, Postgres e Storage |
| `zod` | 4.6.7 | Esquemas derivados de `lib/entities.ts` |
| `lucide-react` | 0.545.0 | Ícones da interface, inclusive alternador de tema |
| `pdfkit` | 0.21.0 | Geração dos PDFs (Helvetica/Helvetica-Bold embutidos) |
| `exceljs` | 4.4.0 | Geração dos XLSX |

### Dependências de desenvolvimento

| Pacote | Versão | Onde é usado |
| --- | --- | --- |
| `typescript` | 5.9.3 | Checagem estática (`npm run typecheck`) |
| `@types/node` | 22.20.7 | Tipos do Node nos scripts `.mjs`/configs |
| `@types/react` | 19.3.3 | Tipos dos componentes React |
| `@types/react-dom` | 19.3.0 | Tipos do React DOM |
| `@types/pdfkit` | 0.17.7 | Tipos do PDFKit |
| `tailwindcss` | 4.3.5 | Utilitários CSS, incluindo variante `dark` |
| `@tailwindcss/postcss` | 4.3.5 | Integração do Tailwind com o PostCSS |

### Infraestrutura e ferramentas

| Ferramenta | Finalidade |
| --- | --- |
| **Node.js** 20.9+ (recomendado 22+) | executa Next.js e os scripts `seed.mjs` / `demo-data.mjs` |
| **npm** 10+ | instalação de dependências e scripts do projeto |
| **Supabase** (plano FREE) | Postgres, Auth, Storage privado, RLS e SQL Editor |
| **Vercel** (Hobby) | build, deploy e domínio de produção |
| **GitHub** | repositório remoto, histórico e pull/push |
| **Git** | controle de versão e commits |
| **PostCSS** | pipeline do Tailwind (`postcss.config.mjs`) |
| **`.env.local`** + `node --env-file` | credenciais locais sem dependência de `dotenv` |
| **Supabase SQL Editor** | aplicação manual de `supabase/schema.sql` |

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
  (app)/                    # área autenticada
    dashboard/
    [entidade]/             # listagem, novo, detalhe e edição genéricos
    relatorios/
    usuarios/
  api/
    upload/                 # upload de anexos
    relatorios/[entidade]/  # exportação PDF/XLSX
  login/
  globals.css               # Tailwind + tema claro/escuro
  layout.tsx                # script de tema persistido no navegador
components/                 # tabelas, formulários, sidebar, topbar, ThemeToggle
lib/
  supabase/                 # clients server/client/middleware
  entities.ts               # definição única das 7 entidades
  actions.ts                # Server Actions de CRUD e usuários
  validation.ts             # esquemas Zod derivados das entidades
  report.ts                 # PDFKit + ExcelJS
  format.ts                 # datas em America/Sao_Paulo
middleware.ts               # renovação de sessão e proteção de rotas
supabase/
  schema.sql                # tabelas, RLS, storage e dados iniciais
scripts/
  seed.mjs                  # JavaScript: cria usuários iniciais
  demo-data.mjs             # JavaScript: dados de demonstração idempotentes
types/
  pdfkit-standard-fonts.d.ts# tipos dos imports de fontes padrão
next.config.ts              # configuração do Next.js
postcss.config.mjs          # PostCSS + Tailwind
tsconfig.json               # TypeScript strict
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
