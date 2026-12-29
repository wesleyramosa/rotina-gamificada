import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatarBRL } from "@/lib/mesada";
import { aprovarOcorrencia, rejeitarOcorrencia } from "../actions";

export const dynamic = "force-dynamic";

export default async function AprovacoesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: ocorrencias } = await supabase
    .from("ocorrencia")
    .select("id, data, filho:filho_id ( nome, cor ), tarefa:tarefa_id ( titulo, tipo, valor )")
    .eq("status", "aguardando")
    .order("marcada_em", { ascending: true });

  const lista = ocorrencias ?? [];

  return (
    <main className="flex flex-col gap-5 pt-4">
      <Link href="/pais" className="text-sm font-semibold text-slate">
        ← Painel
      </Link>
      <h1 className="text-2xl font-extrabold text-navy">Aprovações</h1>
      <p className="-mt-3 text-slate">Basta você aprovar para a tarefa ir a 100%.</p>

      {lista.length === 0 && (
        <div className="card text-center text-slate">Nada aguardando aprovação. 🎉</div>
      )}

      {lista.map((o: any) => {
        const tarefa = Array.isArray(o.tarefa) ? o.tarefa[0] : o.tarefa;
        const filho = Array.isArray(o.filho) ? o.filho[0] : o.filho;
        return (
          <div key={o.id} className="card flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white"
                style={{ backgroundColor: filho?.cor ?? "#F3BD4E" }}
              >
                {filho?.nome?.slice(0, 1).toUpperCase()}
              </span>
              <div className="flex-1">
                <p className="font-extrabold text-navy">{tarefa?.titulo}</p>
                <p className="text-sm text-slate">{filho?.nome} marcou como feito</p>
              </div>
              {tarefa?.tipo === "dinheiro" ? (
                <span className="chip bg-reward-soft text-navy">{formatarBRL(Number(tarefa.valor))}</span>
              ) : (
                <span className="chip bg-success-soft text-success">{tarefa?.valor} pts</span>
              )}
            </div>

            <div className="flex gap-2">
              <form action={aprovarOcorrencia} className="flex-1">
                <input type="hidden" name="ocorrencia_id" value={o.id} />
                <button className="btn-success w-full">Aprovar</button>
              </form>
              <form action={rejeitarOcorrencia}>
                <input type="hidden" name="ocorrencia_id" value={o.id} />
                <button className="btn-ghost text-coral-dark">Rejeitar</button>
              </form>
            </div>
          </div>
        );
      })}
    </main>
  );
}
