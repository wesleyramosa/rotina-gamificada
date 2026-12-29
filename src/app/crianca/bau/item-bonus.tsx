"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ItemBonus({
  id,
  nome,
  custo,
  podeResgatar,
}: {
  id: string;
  nome: string;
  custo: number;
  podeResgatar: boolean;
}) {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [pedido, setPedido] = useState(false);

  async function resgatar() {
    setCarregando(true);
    const r = await fetch("/api/crianca/resgatar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bonus_id: id }),
    });
    if (r.ok) {
      setPedido(true);
      router.refresh();
    }
    setCarregando(false);
  }

  return (
    <div className="card flex items-center justify-between gap-3">
      <div>
        <p className="font-extrabold text-navy">{nome}</p>
        <p className="text-sm text-slate">{custo} ⭐</p>
      </div>
      {pedido ? (
        <span className="chip bg-reward-soft text-navy">pedido enviado ⏳</span>
      ) : (
        <button
          className={podeResgatar ? "btn-success" : "btn-ghost"}
          onClick={resgatar}
          disabled={!podeResgatar || carregando}
        >
          {carregando ? "..." : podeResgatar ? "Resgatar" : "Faltam pontos"}
        </button>
      )}
    </div>
  );
}
