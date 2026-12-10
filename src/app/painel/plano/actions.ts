"use server";

import { revalidatePath } from "next/cache";

import { cancelarAssinatura, getPlanoDoDono, solicitarAssinatura } from "@/db/queries/pagamentos";
import { getUsuarioAtual } from "@/lib/auth";
import { PRECO_PLUS_PROMO, precoProximaCobranca } from "@/lib/planos";
import { gerarPixParaCobranca } from "@/lib/pix";

const LINK_POR_PLANO: Record<"basico" | "plus" | "pro", (valor: string) => string | undefined> = {
  basico: () => process.env.INFINITEPAY_LINK_BASICO,
  plus: (valor) =>
    valor === PRECO_PLUS_PROMO ? process.env.INFINITEPAY_LINK_PLUS_PROMO : process.env.INFINITEPAY_LINK_PLUS,
  pro: () => process.env.INFINITEPAY_LINK_PRO,
};

export async function assinarPlano(planoDesejado: "basico" | "plus" | "pro") {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  // Confere se existe algum jeito de pagar antes de criar o pagamento
  // pendente: sem Pix nem link configurado, não tem sentido abrir a cobrança.
  const { assinatura } = await getPlanoDoDono(usuario.id);
  const valorEsperado = precoProximaCobranca(planoDesejado, assinatura?.cobrancasPagas ?? 0);
  const link = LINK_POR_PLANO[planoDesejado](valorEsperado);
  const pix = gerarPixParaCobranca(valorEsperado);
  if (!link && !pix) {
    return { valor: valorEsperado, link: null, pix: null };
  }

  const pagamento = await solicitarAssinatura(usuario.id, planoDesejado);
  revalidatePath("/painel/plano");
  return { valor: pagamento.valor, link: link ?? null, pix };
}

export async function cancelarPlano() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await cancelarAssinatura(usuario.id);
  revalidatePath("/painel/plano");
}
