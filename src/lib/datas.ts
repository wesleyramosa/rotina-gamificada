// Utilitários de data no fuso da família (padrão America/Sao_Paulo).
const TZ = "America/Sao_Paulo";

// Retorna a data de hoje como 'YYYY-MM-DD' no fuso configurado.
export function hojeISO(): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(new Date()); // en-CA => YYYY-MM-DD
}

// Dia da semana de hoje: 0 (domingo) .. 6 (sábado).
export function diaSemanaHoje(): number {
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" });
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[fmt.format(new Date())] ?? new Date().getDay();
}

// Mês atual como 'YYYY-MM'.
export function mesAtual(): string {
  return hojeISO().slice(0, 7);
}

export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
