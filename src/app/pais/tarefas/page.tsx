import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatarBRL } from "@/lib/mesada";
import FormTarefa from "./form-tarefa";

export const dynamic = "force-dynamic";

export default async function TarefasPage() {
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

  const { data: filhos } = await supabase
    .from("filho")
    .select("id, nome, cor")
    .eq("familia_id", resp.familia_id)
    .order("criado_em");

  const { data: tarefas } = await supabase
    .from("tarefa")
    .select("id, titulo, tipo, valor, desconta_se_faltar")
    .eq("familia_id", resp.familia_id)
    .order("criado_em", { ascending: false });

  return (
    <main className="flex flex-col gap-5 pt-4">
      <Link href="/pais" className="text-sm font-semibold text-slate">
        ← Painel
      </Link>
      <h1 className="text-2xl font-extrabold text-navy">Tarefas</h1>

      <FormTarefa filhos={filhos ?? []} />

      <section className="flex flex-col gap-2">
        <h2 className="font-extrabold text-navy">Cadastradas</h2>
        {(tarefas ?? []).map((t) => (
          <div key={t.id} className="card flex items-center justify-between py-3">
            <span className="font-semibold text-navy">{t.titulo}</span>
            {t.tipo === "dinheiro" ? (
              <span className="chip bg-reward-soft text-navy">{formatarBRL(Number(t.valor))}</span>
            ) : (
              <span className="chip bg-success-soft text-success">{t.valor} pts</span>
            )}
          </div>
        ))}
        {(tarefas ?? []).length === 0 && (
          <p className="text-sm text-slate">Nenhuma tarefa ainda. Crie a primeira acima.</p>
        )}
      </section>
    </main>
  );
}
