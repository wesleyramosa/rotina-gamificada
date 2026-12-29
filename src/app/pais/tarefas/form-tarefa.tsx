"use client";

import { useState } from "react";
import { criarTarefa } from "../actions";
import { DIAS_SEMANA } from "@/lib/datas";

type FilhoMini = { id: string; nome: string; cor: string | null };

export default function FormTarefa({ filhos }: { filhos: FilhoMini[] }) {
  const [tipo, setTipo] = useState<"dinheiro" | "pontos">("pontos");
  const [salvando, setSalvando] = useState(false);
  const [ok, setOk] = useState(false);

  return (
    <form
      action={async (fd) => {
        setSalvando(true);
        setOk(false);
        fd.set("tipo", tipo);
        await criarTarefa(fd);
        setSalvando(false);
        setOk(true);
        (document.getElementById("form-tarefa") as HTMLFormElement)?.reset();
      }}
      id="form-tarefa"
      className="card flex flex-col gap-4"
    >
      <div>
        <label className="label">Título da tarefa</label>
        <input className="input" name="titulo" placeholder="Arrumar a cama" required />
      </div>

      <div>
        <label className="label">Essa tarefa vale…</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTipo("pontos")}
            className={`btn flex-1 ${tipo === "pontos" ? "bg-success text-white" : "border-2 border-navy/15 bg-white text-navy"}`}
          >
            ⭐ Pontos
          </button>
          <button
            type="button"
            onClick={() => setTipo("dinheiro")}
            className={`btn flex-1 ${tipo === "dinheiro" ? "bg-reward text-navy" : "border-2 border-navy/15 bg-white text-navy"}`}
          >
            💰 Dinheiro
          </button>
        </div>
      </div>

      <div>
        <label className="label">{tipo === "dinheiro" ? "Valor em reais" : "Valor em pontos"}</label>
        <input
          className="input"
          name="valor"
          type="number"
          step={tipo === "dinheiro" ? "0.5" : "1"}
          min="0"
          defaultValue={tipo === "dinheiro" ? "1" : "5"}
          required
        />
      </div>

      {tipo === "dinheiro" && (
        <label className="flex items-center gap-2 text-sm font-semibold text-slate">
          <input type="checkbox" name="desconta" className="h-4 w-4" />
          Desconta da mesada se não cumprir
        </label>
      )}

      <div>
        <label className="label">Dias da semana</label>
        <div className="flex flex-wrap gap-2">
          {DIAS_SEMANA.map((d, i) => (
            <label key={i} className="chip cursor-pointer bg-cream text-navy">
              <input type="checkbox" name="dias" value={i} defaultChecked className="mr-1" />
              {d}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Para quais filhos</label>
        <div className="flex flex-col gap-2">
          {filhos.map((f) => (
            <label key={f.id} className="flex items-center gap-2 font-semibold text-navy">
              <input type="checkbox" name="filhos" value={f.id} className="h-4 w-4" />
              {f.nome}
            </label>
          ))}
          {filhos.length === 0 && (
            <p className="text-sm text-slate">Cadastre um filho primeiro no painel.</p>
          )}
        </div>
      </div>

      {ok && <p className="text-sm font-semibold text-success">Tarefa criada!</p>}
      <button className="btn-primary" disabled={salvando || filhos.length === 0}>
        {salvando ? "Salvando..." : "Criar tarefa"}
      </button>
    </form>
  );
}
