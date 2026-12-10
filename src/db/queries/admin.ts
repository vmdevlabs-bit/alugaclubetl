import { and, asc, desc, eq, gte, sql } from "drizzle-orm";

import { withDb } from "@/db";
import { assinaturas, authUsers, espacos, historico, pagamentos, perfis } from "@/db/schema";
import { hojeCampoGrande, maiorData, somarMeses } from "@/lib/datas";
import { planoEfetivo } from "@/lib/planos";

export async function getResumoClientes() {
  return withDb(async (db) => {
    const [{ total: totalDonos }] = await db
      .select({ total: sql<number>`count(*)` })
      .from(perfis)
      .where(eq(perfis.papel, "dono"));

    const [{ total: novosUltimos30Dias }] = await db
      .select({ total: sql<number>`count(*)` })
      .from(perfis)
      .where(and(eq(perfis.papel, "dono"), gte(perfis.criadoEm, sql`now() - interval '30 days'`)));

    const porStatusLinhas = await db
      .select({ status: espacos.status, total: sql<number>`count(*)` })
      .from(espacos)
      .groupBy(espacos.status);

    const porStatus = { em_analise: 0, publicado: 0, pausado: 0, removido: 0 };
    for (const linha of porStatusLinhas) porStatus[linha.status] = Number(linha.total);

    return { totalDonos: Number(totalDonos), novosUltimos30Dias: Number(novosUltimos30Dias), porStatus };
  });
}

export async function listarMaisVisitados(limite = 10) {
  return withDb(async (db) => {
    return db
      .select({
        id: espacos.id,
        nome: espacos.nome,
        bairro: espacos.bairro,
        status: espacos.status,
        visualizacoes: espacos.visualizacoes,
      })
      .from(espacos)
      .where(gte(espacos.visualizacoes, 1))
      .orderBy(desc(espacos.visualizacoes))
      .limit(limite);
  });
}

export async function getResumoFinanceiro() {
  return withDb(async (db) => {
    const hoje = hojeCampoGrande();
    const primeiroDiaMes = `${hoje.slice(0, 7)}-01`;

    const todasAssinaturas = await db
      .select({ plano: assinaturas.plano, status: assinaturas.status, proximaCobranca: assinaturas.proximaCobranca })
      .from(assinaturas);

    const assinaturasAtivas = todasAssinaturas.filter((a) => planoEfetivo(a, hoje) !== "basico").length;
    // "Inadimplente" independe do acesso já ter caído pro Básico: é qualquer
    // assinatura Plus/Pro ativa com cobrança vencida (inclui quem ainda está
    // na carência dos 7 dias).
    const inadimplentes = todasAssinaturas.filter(
      (a) => a.plano !== "basico" && a.status === "ativa" && !!a.proximaCobranca && hoje > a.proximaCobranca,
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

    return {
      assinaturasAtivas,
      inadimplentes,
      pagamentosDoMes: pagamentosMes.total,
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
        const planoSolicitado = pago.plano ?? "basico";

        const [assinatura] = await tx
          .select()
          .from(assinaturas)
          .where(eq(assinaturas.donoId, pago.donoId))
          .limit(1);

        const planoAnterior = assinatura?.plano;
        const baseProximaCobranca = assinatura?.proximaCobranca
          ? maiorData(hoje, assinatura.proximaCobranca)
          : hoje;
        const proximaCobranca = somarMeses(baseProximaCobranca, 1);

        // Primeira assinatura desse dono (nunca pagou nada antes): o cadastro
        // não cria mais essa linha de graça, então pode não existir ainda.
        if (assinatura) {
          await tx
            .update(assinaturas)
            .set({
              plano: planoSolicitado,
              status: "ativa",
              cobrancasPagas: sql`${assinaturas.cobrancasPagas} + 1`,
              proximaCobranca,
              atualizadoEm: new Date(),
            })
            .where(eq(assinaturas.donoId, pago.donoId));
        } else {
          await tx.insert(assinaturas).values({
            donoId: pago.donoId,
            plano: planoSolicitado,
            status: "ativa",
            cobrancasPagas: 1,
            proximaCobranca,
          });
        }

        if (planoAnterior !== planoSolicitado) {
          await tx.insert(historico).values({
            donoId: pago.donoId,
            evento: "plano_alterado",
            dados: { para: planoSolicitado },
          });
        }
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
