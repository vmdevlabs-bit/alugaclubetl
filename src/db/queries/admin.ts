import { and, asc, eq, sql } from "drizzle-orm";

import { withDb } from "@/db";
import { assinaturas, authUsers, espacos, historico, impulsos, pagamentos, perfis } from "@/db/schema";
import { hojeCampoGrande, maiorData, somarMeses } from "@/lib/datas";
import { periodoImpulso, type TipoImpulso } from "@/lib/impulsos";
import { temAcessoCompleto } from "@/lib/planos";

export async function getResumoFinanceiro() {
  return withDb(async (db) => {
    const hoje = hojeCampoGrande();
    const primeiroDiaMes = `${hoje.slice(0, 7)}-01`;

    const todasAssinaturas = await db
      .select({ plano: assinaturas.plano, status: assinaturas.status, proximaCobranca: assinaturas.proximaCobranca })
      .from(assinaturas);

    const assinaturasAtivas = todasAssinaturas.filter((a) => temAcessoCompleto(a, hoje)).length;
    // "Inadimplente" independe do acesso já ter caído pro Básico: é qualquer
    // assinatura Completo/ativa com cobrança vencida (inclui quem ainda está
    // na carência dos 7 dias).
    const inadimplentes = todasAssinaturas.filter(
      (a) => a.plano === "completo" && a.status === "ativa" && !!a.proximaCobranca && hoje > a.proximaCobranca,
    ).length;

    const [pagamentosMes] = await db
      .select({ total: sql<string>`coalesce(sum(${pagamentos.valor}), 0)` })
      .from(pagamentos)
      .where(
        and(
          eq(pagamentos.pago, true),
          sql`(${pagamentos.pagoEm} at time zone 'America/Campo_Grande')::date >= ${primeiroDiaMes}::date`,
        ),
      );

    const [receitaImpulsos] = await db
      .select({ total: sql<string>`coalesce(sum(${pagamentos.valor}), 0)` })
      .from(pagamentos)
      .where(and(eq(pagamentos.pago, true), eq(pagamentos.tipo, "impulso")));

    return {
      assinaturasAtivas,
      inadimplentes,
      pagamentosDoMes: pagamentosMes.total,
      receitaImpulsos: receitaImpulsos.total,
    };
  });
}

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

      if (pago.tipo === "impulso") {
        if (!pago.referenciaId) throw new Error("Pagamento de impulso sem impulso vinculado.");

        const [impulso] = await tx
          .select({ tipo: impulsos.tipo })
          .from(impulsos)
          .where(eq(impulsos.id, pago.referenciaId))
          .limit(1);
        if (!impulso) throw new Error("Impulso não encontrado.");

        const { inicio, fim } = periodoImpulso(impulso.tipo as TipoImpulso, hoje);
        await tx
          .update(impulsos)
          .set({ status: "agendado", inicio, fim })
          .where(and(eq(impulsos.id, pago.referenciaId), eq(impulsos.status, "aguardando_pagamento")));
      }

      // Verificação: só marca o pagamento como pago aqui. O selo em si é
      // aplicado depois, em /admin/verificacoes, após a visita/chamada.

      await tx.insert(historico).values({
        donoId: pago.donoId,
        evento: "pagamento_confirmado",
        dados: { pagamentoId: pago.id, tipo: pago.tipo, valor: pago.valor },
      });

      return pago;
    });
  });
}
