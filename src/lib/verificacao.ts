import { somarMeses } from "@/lib/datas";

export const PRECO_VERIFICACAO = "49.00";
export const MESES_VALIDADE_VERIFICACAO = 12;

// Selo "Verificado" vale 12 meses — mesma ideia de temAcessoCompleto: nada é
// escrito quando o selo vence, isso é calculado toda vez que é lido.
export function verificacaoValida(verificadoEm: string | null | undefined, hoje: string): boolean {
  if (!verificadoEm) return false;
  return hoje < somarMeses(verificadoEm, MESES_VALIDADE_VERIFICACAO);
}

// Um pagamento de verificação ainda não "aplicado" é aquele pago depois do
// último selo (ou quando nunca houve selo) — cobre 1ª verificação e renovação.
export function verificacaoPendenteDeAgendamento(
  verificadoEm: string | null | undefined,
  pagoEm: string,
): boolean {
  return !verificadoEm || verificadoEm < pagoEm;
}
