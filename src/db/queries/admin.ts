import { and, asc, eq, sql } from "drizzle-orm";

import { withDb } from "@/db";
import { assinaturas, authUsers, espacos, historico, pagamentos, perfis } from "@/db/schema";
import { maiorData, somarMeses } from "@/lib/datas";

export async function listarPagamentosPendentes() {
  return withDb(async (db) => {
    return db
      .select({
        id: pagamentos.id,
        donoId: pagamentos.donoId,
        tipo: pagamentos.tipo,
        valor: pagamentos.valor,
        criadoEm: pagamentos.criadoEm,
        donoNome: perfis.nome,
        donoEmail: authUsers.email,
        espacoNome: espacos.nome,
      })
      .from(pagamentos)
      .innerJoin(perfis, eq(perfis.id, pagamentos.donoId))
      .innerJoin(authUsers, eq(authUsers.id, pagamentos.donoId))
      .leftJoin(espacos, eq(espacos.donoId, pagamentos.donoId))
      .where(eq(pagamentos.pago, false))
      .orderBy(asc(pagamentos.criadoEm));
  });
}

export async function confirmarPagamento(pagamentoId: string, hoje: string) {
  return withDb(async (db) => {
    return db.transaction(async (tx) => {
      const [pago] = await tx
        .update(pagamentos)
        .set({ pago: true, pagoEm: new Date() })
        .where(and(eq(pagamentos.id, pagamentoId), eq(pagamentos.pago, false)))
        .returning();
      if (!pago) throw new Error("Pagamento não encontrado ou já confirmado.");

      if (pago.tipo === "assinatura") {
        const [assinatura] = await tx
          .select()
          .from(assinaturas)
          .where(eq(assinaturas.donoId, pago.donoId))
          .limit(1);

        const planoAnterior = assinatura?.plano;
        const baseProximaCobranca = assinatura?.proximaCobranca
          ? maiorData(hoje, assinatura.proximaCobranca)
          : hoje;

        await tx
          .update(assinaturas)
          .set({
            plano: "completo",
            status: "ativa",
            cobrancasPagas: sql`${assinaturas.cobrancasPagas} + 1`,
            proximaCobranca: somarMeses(baseProximaCobranca, 1),
            atualizadoEm: new Date(),
          })
          .where(eq(assinaturas.donoId, pago.donoId));

        if (planoAnterior !== "completo") {
          await tx.insert(historico).values({
            donoId: pago.donoId,
            evento: "plano_alterado",
            dados: { para: "completo" },
          });
        }
      }

      await tx.insert(historico).values({
        donoId: pago.donoId,
        evento: "pagamento_confirmado",
        dados: { pagamentoId: pago.id, tipo: pago.tipo, valor: pago.valor },
      });

      return pago;
    });
  });
}
