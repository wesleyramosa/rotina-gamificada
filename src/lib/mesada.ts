// Motor da mesada: aplica um lançamento ao saldo respeitando piso e teto.
export function aplicarLancamento(
  saldoAtual: number,
  valor: number,
  tipo: "credito" | "debito",
  piso: number,
  teto: number
): number {
  const delta = tipo === "credito" ? valor : -valor;
  const bruto = saldoAtual + delta;
  return Math.min(teto, Math.max(piso, Number(bruto.toFixed(2))));
}

export function formatarBRL(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
