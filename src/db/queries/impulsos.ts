import { and, desc, eq, gte, sql } from "drizzle-orm";

import { type DbOrTx, withDb } from "@/db";
import { assinaturas, espacos, historico, impulsos, pagamentos } from "@/db/schema";
import { hojeCampoGrande } from "@/lib/datas";
import { linkPagamentoImpulso, periodoImpulso, PRECOS_IMPULSO, type TipoImpulso } from "@/lib/impulsos";
import { temAcessoCompleto } from "@/lib/planos";

async function getEspacoDoDono(db: DbOrTx, donoId: string) {
  const [espaco] = await db
    .select({ id: espacos.id, status: espacos.status })
    .from(espacos)
    .where(eq(espacos.donoId, donoId))
    .limit(1);
  return espaco ?? null;
}

export async function listarImpulsosDoDono(donoId: string) {
  return withDb(async (db) => {
    const espaco = await getEspacoDoDono(db, donoId);
    if (!espaco) return [];
    return db.select().from(impulsos).where(eq(impulsos.espacoId, espaco.id)).orderBy(desc(impulsos.criadoEm));
  });
}

export async function impulsoGratisDisponivel(donoId: string) {
  return withDb(async (db) => {
    const [assinatura] = await db
      .select({ plano: assinaturas.plano, status: assinaturas.status, proximaCobranca: assinaturas.proximaCobranca })
      .from(assinaturas)
      .where(eq(assinaturas.donoId, donoId))
      .limit(1);
    if (!temAcessoCompleto(assinatura, hojeCampoGrande())) return false;

    const espaco = await getEspacoDoDono(db, donoId);
    if (!espaco) return false;

    return !(await usadoEsteMes(db, espaco.id));
  });
}

async function usadoEsteMes(db: DbOrTx, espacoId: string) {
  // Mesma ideia de HOJE_CAMPO_GRANDE em publico.ts: compara o dia no fuso de
  // Três Lagoas, não em UTC (senão a virada do mês erra por ~3h).
  const primeiroDiaMes = `${hojeCampoGrande().slice(0, 7)}-01`;
  const criadoEmCampoGrande = sql`(${impulsos.criadoEm} at time zone 'America/Campo_Grande')::date`;
  const [usado] = await db
    .select({ id: impulsos.id })
    .from(impulsos)
    .where(
      and(
        eq(impulsos.espacoId, espacoId),
        eq(impulsos.gratisDoPlano, true),
        gte(criadoEmCampoGrande, primeiroDiaMes),
      ),
    )
    .limit(1);
  return Boolean(usado);
}

export class SemImpulsoGratisError extends Error {
  constructor() {
    super("Impulso grátis indisponível (exige plano Completo ativo, 1 por mês).");
  }
}

// Trava a linha de assinaturas do dono: duas chamadas concorrentes serializam
// aqui, então a segunda só enxerga "já usado este mês" depois que a primeira
// já tiver inserido o impulso — sem isso, duplo clique criaria 2 grátis.
export async function usarImpulsoGratis(donoId: string) {
  return withDb(async (db) => {
    return db.transaction(async (tx) => {
      const [assinatura] = await tx
        .select({ plano: assinaturas.plano, status: assinaturas.status, proximaCobranca: assinaturas.proximaCobranca })
        .from(assinaturas)
        .where(eq(assinaturas.donoId, donoId))
        .for("update")
        .limit(1);
      if (!temAcessoCompleto(assinatura, hojeCampoGrande())) throw new SemImpulsoGratisError();

      const espaco = await getEspacoDoDono(tx, donoId);
      if (!espaco) throw new Error("Você ainda não cadastrou um espaço.");
      if (await usadoEsteMes(tx, espaco.id)) throw new SemImpulsoGratisError();

      const { inicio, fim } = periodoImpulso("semana", hojeCampoGrande());
      const [impulso] = await tx
        .insert(impulsos)
        .values({ espacoId: espaco.id, tipo: "semana", inicio, fim, status: "agendado", gratisDoPlano: true })
        .returning();

      await tx.insert(historico).values({
        espacoId: espaco.id,
        donoId,
        evento: "impulso_comprado",
        dados: { tipo: "semana", gratis: true },
      });

      return impulso;
    });
  });
}

// Reaproveita um impulso do mesmo tipo ainda não pago (evita linha duplicada
// em duplo clique), igual ao padrão de solicitarAssinaturaCompleto.
export async function comprarImpulso(donoId: string, tipo: TipoImpulso) {
  return withDb(async (db) => {
    const espaco = await getEspacoDoDono(db, donoId);
    if (!espaco) throw new Error("Você ainda não cadastrou um espaço.");
    if (espaco.status !== "publicado") {
      throw new Error("Seu anúncio precisa estar publicado para comprar um impulso.");
    }

    const link = linkPagamentoImpulso(tipo);
    const valor = PRECOS_IMPULSO[tipo];
    if (!link) return { valor, link: null };

    const [pendente] = await db
      .select({ id: pagamentos.id, valor: pagamentos.valor })
      .from(pagamentos)
      .innerJoin(impulsos, eq(impulsos.id, pagamentos.referenciaId))
      .where(
        and(
          eq(pagamentos.donoId, donoId),
          eq(pagamentos.tipo, "impulso"),
          eq(pagamentos.pago, false),
          eq(impulsos.tipo, tipo),
        ),
      )
      .limit(1);
    if (pendente) return { valor: pendente.valor, link };

    return db.transaction(async (tx) => {
      const [impulso] = await tx
        .insert(impulsos)
        .values({ espacoId: espaco.id, tipo, status: "aguardando_pagamento" })
        .returning();

      const [pagamento] = await tx
        .insert(pagamentos)
        .values({ donoId, tipo: "impulso", referenciaId: impulso.id, valor })
        .returning();

      return { valor: pagamento.valor, link };
    });
  });
}
