"use client";

import { useState } from "react";
import { criarFilho } from "./actions";

const CORES = ["#F3BD4E", "#DF5B49", "#247A57", "#17324D", "#5D6E79"];

export default function NovoFilho() {
  const [aberto, setAberto] = useState(false);
  const [cor, setCor] = useState(CORES[0]);
  const [salvando, setSalvando] = useState(false);

  if (!aberto) {
    return (
      <button onClick={() => setAberto(true)} className="btn-ghost w-full">
        + Adicionar filho
      </button>
    );
  }

  return (
    <form
      action={async (fd) => {
        setSalvando(true);
        fd.set("cor", cor);
        await criarFilho(fd);
        setSalvando(false);
        setAberto(false);
      }}
      className="card flex flex-col gap-4"
    >
      <div>
        <label className="label">Nome do filho</label>
        <input className="input" name="nome" required />
      </div>
      <div>
        <label className="label">PIN de acesso (4 dígitos)</label>
        <input
          className="input tracking-widest"
          name="pin"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          placeholder="0000"
          required
        />
      </div>
      <div>
        <label className="label">Cor do avatar</label>
        <div className="flex gap-2">
          {CORES.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setCor(c)}
              className={`h-8 w-8 rounded-full ${cor === c ? "ring-2 ring-navy ring-offset-2" : ""}`}
              style={{ backgroundColor: c }}
              aria-label={c}
            />
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <button className="btn-primary flex-1" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" className="btn-ghost" onClick={() => setAberto(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
