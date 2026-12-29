"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPais() {
  const router = useRouter();
  const supabase = createClient();
  const [modo, setModo] = useState<"login" | "cadastro">("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      if (modo === "cadastro") {
        const { error } = await supabase.auth.signUp({ email, password: senha });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
      }
      router.push("/pais");
      router.refresh();
    } catch (err: any) {
      setErro(err?.message ?? "Não foi possível entrar.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="pt-8">
      <Link href="/" className="text-sm font-semibold text-slate">
        ← Voltar
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold text-navy">
        {modo === "login" ? "Entrar" : "Criar conta"}
      </h1>
      <p className="mb-6 text-slate">Acesso dos pais / responsáveis</p>

      <form onSubmit={enviar} className="card flex flex-col gap-4">
        <div>
          <label className="label">E-mail</label>
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
          />
        </div>
        <div>
          <label className="label">Senha</label>
          <input
            className="input"
            type="password"
            required
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••"
          />
        </div>
        {erro && <p className="text-sm font-semibold text-coral-dark">{erro}</p>}
        <button className="btn-primary" disabled={carregando}>
          {carregando ? "..." : modo === "login" ? "Entrar" : "Criar conta"}
        </button>
      </form>

      <button
        onClick={() => setModo(modo === "login" ? "cadastro" : "login")}
        className="mt-4 w-full text-center text-sm font-semibold text-coral"
      >
        {modo === "login"
          ? "Não tem conta? Criar agora"
          : "Já tenho conta — entrar"}
      </button>
    </main>
  );
}
