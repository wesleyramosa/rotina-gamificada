-- ============================================================
-- Rotina Gamificada — schema do Supabase (MVP)
-- Rode este arquivo no SQL Editor do seu projeto Supabase.
-- ============================================================

-- Famílias --------------------------------------------------
create table if not exists familia (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  codigo text not null unique, -- código curto para a criança entrar (ex.: "CASA123")
  criada_em timestamptz not null default now()
);

-- Responsáveis (ligados a um usuário do Supabase Auth) ------
create table if not exists responsavel (
  user_id uuid primary key references auth.users (id) on delete cascade,
  familia_id uuid not null references familia (id) on delete cascade,
  nome text not null,
  criado_em timestamptz not null default now()
);
create index if not exists idx_responsavel_familia on responsavel (familia_id);

-- Filhos ----------------------------------------------------
create table if not exists filho (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references familia (id) on delete cascade,
  nome text not null,
  avatar text,
  cor text default '#F3BD4E',
  pin_hash text not null, -- PIN de 4 dígitos, com hash feito no servidor
  base_mesada numeric(8,2) not null default 15.00,
  piso numeric(8,2) not null default 7.00,
  teto numeric(8,2) not null default 30.00,
  criado_em timestamptz not null default now()
);
create index if not exists idx_filho_familia on filho (familia_id);

