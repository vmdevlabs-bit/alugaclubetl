const FUSO = "America/Campo_Grande";

// Workers roda em UTC; às 20h-24h em MS já seria "amanhã" em UTC. Nunca use
// `new Date()` puro pra decidir o dia de hoje no fuso de Três Lagoas.
export function hojeCampoGrande(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date());
}

// "YYYY-MM-DD" -> {ano, mes, dia} sem passar por Date local (new Date('YYYY-MM-DD')
// interpreta como UTC e pode exibir o dia errado em fusos negativos).
export function partesData(data: string) {
  const [ano, mes, dia] = data.split("-").map(Number);
  return { ano, mes, dia };
}

export function formatarDataPtBr(data: string) {
  const { ano, mes, dia } = partesData(data);
  return `${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}/${ano}`;
}

// Dias do mês (1..N) como strings "YYYY-MM-DD", calculados em UTC puro (sem fuso).
export function diasDoMes(ano: number, mes: number): string[] {
  const dias: string[] = [];
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  for (let dia = 1; dia <= ultimoDia; dia++) {
    dias.push(`${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`);
  }
  return dias;
}

// Dia da semana (0=domingo) do primeiro dia do mês, em UTC puro.
export function diaDaSemanaPrimeiroDia(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay();
}

export function mesSeguinte(ano: number, mes: number) {
  return mes === 12 ? { ano: ano + 1, mes: 1 } : { ano, mes: mes + 1 };
}

export function mesAnterior(ano: number, mes: number) {
  return mes === 1 ? { ano: ano - 1, mes: 12 } : { ano, mes: mes - 1 };
}
