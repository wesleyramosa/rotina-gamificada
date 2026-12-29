"use client";

import { useState } from "react";
import { criarBonus } from "../actions";

export default function FormBonus() {
  const [salvando, setSalvando] = useState(false);

  return (
    <form
      action={async (fd) => {
        setSalvando(true);
        await criarBonus(fd);
        setSalvando(false);
        (document.getElementById("form-bonus") as HTMLFormElement)?.reset();
      }}
      id="form-bonus"
      className="card flex flex-col gap-4"
    >
      <h2 className="font-extrabold text-navy">Novo combinado</h2>
      <div>
        <label className="label">O que a criança ganha</label>
        <input className="input" name="nome" placeholder="1 hora a mais de TV" required />
      </div>
      <div>
        <label className="label">Custo em pontos</label>
        <input className="input" name="custo" type="number" min="1" defaultValue="5" required />
      </div>
      <button className="btn-primary" disabled={salvando}>
        {salvando ? "Salvando..." : "Adicionar ao Baú"}
      </button>
    </form>
  );
}
