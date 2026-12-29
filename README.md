# Rotina Gamificada

App web mobile-first onde tarefas de casa viram missões: a **criança marca** a tarefa como feita (50%) e **um dos pais aprova** (100%). Tarefas podem valer **dinheiro** (mexe na mesada do mês) ou **pontos** (trocados por bônus no Baú de Combinados).

Stack: **Next.js 14 (App Router, TypeScript)** + **Tailwind CSS** + **Supabase** (Postgres, Auth, RLS).

> Esta é a primeira rodada: **scaffold + núcleo do MVP** — login criança/pais, cadastro de tarefas, criança marca (50%) e pais aprovam (100%), com crédito de mesada e pontos. Mesada completa, Baú, recado diário e notificações estão mapeados no PRD e entram nas próximas rodadas.

## Como rodar

### 1. Criar o projeto no Supabase
1. Crie um projeto em https://supabase.com.
2. Em **SQL Editor**, cole e rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
3. Em **Project Settings → API**, copie a `URL`, a `anon key` e a `service_role key`.

### 2. Variáveis de ambiente
Copie `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

| Variável | Onde pega |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Settings → API → service_role (secreta!) |
| `CRIANCA_SESSION_SECRET` | gere uma string longa aleatória |

### 3. Instalar e rodar
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Fluxo de teste
1. **Pais:** acesse `/login`, crie uma conta, crie a família e adicione um filho (com PIN de 4 dígitos). Anote o **código da família** que aparece no painel.
2. Em **Tarefas**, cadastre uma tarefa (dinheiro ou pontos) para o filho.
3. **Criança:** acesse `/crianca/login`, digite o código da família, escolha o perfil, digite o PIN. Marque a missão como **Feito** (vai a 50%).
4. **Pais:** em **Aprovações**, aprove — a tarefa vai a 100% e o valor (dinheiro ou pontos) é creditado.

## Arquitetura (resumo)
- **Pais** autenticam via Supabase Auth (email/senha); o acesso respeita o **RLS** (cada família só vê os próprios dados).
- **Criança** não tem conta no Supabase Auth: entra com **código da família + PIN**, e o acesso roda no servidor com a `service_role` (via rotas em `/api/crianca/*`), sempre filtrando pelo `filho_id` de um **cookie de sessão assinado**.
- A mesada respeita **piso (R$ 7)** e **teto (R$ 30)**, começando em **R$ 15** (configurável por filho).

## Estrutura
```
supabase/schema.sql        Schema + RLS
src/lib/                   Clients Supabase, sessão da criança, PIN, mesada, datas
src/app/                   Páginas (home, login, /pais, /crianca) e rotas /api/crianca
```

Documentação do produto: ver o PRD (fora do repositório).
