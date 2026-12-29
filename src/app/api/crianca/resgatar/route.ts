import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCriancaSession } from "@/lib/crianca-session";

// A criança solicita um resgate. Os pontos só são debitados quando um
// responsável confirma (em /pais/bau).
export async function POST(req: Request) {
  const sessao = getCriancaSession();
  if (!sessao) return NextResponse.json({ erro: "Sessão expirada" }, { status: 401 });

  const { bonus_id } = await req.json();
  if (!bonus_id) return NextResponse.json({ erro: "Dados incompletos" }, { status: 400 });

  const admin = createAdminClient();
  const { data: bonus } = await admin
    .from("bonus")
    .select("id, custo_pontos, familia_id")
    .eq("id", bonus_id)
    .maybeSingle();

  if (!bonus || bonus.familia_id !== sessao.familia_id) {
    return NextResponse.json({ erro: "Combinado inválido" }, { status: 400 });
  }

  // evita pedido duplicado do mesmo combinado ainda pendente
  const { data: jaPedido } = await admin
    .from("resgate")
    .select("id")
    .eq("filho_id", sessao.filho_id)
    .eq("bonus_id", bonus_id)
    .eq("status", "solicitado")
    .maybeSingle();
  if (jaPedido) return NextResponse.json({ ok: true, jaPedido: true });

  const { error } = await admin.from("resgate").insert({
    filho_id: sessao.filho_id,
    bonus_id,
    custo: bonus.custo_pontos,
    status: "solicitado",
  });
  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
