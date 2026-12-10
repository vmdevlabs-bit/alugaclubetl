import { diferencaEmDias, somarDias } from "@/lib/datas";

export const PRECO_BASICO = "29.90";
export const PRECO_PLUS = "59.90";
export const PRECO_PRO = "89.90";
export const DIAS_CARENCIA_ATRASO = 7;

export const PRECO_POR_PLANO: Record<"basico" | "plus" | "pro", string> = {
  basico: PRECO_BASICO,
  plus: PRECO_PLUS,
  pro: PRECO_PRO,
};

export const LIMITE_PUBLICACOES: Record<"basico" | "plus" | "pro", number> = {
  basico: 1,
  plus: 2,
  pro: 5,
};

export type AssinaturaInfo = {
  plano?: string | null;
  status?: string | null;
  proximaCobranca?: string | null;
};

// Única fonte de verdade de "qual plano vale pra esse dono agora" — toda gate
// (agenda, calendário público, destaque, interesses, inventário, cota de
// publicações) passa por aqui. Não escreve nada: "7 dias de atraso -> cai pro
// Básico" é calculado na leitura, não por um cron (ver reservas.ts). O valor
// de `assinaturas.status`/`plano` no banco só muda quando o admin confirma um
// pagamento ou o dono cancela.
export function planoEfetivo(assinatura: AssinaturaInfo | null | undefined, hoje: string): "basico" | "plus" | "pro" {
  if (!assinatura || !assinatura.plano || assinatura.plano === "basico") return "basico";
  const plano = assinatura.plano as "plus" | "pro";

  // Cancelado: mantém o plano até o fim do período já pago, sem a carência de atraso.
  if (assinatura.status === "cancelada") {
    return assinatura.proximaCobranca && hoje <= assinatura.proximaCobranca ? plano : "basico";
  }

  if (assinatura.status !== "ativa") return "basico";
  if (!assinatura.proximaCobranca) return plano; // plano pago sem cobrança registrada ainda
  // "7 dias de atraso -> Básico" (spec): a carência cobre os dias 1 a 6; no dia 7 já caiu.
  const limite = somarDias(assinatura.proximaCobranca, DIAS_CARENCIA_ATRASO);
  return hoje < limite ? plano : "basico";
}

// null/undefined aqui é "nunca assinou nada" — diferente de uma assinatura
// Plus/Pro que caiu pro Básico por atraso (essa continua com a cota do
// Básico, só perde agenda/financeiro). Sem assinatura alguma, a cota é 0:
// precisa assinar ao menos o Básico antes de publicar o primeiro espaço.
export function limitePublicacoes(assinatura: AssinaturaInfo | null | undefined, hoje: string): number {
  if (!assinatura) return 0;
  return LIMITE_PUBLICACOES[planoEfetivo(assinatura, hoje)];
}

// Agendamento (bloquear data, "Transformar em reserva") e o que depende dele
// no público (calendário completo, destaque na busca) — a partir do Plus.
export function temAgendamento(assinatura: AssinaturaInfo | null | undefined, hoje: string): boolean {
  return planoEfetivo(assinatura, hoje) !== "basico";
}

// Mantido como alias: calendário público completo e destaque na busca usam o
// mesmo corte que agendamento (ver design doc em docs/superpowers/specs).
export const temAcessoCompleto = temAgendamento;

export function temInventario(assinatura: AssinaturaInfo | null | undefined, hoje: string): boolean {
  return planoEfetivo(assinatura, hoje) === "pro";
}

// Dias de atraso em relação à próxima cobrança (0 se em dia ou adiantado).
export function diasDeAtraso(proximaCobranca: string | null | undefined, hoje: string): number {
  if (!proximaCobranca || hoje <= proximaCobranca) return 0;
  return diferencaEmDias(proximaCobranca, hoje);
}

export function precoDoPlano(plano: "basico" | "plus" | "pro"): string {
  return PRECO_POR_PLANO[plano];
}