-- Tarefas ---------------------------------------------------
create table if not exists tarefa (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references familia (id) on delete cascade,
  titulo text not null,
  descricao text,
  icone text,
  tipo text not null check (tipo in ('dinheiro', 'pontos')),
  valor numeric(8,2) not null default 0, -- reais (dinheiro) ou pontos (pontos)
  desconta_se_faltar boolean not null default false,
  recorrencia int[] not null default '{0,1,2,3,4,5,6}', -- dias da semana: 0=dom ... 6=sáb
  horario_limite time,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create index if not exists idx_tarefa_familia on tarefa (familia_id);

-- Tarefa <-> Filho (muitos para muitos) ---------------------
create table if not exists tarefa_filho (
  tarefa_id uuid not null references tarefa (id) on delete cascade,
  filho_id uuid not null references filho (id) on delete cascade,
  primary key (tarefa_id, filho_id)
);

-- Ocorrências (uma por tarefa/filho/dia) --------------------
create table if not exists ocorrencia (
  id uuid primary key default gen_random_uuid(),
  tarefa_id uuid not null references tarefa (id) on delete cascade,
  filho_id uuid not null references filho (id) on delete cascade,
  data date not null,
  status text not null default 'a_fazer' check (status in ('a_fazer','aguardando','concluida','rejeitada')),
  progresso int not null default 0, -- 0, 50 (marcada) ou 100 (aprovada)
  foto_url text,
  marcada_em timestamptz,
  aprovado_por uuid references auth.users (id),
  aprovado_em timestamptz,
  motivo_rejeicao text,
  criado_em timestamptz not null default now(),
  unique (tarefa_id, filho_id, data)
);
create index if not exists idx_ocorrencia_filho_data on ocorrencia (filho_id, data);

-- Mesada: lançamentos e fechamento mensal -------------------
create table if not exists lancamento_mesada (
  id uuid primary key default gen_random_uuid(),
  filho_id uuid not null references filho (id) on delete cascade,
  ocorrencia_id uuid references ocorrencia (id) on delete set null,
  mes text not null, -- 'YYYY-MM'
  tipo text not null check (tipo in ('credito','debito')),
  valor numeric(8,2) not null,
  saldo_resultante numeric(8,2) not null,
  criado_em timestamptz not null default now()
);
create index if not exists idx_lanc_mesada_filho_mes on lancamento_mesada (filho_id, mes);

create table if not exists mesada_mes (
  id uuid primary key default gen_random_uuid(),
  filho_id uuid not null references filho (id) on delete cascade,
  mes text not null,
  saldo_final numeric(8,2) not null,
  fechado_em timestamptz not null default now(),
  unique (filho_id, mes)
);

-- Pontos e Baú de Combinados --------------------------------
create table if not exists ponto_saldo (
  filho_id uuid primary key references filho (id) on delete cascade,
  saldo_atual int not null default 0
);

create table if not exists lancamento_ponto (
  id uuid primary key default gen_random_uuid(),
  filho_id uuid not null references filho (id) on delete cascade,
  ocorrencia_id uuid references ocorrencia (id) on delete set null,
  resgate_id uuid,
  tipo text not null check (tipo in ('credito','debito')),
  valor int not null,
  criado_em timestamptz not null default now()
);

create table if not exists bonus (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references familia (id) on delete cascade,
  nome text not null,
  custo_pontos int not null,
  limite int,
  status text not null default 'ativo' check (status in ('ativo','sugerido','inativo')),
  criado_em timestamptz not null default now()
);

create table if not exists resgate (
  id uuid primary key default gen_random_uuid(),
  filho_id uuid not null references filho (id) on delete cascade,
  bonus_id uuid not null references bonus (id) on delete cascade,
  custo int not null,
  status text not null default 'solicitado' check (status in ('solicitado','confirmado','recusado')),
  data timestamptz not null default now()
);

-- Recado diário ---------------------------------------------
create table if not exists recado (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references familia (id) on delete cascade,
  filho_id uuid references filho (id) on delete cascade,
  texto text not null,
  data date not null default current_date
);

-- ============================================================
-- RLS (Row Level Security)
-- Pais acessam via Supabase Auth; a criança acessa pelo servidor
-- com a service_role key, que ignora o RLS por natureza.
-- ============================================================

-- Função: famílias do usuário logado
create or replace function public.minhas_familias()
returns setof uuid
language sql
security definer
set search_path = public
stable
as $$
  select familia_id from responsavel where user_id = auth.uid();
$$;

alter table familia            enable row level security;
alter table responsavel        enable row level security;
alter table filho              enable row level security;
alter table tarefa             enable row level security;
alter table tarefa_filho       enable row level security;
alter table ocorrencia         enable row level security;
alter table lancamento_mesada  enable row level security;
alter table mesada_mes         enable row level security;
alter table ponto_saldo        enable row level security;
alter table lancamento_ponto   enable row level security;
alter table bonus              enable row level security;
alter table resgate            enable row level security;
alter table recado             enable row level security;

-- familia: membro lê/edita; qualquer autenticado pode criar a sua
drop policy if exists familia_select on familia;
create policy familia_select on familia for select using (id in (select minhas_familias()));
drop policy if exists familia_insert on familia;
create policy familia_insert on familia for insert with check (auth.uid() is not null);
drop policy if exists familia_update on familia;
create policy familia_update on familia for update using (id in (select minhas_familias()));

-- responsavel: cada um cria o próprio vínculo; membros da família se enxergam
drop policy if exists responsavel_select on responsavel;
create policy responsavel_select on responsavel for select using (familia_id in (select minhas_familias()) or user_id = auth.uid());
drop policy if exists responsavel_insert on responsavel;
create policy responsavel_insert on responsavel for insert with check (user_id = auth.uid());

-- Demais tabelas ligadas por familia_id
do $$
declare t text;
begin
  foreach t in array array['filho','tarefa','bonus','recado'] loop
    execute format('drop policy if exists %1$s_all on %1$s;', t);
    execute format(
      'create policy %1$s_all on %1$s for all using (familia_id in (select minhas_familias())) with check (familia_id in (select minhas_familias()));',
      t);
  end loop;
end $$;

-- tarefa_filho (via tarefa)
drop policy if exists tarefa_filho_all on tarefa_filho;
create policy tarefa_filho_all on tarefa_filho for all
  using (exists (select 1 from tarefa x where x.id = tarefa_id and x.familia_id in (select minhas_familias())))
  with check (exists (select 1 from tarefa x where x.id = tarefa_id and x.familia_id in (select minhas_familias())));

-- ocorrencia / lançamentos / resgate / ponto_saldo (via filho)
do $$
declare t text;
begin
  foreach t in array array['ocorrencia','lancamento_mesada','mesada_mes','lancamento_ponto','resgate','ponto_saldo'] loop
    execute format('drop policy if exists %1$s_all on %1$s;', t);
    execute format(
      'create policy %1$s_all on %1$s for all using (exists (select 1 from filho f where f.id = %1$s.filho_id and f.familia_id in (select minhas_familias()))) with check (exists (select 1 from filho f where f.id = %1$s.filho_id and f.familia_id in (select minhas_familias())));',
      t);
  end loop;
end $$;
