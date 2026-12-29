import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCriancaSession } from "@/lib/crianca-session";

// A criança marca a tarefa como feita -> status "aguardando", progresso 50.
// Só conclui (100%) quando um responsável aprova.
export async function POST(req: Request) {
  const sessao = getCriancaSession();
  if (!sessao) return NextResponse.json({ erro: "Sessão expirada" }, { status: 401 });

  const { ocorrencia_id } = await req.json();
  if (!ocorrencia_id) return NextResponse.json({ erro: "Dados incompletos" }, { status: 400 });

  const admin = createAdminClient();
  const { error } = await admin
    .from("ocorrencia")
    .update({ status: "aguardando", progresso: 50, marcada_em: new Date().toISOString() })
    .eq("id", ocorrencia_id)
    .eq("filho_id", sessao.filho_id) // garante que só mexe nas próprias tarefas
    .eq("status", "a_fazer");

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
