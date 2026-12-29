import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sair } from "./actions";
import Onboarding from "./onboarding";
import NovoFilho from "./novo-filho";

export const dynamic = "force-dynamic";

export default async function PainelPais() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: resp } = await supabase
    .from("responsavel")
    .select("familia_id, nome")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!resp?.familia_id) {
    return <Onboarding email={user.email ?? ""} />;
  }

  const { data: familia } = await supabase
    .from("familia")
    .select("nome, codigo")
    .eq("id", resp.familia_id)
    .single();

  const { data: filhos } = await supabase
    .from("filho")
    .select("id, nome, cor")
    .eq("familia_id", resp.familia_id)
    .order("criado_em");

  const { count: pendentes } = await supabase
    .from("ocorrencia")
    .select("id", { count: "exact", head: true })
    .eq("status", "aguardando");

  return (
    <main className="flex flex-col gap-5 pt-4">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate">Olá, {resp.nome}</p>
          <h1 className="text-2xl font-extrabold text-navy">{familia?.nome}</h1>
        </div>
        <form action={sair}>
          <button className="text-sm font-semibold text-slate">Sair</button>
        </form>
      </header>

      <div className="card bg-reward-soft">
        <p className="text-sm font-semibold text-slate">Código da família (a criança usa pra entrar)</p>
        <p className="mt-1 text-3xl font-extrabold tracking-widest text-navy">{familia?.codigo}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/pais/aprovacoes" className="card flex flex-col gap-1 hover:shadow-lg">
          <span className="text-2xl">✅</span>
          <span className="font-extrabold text-navy">Aprovações</span>
          <span className="text-sm text-slate">
            {pendentes ? `${pendentes} aguardando` : "Nada pendente"}
          </span>
        </Link>
        <Link href="/pais/tarefas" className="card flex flex-col gap-1 hover:shadow-lg">
          <span className="text-2xl">📋</span>
          <span className="font-extrabold text-navy">Tarefas</span>
          <span className="text-sm text-slate">Cadastrar e ver</span>
        </Link>
      </div>

      <section>
        <h2 className="mb-2 font-extrabold text-navy">Filhos</h2>
        <div className="flex flex-col gap-2">
          {(filhos ?? []).map((f) => (
            <div key={f.id} className="card flex items-center gap-3 py-3">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white"
                style={{ backgroundColor: f.cor ?? "#F3BD4E" }}
              >
                {f.nome.slice(0, 1).toUpperCase()}
              </span>
              <span className="font-semibold text-navy">{f.nome}</span>
            </div>
          ))}
          {(filhos ?? []).length === 0 && (
            <p className="text-sm text-slate">Nenhum filho cadastrado ainda.</p>
          )}
        </div>
        <div className="mt-3">
          <NovoFilho />
        </div>
      </section>
    </main>
  );
}
