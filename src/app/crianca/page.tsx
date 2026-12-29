import Link from "next/link";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCriancaSession } from "@/lib/crianca-session";
import { hojeISO, diaSemanaHoje, mesAtual } from "@/lib/datas";
import { formatarBRL } from "@/lib/mesada";
import ItemTarefa from "./item-tarefa";
import SairCrianca from "./sair";

export const dynamic = "force-dynamic";

export default async function PainelCrianca() {
  const sessao = getCriancaSession();
  if (!sessao) redirect("/crianca/login");

  const admin = createAdminClient();
  const hoje = hojeISO();
  const dia = diaSemanaHoje();

  // Tarefas ativas do filho que valem hoje
  const { data: vinculos } = await admin
    .from("tarefa_filho")
    .select("tarefa:tarefa_id ( id, titulo, tipo, valor, recorrencia, ativo )")
    .eq("filho_id", sessao.filho_id);

  const tarefasHoje = (vinculos ?? [])
    .map((v: any) => (Array.isArray(v.tarefa) ? v.tarefa[0] : v.tarefa))
    .filter((t: any) => t && t.ativo && Array.isArray(t.recorrencia) && t.recorrencia.includes(dia));

  // Garante uma ocorrência para cada tarefa de hoje
  if (tarefasHoje.length) {
    await admin.from("ocorrencia").upsert(
      tarefasHoje.map((t: any) => ({ tarefa_id: t.id, filho_id: sessao.filho_id, data: hoje })),
      { onConflict: "tarefa_id,filho_id,data", ignoreDuplicates: true }
    );
  }

  const { data: ocorrencias } = await admin
    .from("ocorrencia")
    .select("id, status, progresso, tarefa:tarefa_id ( titulo, tipo, valor )")
    .eq("filho_id", sessao.filho_id)
    .eq("data", hoje);

  // Saldos
  const { data: filho } = await admin
    .from("filho")
    .select("base_mesada")
    .eq("id", sessao.filho_id)
    .single();
  const { data: ultimo } = await admin
    .from("lancamento_mesada")
    .select("saldo_resultante")
    .eq("filho_id", sessao.filho_id)
    .eq("mes", mesAtual())
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data: pontos } = await admin
    .from("ponto_saldo")
    .select("saldo_atual")
    .eq("filho_id", sessao.filho_id)
    .maybeSingle();
  const { data: recado } = await admin
    .from("recado")
    .select("texto")
    .eq("familia_id", sessao.familia_id)
    .eq("data", hoje)
    .is("filho_id", null)
    .maybeSingle();

  const mesada = Number(ultimo?.saldo_resultante ?? filho?.base_mesada ?? 15);
  const lista = (ocorrencias ?? []).map((o: any) => ({
    ...o,
    tarefa: Array.isArray(o.tarefa) ? o.tarefa[0] : o.tarefa,
  }));
  const feitasHoje = lista.filter((o) => o.progresso >= 50).length;

  return (
    <main className="flex flex-col gap-5 pt-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-navy">Oi, {sessao.nome}! 👋</h1>
        <SairCrianca />
      </header>

      {recado?.texto && (
        <div className="card border-l-4 border-coral bg-coral-soft">
          <p className="text-sm font-semibold text-slate">✉️ Recado de hoje</p>
          <p className="font-semibold text-navy">{recado.texto}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="card bg-reward-soft">
          <p className="text-sm font-semibold text-slate">Mesada do mês</p>
          <p className="text-2xl font-extrabold text-navy">{formatarBRL(mesada)}</p>
        </div>
        <div className="card bg-success-soft">
          <p className="text-sm font-semibold text-slate">Meus pontos</p>
          <p className="text-2xl font-extrabold text-success">{pontos?.saldo_atual ?? 0} ⭐</p>
        </div>
      </div>

      <Link href="/crianca/bau" className="card flex items-center gap-3 py-3">
        <span className="text-2xl">🎁</span>
        <span className="flex-1 font-extrabold text-navy">Baú de Combinados</span>
        <span className="text-slate">›</span>
      </Link>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-extrabold text-navy">Missões de hoje</h2>
          <span className="text-sm text-slate">
            {feitasHoje}/{lista.length}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {lista.map((o) => (
            <ItemTarefa
              key={o.id}
              id={o.id}
              titulo={o.tarefa?.titulo ?? ""}
              tipo={o.tarefa?.tipo}
              valor={Number(o.tarefa?.valor ?? 0)}
              status={o.status}
              progresso={o.progresso}
            />
          ))}
          {lista.length === 0 && (
            <div className="card text-center text-slate">Nenhuma missão pra hoje. 🎉</div>
          )}
        </div>
      </div>
    </main>
  );
}
