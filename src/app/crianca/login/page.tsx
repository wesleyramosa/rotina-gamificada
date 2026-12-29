"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type FilhoMini = { id: string; nome: string; cor: string | null };

export default function LoginCrianca() {
  const router = useRouter();
  const [etapa, setEtapa] = useState<"codigo" | "perfil" | "pin">("codigo");
  const [codigo, setCodigo] = useState("");
  const [filhos, setFilhos] = useState<FilhoMini[]>([]);
  const [filho, setFilho] = useState<FilhoMini | null>(null);
  const [pin, setPin] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function buscarFamilia(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const r = await fetch("/api/crianca/familia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.erro);
      if (!data.filhos.length) throw new Error("Essa família ainda não tem perfis.");
      setFilhos(data.filhos);
      setEtapa("perfil");
    } catch (err: any) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const r = await fetch("/api/crianca/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filho_id: filho?.id, pin }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.erro);
      router.push("/crianca");
      router.refresh();
    } catch (err: any) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="pt-8">
      <Link href="/" className="text-sm font-semibold text-slate">
        ← Voltar
      </Link>

      {etapa === "codigo" && (
        <form onSubmit={buscarFamilia} className="card mt-4 flex flex-col gap-4">
          <h1 className="text-2xl font-extrabold text-navy">Oi! 👋</h1>
          <p className="-mt-2 text-slate">Digite o código da sua família</p>
          <input
            className="input text-center text-2xl font-extrabold uppercase tracking-widest"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="ABC123"
            maxLength={6}
            required
          />
          {erro && <p className="text-sm font-semibold text-coral-dark">{erro}</p>}
          <button className="btn-primary" disabled={carregando}>
            {carregando ? "..." : "Continuar"}
          </button>
        </form>
      )}

      {etapa === "perfil" && (
        <div className="mt-4">
          <h1 className="text-2xl font-extrabold text-navy">Quem é você?</h1>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {filhos.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFilho(f);
                  setEtapa("pin");
                }}
                className="card flex flex-col items-center gap-2 py-6 hover:shadow-lg"
              >
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold text-white"
                  style={{ backgroundColor: f.cor ?? "#F3BD4E" }}
                >
                  {f.nome.slice(0, 1).toUpperCase()}
                </span>
                <span className="font-extrabold text-navy">{f.nome}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {etapa === "pin" && (
        <form onSubmit={entrar} className="card mt-4 flex flex-col gap-4">
          <h1 className="text-2xl font-extrabold text-navy">Oi, {filho?.nome}!</h1>
          <p className="-mt-2 text-slate">Digite seu PIN secreto</p>
          <input
            className="input text-center text-3xl font-extrabold tracking-[0.5em]"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            maxLength={4}
            placeholder="····"
            autoFocus
            required
          />
          {erro && <p className="text-sm font-semibold text-coral-dark">{erro}</p>}
          <button className="btn-primary" disabled={carregando || pin.length !== 4}>
            {carregando ? "..." : "Entrar"}
          </button>
          <button type="button" className="text-sm font-semibold text-slate" onClick={() => setEtapa("perfil")}>
            ← Escolher outro perfil
          </button>
        </form>
      )}
    </main>
  );
}
