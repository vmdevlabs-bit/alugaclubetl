"use server";

import { revalidatePath } from "next/cache";

import { cancelarAssinatura, getPlanoDoDono, solicitarAssinaturaCompleto } from "@/db/queries/pagamentos";
import { getUsuarioAtual } from "@/lib/auth";
import { precoProximaCobranca, PRECO_COMPLETO_PROMO } from "@/lib/planos";
import { gerarPixParaCobranca } from "@/lib/pix";

export async function assinarCompleto() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  // Confere se existe algum jeito de pagar antes de criar o pagamento
  // pendente: sem Pix nem link configurado, não tem sentido abrir a cobrança.
  const { assinatura } = await getPlanoDoDono(usuario.id);
  const valorEsperado = precoProximaCobranca(assinatura?.cobrancasPagas ?? 0);
  const link =
    valorEsperado === PRECO_COMPLETO_PROMO
      ? process.env.INFINITEPAY_LINK_COMPLETO_PROMO
      : process.env.INFINITEPAY_LINK_COMPLETO;
  const pix = gerarPixParaCobranca(valorEsperado);
  if (!link && !pix) {
    return { valor: valorEsperado, link: null, pix: null };
  }

  const pagamento = await solicitarAssinaturaCompleto(usuario.id);
  revalidatePath("/painel/plano");
  return { valor: pagamento.valor, link: link ?? null, pix };
}

export async function cancelarPlano() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await cancelarAssinatura(usuario.id);
  revalidatePath("/painel/plano");
}
