import { and, desc, eq } from "drizzle-orm";

import { withDb } from "@/db";
import { assinaturas, espacos, historico, pagamentos } from "@/db/schema";
import { precoProximaCobranca } from "@/lib/planos";
import { PRECO_VERIFICACAO } from "@/lib/verificacao";

export async function getPlanoDoDono(donoId: string) {
  return withDb(async (db) => {
    const [assinatura] = await db
      .select()
      .from(assinaturas)
      .where(eq(assinaturas.donoId, donoId))
      .limit(1);

    const historicoPagamentos = await db
      .select()
      .from(pagamentos)
      .where(and(eq(pagamentos.donoId, donoId), eq(pagamentos.tipo, "assinatura")))
      .orderBy(desc(pagamentos.criadoEm));

    return { assinatura: assinatura ?? null, pagamentos: historicoPagamentos };
  });
}

export async function solicitarAssinatura(donoId: string, planoDesejado: "basico" | "plus" | "pro") {
  return withDb(async (db) => {
    const [pendente] = await db
      .select()
      .from(pagamentos)
      .where(
        and(eq(pagamentos.donoId, donoId), eq(pagamentos.tipo, "assinatura"), eq(pagamentos.pago, false)),
      )
      .orderBy(desc(pagamentos.criadoEm))
      .limit(1);
    if (pendente && pendente.plano === planoDesejado) return pendente;
    // Pagamento pendente de outro plano (mudou de ideia): descarta e abre um novo.
    if (pendente) await db.delete(pagamentos).where(eq(pagamentos.id, pendente.id));

    const [assinatura] = await db
      .select({ cobrancasPagas: assinaturas.cobrancasPagas })
      .from(assinaturas)
      .where(eq(assinaturas.donoId, donoId))
      .limit(1);

    const valor = precoProximaCobranca(planoDesejado, assinatura?.cobrancasPagas ?? 0);

    const [pagamento] = await db
      .insert(pagamentos)
      .values({ donoId, tipo: "assinatura", plano: planoDesejado, valor })
      .returning();
    return pagamento;
  });
}

export async function solicitarVerificacao(donoId: string) {
  return withDb(async (db) => {
    const [pendente] = await db
      .select()
      .from(pagamentos)
      .where(and(eq(pagamentos.donoId, donoId), eq(pagamentos.tipo, "verificacao"), eq(pagamentos.pago, false)))
      .orderBy(desc(pagamentos.criadoEm))
      .limit(1);
    if (pendente) return pendente;

    const [espaco] = await db.select({ id: espacos.id }).from(espacos).where(eq(espacos.donoId, donoId)).limit(1);
    if (!espaco) throw new Error("Você ainda não cadastrou um espaço.");

    const [pagamento] = await db
      .insert(pagamentos)
      .values({ donoId, tipo: "verificacao", referenciaId: espaco.id, valor: PRECO_VERIFICACAO })
      .returning();
    return pagamento;
  });
}

export async function cancelarAssinatura(donoId: string) {
  return withDb(async (db) => {
    await db
      .update(assinaturas)
      .set({ status: "cancelada", atualizadoEm: new Date() })
      .where(eq(assinaturas.donoId, donoId));

    await db.insert(historico).values({
      donoId,
      evento: "plano_alterado",
      dados: { para: "cancelada" },
    });
  });
}
