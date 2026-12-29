"use client";

import { useState } from "react";
import { criarFamilia } from "./actions";

export default function Onboarding({ email }: { email: string }) {
  const [carregando, setCarregando] = useState(false);

  return (
    <main className="pt-6">
      <h1 className="text-2xl font-extrabold text-navy">Bem-vindo! 👋</h1>
      <p className="mb-6 text-slate">Vamos criar a sua família para começar.</p>

      <form
        action={async (fd) => {
          setCarregando(true);
          await criarFamilia(fd);
        }}
        className="card flex flex-col gap-4"
      >
        <div>
          <label className="label">Nome da família</label>
          <input className="input" name="nome_familia" placeholder="Família Ramos" required />
        </div>
        <div>
          <label className="label">Seu nome</label>
          <input className="input" name="nome_responsavel" placeholder="Como a criança te chama" defaultValue={email} required />
        </div>
        <button className="btn-primary" disabled={carregando}>
          {carregando ? "Criando..." : "Criar família"}
        </button>
      </form>
    </main>
  );
}
