import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Recebe o código da família e devolve a lista de filhos (sem dados sensíveis),
// para a criança escolher o próprio perfil antes de digitar o PIN.
export async function POST(req: Request) {
  const { codigo } = await req.json();
  if (!codigo) return NextResponse.json({ erro: "Código obrigatório" }, { status: 400 });

  const admin = createAdminClient();
  const { data: familia } = await admin
    .from("familia")
    .select("id, nome")
    .eq("codigo", String(codigo).toUpperCase().trim())
    .maybeSingle();

  if (!familia) return NextResponse.json({ erro: "Família não encontrada" }, { status: 404 });

  const { data: filhos } = await admin
    .from("filho")
    .select("id, nome, cor")
    .eq("familia_id", familia.id)
    .order("criado_em");

  return NextResponse.json({ familia: familia.nome, filhos: filhos ?? [] });
}
