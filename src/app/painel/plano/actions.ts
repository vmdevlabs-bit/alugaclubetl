"use server";

import { revalidatePath } from "next/cache";

import { cancelarAssinatura, getPlanoDoDono, solicitarAssinaturaCompleto } from "@/db/queries/pagamentos";
import { getUsuarioAtual } from "@/lib/auth";
import { precoProximaCobranca, PRECO_COMPLETO_PROMO } from "@/lib/planos";

export async function assinarCompleto() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  // Confere o link antes de criar o pagamento pendente: sem link configurado,
  // não tem sentido abrir uma cobrança que o dono não consegue pagar.
  const { assinatura } = await getPlanoDoDono(usuario.id);
  const valorEsperado = precoProximaCobranca(assinatura?.cobrancasPagas ?? 0);
  const link =
    valorEsperado === PRECO_COMPLETO_PROMO
      ? process.env.INFINITEPAY_LINK_COMPLETO_PROMO
      : process.env.INFINITEPAY_LINK_COMPLETO;
  if (!link) {
    return { valor: valorEsperado, link: null };
  }

  const pagamento = await solicitarAssinaturaCompleto(usuario.id);
  revalidatePath("/painel/plano");
  return { valor: pagamento.valor, link };
}

export async function cancelarPlano() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await cancelarAssinatura(usuario.id);
  revalidatePath("/painel/plano");
}
