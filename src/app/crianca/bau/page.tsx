import Link from "next/link";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCriancaSession } from "@/lib/crianca-session";
import ItemBonus from "./item-bonus";

export const dynamic = "force-dynamic";

export default async function BauCrianca() {
  const sessao = getCriancaSession();
  if (!sessao) redirect("/crianca/login");

  const admin = createAdminClient();

  const { data: pontos } = await admin
    .from("ponto_saldo")
    .select("saldo_atual")
    .eq("filho_id", sessao.filho_id)
    .maybeSingle();
  const saldo = pontos?.saldo_atual ?? 0;

  const { data: bonus } = await admin
    .from("bonus")
    .select("id, nome, custo_pontos")
    .eq("familia_id", sessao.familia_id)
    .eq("status", "ativo")
    .order("custo_pontos");

  const { data: pedidos } = await admin
    .from("resgate")
    .select("id, status, bonus:bonus_id ( nome )")
    .eq("filho_id", sessao.filho_id)
    .in("status", ["solicitado"])
    .order("data", { ascending: false });

  return (
    <main className="flex flex-col gap-5 pt-4">
      <Link href="/crianca" className="text-sm font-semibold text-slate">
        ← Minhas missões
      </Link>

      <div className="card bg-success-soft">
        <p className="text-sm font-semibold text-slate">Meus pontos</p>
        <p className="text-3xl font-extrabold text-success">{saldo} ⭐</p>
      </div>

      <h1 className="text-xl font-extrabold text-navy">Baú de Combinados</h1>

      <div className="flex flex-col gap-2">
        {(bonus ?? []).map((b) => (
          <ItemBonus
            key={b.id}
            id={b.id}
            nome={b.nome}
            custo={b.custo_pontos}
            podeResgatar={saldo >= b.custo_pontos}
          />
        ))}
        {(bonus ?? []).length === 0 && (
          <div className="card text-center text-slate">O Baú ainda está vazio.</div>
        )}
      </div>

      {(pedidos ?? []).length > 0 && (
        <section>
          <h2 className="mb-2 font-extrabold text-navy">Meus pedidos</h2>
          <div className="flex flex-col gap-2">
            {(pedidos ?? []).map((p: any) => {
              const b = Array.isArray(p.bonus) ? p.bonus[0] : p.bonus;
              return (
                <div key={p.id} className="card flex items-center justify-between py-3">
                  <span className="font-semibold text-navy">{b?.nome}</span>
                  <span className="chip bg-reward-soft text-navy">aguardando ⏳</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
