import { diferencaEmDias, somarDias } from "@/lib/datas";

export const PRECO_COMPLETO_PROMO = "29.90";
export const PRECO_COMPLETO_PADRAO = "59.90";
export const COBRANCAS_PROMO = 6;
export const DIAS_CARENCIA_ATRASO = 7;

export type AssinaturaInfo = {
  plano?: string | null;
  status?: string | null;
  proximaCobranca?: string | null;
};

// Única fonte de verdade de "esse dono tem acesso ao Completo agora?" — toda
// gate (agenda, calendário público, destaque, interesses) passa por aqui.
// Não escreve nada: "7 dias de atraso -> Básico" é calculado na leitura, não
// por um cron (ver reservas.ts). O valor de `assinaturas.status`/`plano` no
// banco só muda quando o admin confirma um pagamento ou o dono cancela.
export function temAcessoCompleto(assinatura: AssinaturaInfo | null | undefined, hoje: string): boolean {
  if (!assinatura || assinatura.plano !== "completo") return false;

  // Cancelado: mantém acesso até o fim do período já pago, sem a carência de atraso.
  if (assinatura.status === "cancelada") {
    return !!assinatura.proximaCobranca && hoje <= assinatura.proximaCobranca;
  }

  if (assinatura.status !== "ativa") return false;
  if (!assinatura.proximaCobranca) return true; // completo sem cobrança registrada ainda
  // "7 dias de atraso -> Básico" (spec): a carência cobre os dias 1 a 6; no dia 7 já caiu.
  const limite = somarDias(assinatura.proximaCobranca, DIAS_CARENCIA_ATRASO);
  return hoje < limite;
}

// Dias de atraso em relação à próxima cobrança (0 se em dia ou adiantado).
export function diasDeAtraso(proximaCobranca: string | null | undefined, hoje: string): number {
  if (!proximaCobranca || hoje <= proximaCobranca) return 0;
  return diferencaEmDias(proximaCobranca, hoje);
}

export function precoProximaCobranca(cobrancasPagas: number): string {
  return cobrancasPagas < COBRANCAS_PROMO ? PRECO_COMPLETO_PROMO : PRECO_COMPLETO_PADRAO;
}
