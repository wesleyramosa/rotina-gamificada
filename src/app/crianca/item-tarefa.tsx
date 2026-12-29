"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatarBRL } from "@/lib/mesada";

export default function ItemTarefa({
  id,
  titulo,
  tipo,
  valor,
  status,
  progresso,
}: {
  id: string;
  titulo: string;
  tipo?: "dinheiro" | "pontos";
  valor: number;
  status: string;
  progresso: number;
}) {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);

  async function marcar() {
    setCarregando(true);
    await fetch("/api/crianca/marcar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ocorrencia_id: id }),
    });
    router.refresh();
    setCarregando(false);
  }

  const recompensa =
    tipo === "dinheiro" ? formatarBRL(valor) : `${valor} ⭐`;

  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-extrabold text-navy">{titulo}</p>
          <p className="text-sm text-slate">Vale {recompensa}</p>
        </div>
        {status === "concluida" && <span className="chip bg-success-soft text-success">100% ✔</span>}
        {status === "aguardando" && <span className="chip bg-reward-soft text-navy">50% ⏳</span>}
      </div>

      {/* Barra de progresso */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-cream">
        <div
          className={`h-full rounded-full transition-all ${
            progresso >= 100 ? "bg-success" : progresso >= 50 ? "bg-reward" : "bg-navy/10"
          }`}
          style={{ width: `${progresso}%` }}
        />
      </div>

      {status === "a_fazer" && (
        <button className="btn-primary w-full" onClick={marcar} disabled={carregando}>
          {carregando ? "..." : "Feito! ✋"}
        </button>
      )}
      {status === "aguardando" && (
        <p className="text-center text-sm font-semibold text-slate">Esperando o pai/mãe aprovar…</p>
      )}
      {status === "concluida" && (
        <p className="text-center text-sm font-semibold text-success">Aprovado! 🎉</p>
      )}
    </div>
  );
}
