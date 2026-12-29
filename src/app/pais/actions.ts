"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hashPin } from "@/lib/pin";
import { aplicarLancamento } from "@/lib/mesada";
import { mesAtual, hojeISO } from "@/lib/datas";

function gerarCodigo(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += letras[Math.floor(Math.random() * letras.length)];
  return s;
}

async function familiaDoUsuario() {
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
  return { supabase, user, familiaId: resp?.familia_id as string | undefined };
}

export async function criarFamilia(formData: FormData) {
  const nomeFamilia = String(formData.get("nome_familia") || "").trim();
  const nomeResp = String(formData.get("nome_responsavel") || "").trim();
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: fam, error: e1 } = await supabase
    .from("familia")
    .insert({ nome: nomeFamilia || "Minha família", codigo: gerarCodigo() })
    .select("id")
    .single();
  if (e1) throw new Error(e1.message);

  const { error: e2 } = await supabase.from("responsavel").insert({
    user_id: user.id,
    familia_id: fam.id,
    nome: nomeResp || user.email,
  });
  if (e2) throw new Error(e2.message);

  revalidatePath("/pais");
  redirect("/pais");
}

export async function criarFilho(formData: FormData) {
  const { supabase, familiaId } = await familiaDoUsuario();
  if (!familiaId) redirect("/pais");

  const nome = String(formData.get("nome") || "").trim();
  const pin = String(formData.get("pin") || "").trim();
  if (!nome || !/^\d{4}$/.test(pin)) throw new Error("Nome e PIN de 4 dígitos são obrigatórios.");

  const { data: filho, error } = await supabase
    .from("filho")
    .insert({
      familia_id: familiaId,
      nome,
      cor: String(formData.get("cor") || "#F3BD4E"),
      pin_hash: hashPin(pin),
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await supabase.from("ponto_saldo").insert({ filho_id: filho.id, saldo_atual: 0 });
  revalidatePath("/pais");
}

export async function criarTarefa(formData: FormData) {
  const { supabase, familiaId } = await familiaDoUsuario();
  if (!familiaId) redirect("/pais");

  const titulo = String(formData.get("titulo") || "").trim();
  const tipo = String(formData.get("tipo") || "pontos");
  const valor = Number(formData.get("valor") || 0);
  const desconta = formData.get("desconta") === "on";
  const filhos = formData.getAll("filhos").map(String);
  const dias = formData.getAll("dias").map((d) => Number(d));

  if (!titulo) throw new Error("Informe o título da tarefa.");
  if (filhos.length === 0) throw new Error("Selecione ao menos um filho.");

  const { data: tarefa, error } = await supabase
    .from("tarefa")
    .insert({
      familia_id: familiaId,
      titulo,
      tipo,
      valor,
      desconta_se_faltar: tipo === "dinheiro" ? desconta : false,
      recorrencia: dias.length ? dias : [0, 1, 2, 3, 4, 5, 6],
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  const vinculos = filhos.map((filho_id) => ({ tarefa_id: tarefa.id, filho_id }));
  const { error: e2 } = await supabase.from("tarefa_filho").insert(vinculos);
  if (e2) throw new Error(e2.message);

  revalidatePath("/pais/tarefas");
}

export async function aprovarOcorrencia(formData: FormData) {
  const ocorrenciaId = String(formData.get("ocorrencia_id"));
  const { supabase, user } = await familiaDoUsuario();

  const { data: oc, error } = await supabase
    .from("ocorrencia")
    .select("id, status, filho_id, tarefa:tarefa_id ( tipo, valor )")
    .eq("id", ocorrenciaId)
    .single();
  if (error) throw new Error(error.message);
  if (oc.status === "concluida") return;

  const tarefa = Array.isArray(oc.tarefa) ? oc.tarefa[0] : oc.tarefa;

  await supabase
    .from("ocorrencia")
    .update({
      status: "concluida",
      progresso: 100,
      aprovado_por: user.id,
      aprovado_em: new Date().toISOString(),
      motivo_rejeicao: null,
    })
    .eq("id", ocorrenciaId);

  if (tarefa?.tipo === "dinheiro") {
    await creditarMesada(supabase, oc.filho_id, ocorrenciaId, Number(tarefa.valor));
  } else if (tarefa?.tipo === "pontos") {
    await creditarPontos(supabase, oc.filho_id, ocorrenciaId, Number(tarefa.valor));
  }

  revalidatePath("/pais/aprovacoes");
  revalidatePath("/pais");
}

export async function rejeitarOcorrencia(formData: FormData) {
  const ocorrenciaId = String(formData.get("ocorrencia_id"));
  const motivo = String(formData.get("motivo") || "").trim() || null;
  const { supabase } = await familiaDoUsuario();
  await supabase
    .from("ocorrencia")
    .update({ status: "a_fazer", progresso: 0, motivo_rejeicao: motivo })
    .eq("id", ocorrenciaId);
  revalidatePath("/pais/aprovacoes");
}

export async function sair() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// --- helpers de crédito -------------------------------------------------
async function creditarMesada(
  supabase: ReturnType<typeof createClient>,
  filhoId: string,
  ocorrenciaId: string,
  valor: number
) {
  const mes = mesAtual();
  const { data: filho } = await supabase
    .from("filho")
    .select("base_mesada, piso, teto")
    .eq("id", filhoId)
    .single();
  const { data: ultimo } = await supabase
    .from("lancamento_mesada")
    .select("saldo_resultante")
    .eq("filho_id", filhoId)
    .eq("mes", mes)
    .order("criado_em", { ascending: false })
    .limit(1)
    .maybeSingle();

  const saldoAtual = ultimo?.saldo_resultante ?? filho?.base_mesada ?? 15;
  const novo = aplicarLancamento(
    Number(saldoAtual),
    valor,
    "credito",
    Number(filho?.piso ?? 7),
    Number(filho?.teto ?? 30)
  );
  await supabase.from("lancamento_mesada").insert({
    filho_id: filhoId,
    ocorrencia_id: ocorrenciaId,
    mes,
    tipo: "credito",
    valor,
    saldo_resultante: novo,
  });
}

async function creditarPontos(
  supabase: ReturnType<typeof createClient>,
  filhoId: string,
  ocorrenciaId: string,
  valor: number
) {
  const { data: saldo } = await supabase
    .from("ponto_saldo")
    .select("saldo_atual")
    .eq("filho_id", filhoId)
    .maybeSingle();
  const novo = (saldo?.saldo_atual ?? 0) + valor;
  await supabase.from("ponto_saldo").upsert({ filho_id: filhoId, saldo_atual: novo });
  await supabase.from("lancamento_ponto").insert({
    filho_id: filhoId,
    ocorrencia_id: ocorrenciaId,
    tipo: "credito",
    valor,
  });
}

// =====================================================================
// Recado diário
// =====================================================================
export async function salvarRecado(formData: FormData) {
  const { supabase, familiaId } = await familiaDoUsuario();
  if (!familiaId) redirect("/pais");
  const texto = String(formData.get("texto") || "").trim();
  if (!texto) return;
  const hoje = hojeISO();
  // um recado por família por dia
  const { data: existente } = await supabase
    .from("recado")
    .select("id")
    .eq("familia_id", familiaId)
    .eq("data", hoje)
    .is("filho_id", null)
    .maybeSingle();
  if (existente) {
    await supabase.from("recado").update({ texto }).eq("id", existente.id);
  } else {
    await supabase.from("recado").insert({ familia_id: familiaId, texto, data: hoje });
  }
  revalidatePath("/pais");
}

// =====================================================================
// Baú de Combinados (bônus + resgates)
// =====================================================================
export async function criarBonus(formData: FormData) {
  const { supabase, familiaId } = await familiaDoUsuario();
  if (!familiaId) redirect("/pais");
  const nome = String(formData.get("nome") || "").trim();
  const custo = Number(formData.get("custo") || 0);
  if (!nome || custo <= 0) throw new Error("Informe nome e custo em pontos.");
  await supabase.from("bonus").insert({ familia_id: familiaId, nome, custo_pontos: custo });
  revalidatePath("/pais/bau");
}

export async function confirmarResgate(formData: FormData) {
  const resgateId = String(formData.get("resgate_id"));
  const { supabase } = await familiaDoUsuario();

  const { data: r, error } = await supabase
    .from("resgate")
    .select("id, status, filho_id, custo")
    .eq("id", resgateId)
    .single();
  if (error) throw new Error(error.message);
  if (r.status !== "solicitado") return;

  const { data: saldo } = await supabase
    .from("ponto_saldo")
    .select("saldo_atual")
    .eq("filho_id", r.filho_id)
    .maybeSingle();
  const atual = saldo?.saldo_atual ?? 0;
  if (atual < r.custo) throw new Error("Pontos insuficientes para este resgate.");

  await supabase.from("ponto_saldo").upsert({ filho_id: r.filho_id, saldo_atual: atual - r.custo });
  await supabase.from("lancamento_ponto").insert({
    filho_id: r.filho_id,
    resgate_id: r.id,
    tipo: "debito",
    valor: r.custo,
  });
  await supabase.from("resgate").update({ status: "confirmado" }).eq("id", resgateId);
  revalidatePath("/pais/bau");
}

export async function recusarResgate(formData: FormData) {
  const resgateId = String(formData.get("resgate_id"));
  const { supabase } = await familiaDoUsuario();
  await supabase.from("resgate").update({ status: "recusado" }).eq("id", resgateId);
  revalidatePath("/pais/bau");
}
