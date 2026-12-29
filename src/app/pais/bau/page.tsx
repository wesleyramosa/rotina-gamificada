import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { confirmarResgate, recusarResgate } from "../actions";
import FormBonus from "./form-bonus";

export const dynamic = "force-dynamic";

export default async function BauPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: resp } = await supabase
    .from("responsavel")
    .select("familia_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!resp?.familia_id) redirect("/pais");

  const { data: bonus } = await supabase
    .from("bonus")
    .select("id, nome, custo_pontos, status")
    .eq("familia_id", resp.familia_id)
    .order("criado_em", { ascending: false });

  const { data: resgates } = await supabase
    .from("resgate")
    .select("id, custo, filho:filho_id ( nome, cor ), bonus:bonus_id ( nome )")
    .eq("status", "solicitado")
    .order("data", { ascending: true });

  const pedidos = resgates ?? [];

  return (
    <main className="flex flex-col gap-5 pt-4">
      <Link href="/pais" className="text-sm font-semibold text-slate">
        ← Painel
      </Link>
      <h1 className="text-2xl font-extrabold text-navy">Baú de Combinados</h1>

      {pedidos.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-extrabold text-navy">Resgates aguardando</h2>
          {pedidos.map((r: any) => {
            const filho = Array.isArray(r.filho) ? r.filho[0] : r.filho;
            const b = Array.isArray(r.bonus) ? r.bonus[0] : r.bonus;
            return (
              <div key={r.id} className="card flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-navy">{b?.nome}</p>
                    <p className="text-sm text-slate">{filho?.nome} quer resgatar</p>
                  </div>
                  <span className="chip bg-success-soft text-success">{r.custo} ⭐</span>
                </div>
                <div className="flex gap-2">
                  <form action={confirmarResgate} className="flex-1">
                    <input type="hidden" name="resgate_id" value={r.id} />
                    <button className="btn-success w-full">Confirmar</button>
                  </form>
                  <form action={recusarResgate}>
                    <input type="hidden" name="resgate_id" value={r.id} />
                    <button className="btn-ghost text-coral-dark">Recusar</button>
                  </form>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <FormBonus />

      <section className="flex flex-col gap-2">
        <h2 className="font-extrabold text-navy">Combinados cadastrados</h2>
        {(bonus ?? []).map((b) => (
          <div key={b.id} className="card flex items-center justify-between py-3">
            <span className="font-semibold text-navy">{b.nome}</span>
            <span className="chip bg-success-soft text-success">{b.custo_pontos} ⭐</span>
          </div>
        ))}
        {(bonus ?? []).length === 0 && (
          <p className="text-sm text-slate">Nenhum combinado ainda. Crie o primeiro acima.</p>
        )}
      </section>
    </main>
  );
}
