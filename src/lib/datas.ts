const FUSO = "America/Campo_Grande";

// Workers roda em UTC; às 20h-24h em MS já seria "amanhã" em UTC. Nunca use
// `new Date()` puro pra decidir o dia de hoje no fuso de Três Lagoas.
export function hojeCampoGrande(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(new Date());
}

// Mesma ideia, mas pra um timestamptz já lido do banco (ex.: pago_em, criado_em)
// — nunca use `.toISOString().slice(0, 10)` nesses campos, dá o dia errado perto
// da meia-noite em UTC (~21h em MS).
export function dataCampoGrande(data: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(data);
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

// Aritmética em UTC puro sobre strings "YYYY-MM-DD" — nunca usar Date local
// pra isso (fuso pode mudar o dia).
export function somarDias(data: string, dias: number): string {
  const { ano, mes, dia } = partesData(data);
  const resultado = new Date(Date.UTC(ano, mes - 1, dia + dias));
  return resultado.toISOString().slice(0, 10);
}

export function somarMeses(data: string, meses: number): string {
  const { ano, mes, dia } = partesData(data);
  const resultado = new Date(Date.UTC(ano, mes - 1 + meses, dia));
  return resultado.toISOString().slice(0, 10);
}

// Dias entre duas datas "YYYY-MM-DD" (positivo quando `depois` é posterior a `antes`).
export function diferencaEmDias(antes: string, depois: string): number {
  const a = partesData(antes);
  const d = partesData(depois);
  const msPorDia = 24 * 60 * 60 * 1000;
  return Math.round(
    (Date.UTC(d.ano, d.mes - 1, d.dia) - Date.UTC(a.ano, a.mes - 1, a.dia)) / msPorDia,
  );
}

// Maior entre duas datas "YYYY-MM-DD" (comparação lexicográfica já funciona).
export function maiorData(a: string, b: string): string {
  return a > b ? a : b;
}

// Dia da semana (0=domingo .. 6=sábado) de uma data "YYYY-MM-DD", em UTC puro.
export function diaDaSemana(data: string): number {
  const { ano, mes, dia } = partesData(data);
  return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
}
