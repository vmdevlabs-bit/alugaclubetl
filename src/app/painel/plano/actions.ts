"use server";

import { revalidatePath } from "next/cache";

import { cancelarAssinatura, solicitarAssinatura } from "@/db/queries/pagamentos";
import { getUsuarioAtual } from "@/lib/auth";
import { precoDoPlano } from "@/lib/planos";
import { gerarPixParaCobranca } from "@/lib/pix";

// process.env só é lido dentro da função (nunca no topo do módulo): no
// Workers/OpenNext as env vars só são injetadas por request, não na carga
// do módulo.
function linkInfinitepay(plano: "basico" | "plus" | "pro"): string | undefined {
  if (plano === "basico") return process.env.INFINITEPAY_LINK_BASICO;
  if (plano === "pro") return process.env.INFINITEPAY_LINK_PRO;
  return process.env.INFINITEPAY_LINK_PLUS;
}

export async function assinarPlano(planoDesejado: "basico" | "plus" | "pro") {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  // Confere se existe algum jeito de pagar antes de criar o pagamento
  // pendente: sem Pix nem link configurado, não tem sentido abrir a cobrança.
  const valorEsperado = precoDoPlano(planoDesejado);
  const link = linkInfinitepay(planoDesejado);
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
