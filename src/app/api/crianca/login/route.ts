import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPin } from "@/lib/pin";
import { signSession, CRIANCA_COOKIE, criancaCookieOptions } from "@/lib/crianca-session";

export async function POST(req: Request) {
  const { filho_id, pin } = await req.json();
  if (!filho_id || !pin) return NextResponse.json({ erro: "Dados incompletos" }, { status: 400 });

  const admin = createAdminClient();
  const { data: filho } = await admin
    .from("filho")
    .select("id, nome, familia_id, pin_hash")
    .eq("id", filho_id)
    .maybeSingle();

  if (!filho || !verifyPin(String(pin), filho.pin_hash)) {
    return NextResponse.json({ erro: "PIN incorreto" }, { status: 401 });
  }

  const token = signSession({ filho_id: filho.id, familia_id: filho.familia_id, nome: filho.nome });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CRIANCA_COOKIE, token, criancaCookieOptions);
  return res;
}
