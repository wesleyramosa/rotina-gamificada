# Deploy — Rotina Gamificada

Dois serviços gratuitos: **Supabase** (banco + login) e **Vercel** (hospeda o app). Tempo: ~10 min.

---

## Parte 1 — Supabase (banco)

1. Crie um projeto em https://supabase.com (plano Free serve).
2. Escolha uma senha para o banco e aguarde o projeto subir (~2 min).
3. Menu **SQL Editor** → **New query** → cole todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) → **Run**. Deve aparecer "Success".
4. Menu **Authentication → Providers → Email**: **desligue** "Confirm email" (assim você entra na hora, sem precisar confirmar e-mail). Salve.
5. Menu **Project Settings → API**. Copie e guarde:
   - **Project URL**
   - **anon public** (key)
   - **service_role** (key — secreta, não compartilhe)

---

## Parte 2 — Vercel (hospedar)

### Opção A — botão de 1 clique
Clique e siga o fluxo (ele importa o repositório e já pede as variáveis):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/wesleyramosa/rotina-gamificada&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,CRIANCA_SESSION_SECRET)

### Opção B — manual
1. https://vercel.com → **Add New → Project** → importe `wesleyramosa/rotina-gamificada`.
2. Em **Environment Variables**, adicione as 4:

| Nome | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | o Project URL do Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | a anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | a service_role key |
| `CRIANCA_SESSION_SECRET` | uma string longa aleatória (veja abaixo) |

3. **Deploy**. Em ~2 min sai uma URL tipo `https://rotina-gamificada.vercel.app`.

> Gerar o `CRIANCA_SESSION_SECRET`: rode `openssl rand -hex 32` no terminal, ou use qualquer string aleatória longa (40+ caracteres). É só um segredo interno do app.

---

## Parte 3 — Os dois links

Com a URL do Vercel (troque pelo seu domínio):

- **Link dos pais:** `https://SEU-APP.vercel.app/login`
- **Link da criança:** `https://SEU-APP.vercel.app/crianca/login`

### Primeiros passos no app
1. Abra o **link dos pais**, crie sua conta, crie a família e adicione um filho (com PIN de 4 dígitos). Anote o **código da família** que aparece no painel.
2. Em **Tarefas**, cadastre as tarefas (dinheiro ou pontos).
3. Mande o **link da criança** pro celular dela: ela digita o código, escolhe o perfil, põe o PIN e vê as missões.

---

## Atualizações
Todo `git push` na branch `main` dispara um redeploy automático no Vercel. Conforme a gente adiciona features (mesada completa, Baú, recado), elas entram no ar sozinhas.
