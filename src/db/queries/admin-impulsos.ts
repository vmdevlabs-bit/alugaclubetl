import { and, asc, eq, sql } from "drizzle-orm";

import { type DbOrTx, withDb } from "@/db";
import { espacos, historico, impulsos, perfis } from "@/db/schema";
import { hojeCampoGrande } from "@/lib/datas";
import { MAX_PUBLICACOES_POR_DIA, periodoImpulso, type TipoImpulso } from "@/lib/impulsos";

// Quem decide divulgar um espaço nas redes sociais é o admin — o dono não
// pede. Cria direto como "agendado", sem pagamento.
export async function criarImpulsoAdmin(espacoId: string, tipo: TipoImpulso) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select({ id: espacos.id, status: espacos.status, donoId: espacos.donoId })
      .from(espacos)
      .where(eq(espacos.id, espacoId))
      .limit(1);
    if (!espaco) throw new Error("Espaço não encontrado.");
    if (espaco.status !== "publicado") throw new Error("Só dá pra divulgar um anúncio publicado.");

    // Evita duplicar se já existe um pedido do mesmo tipo esperando publicação.
    const [pendente] = await db
      .select()
      .from(impulsos)
      .where(and(eq(impulsos.espacoId, espacoId), eq(impulsos.tipo, tipo), eq(impulsos.status, "agendado")))
      .limit(1);
    if (pendente) return pendente;

    const { inicio, fim } = periodoImpulso(tipo, hojeCampoGrande());
    const [impulso] = await db
      .insert(impulsos)
      .values({ espacoId, tipo, inicio, fim, status: "agendado", gratisDoPlano: true })
      .returning();

    await db.insert(historico).values({
      espacoId,
      donoId: espaco.donoId,
      evento: "impulso_programado",
      dados: { tipo },
    });

    return impulso;
  });
}

export async function listarFilaImpulsos() {
  return withDb(async (db) => {
    return db
      .select({
        id: impulsos.id,
        tipo: impulsos.tipo,
        inicio: impulsos.inicio,
        fim: impulsos.fim,
        espacoNome: espacos.nome,
        donoNome: perfis.nome,
      })
      .from(impulsos)
      .innerJoin(espacos, eq(espacos.id, impulsos.espacoId))
      .innerJoin(perfis, eq(perfis.id, espacos.donoId))
      .where(eq(impulsos.status, "agendado"))
      .orderBy(asc(impulsos.inicio));
  });
}

// Quantas publicações já saíram hoje — teto é capacidade do admin de postar
// nas redes, não depende de cobrança (impulso não é mais pago).
async function publicacoesHoje(db: DbOrTx) {
  const hoje = hojeCampoGrande();
  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(historico)
    .where(
      and(
        eq(historico.evento, "impulso_publicado"),
        sql`(${historico.criadoEm} at time zone 'America/Campo_Grande')::date = ${hoje}::date`,
      ),
    );
  return total;
}

export async function marcarImpulsoPublicado(impulsoId: string) {
  return withDb(async (db) => {
    return db.transaction(async (tx) => {
      const [impulso] = await tx
        .select({
          id: impulsos.id,
          tipo: impulsos.tipo,
          inicio: impulsos.inicio,
          status: impulsos.status,
          espacoId: impulsos.espacoId,
        })
        .from(impulsos)
        .where(eq(impulsos.id, impulsoId))
        .limit(1);
      if (!impulso || impulso.status !== "agendado") {
        throw new Error("Impulso não encontrado ou já publicado.");
      }

      if ((await publicacoesHoje(tx)) >= MAX_PUBLICACOES_POR_DIA) {
        throw new Error(`Limite de ${MAX_PUBLICACOES_POR_DIA} publicações por dia atingido.`);
      }

      const hoje = hojeCampoGrande();
      // Se a publicação atrasou (passou do início agendado), recalcula o
      // período a partir de hoje — senão o atraso do admin "come" dias pagos.
      const atrasou = Boolean(impulso.inicio) && hoje > impulso.inicio!;
      const base = atrasou ? hoje : (impulso.inicio ?? hoje);
      const { inicio, fim } = periodoImpulso(impulso.tipo as TipoImpulso, base);

      const [publicado] = await tx
        .update(impulsos)
        .set({ status: "publicado", inicio, fim })
        .where(and(eq(impulsos.id, impulsoId), eq(impulsos.status, "agendado")))
        .returning();
      if (!publicado) throw new Error("Impulso não encontrado ou já publicado.");

      const [espaco] = await tx.select({ donoId: espacos.donoId }).from(espacos).where(eq(espacos.id, impulso.espacoId)).limit(1);

      await tx.insert(historico).values({
        espacoId: impulso.espacoId,
        donoId: espaco?.donoId,
        evento: "impulso_publicado",
        dados: { impulsoId: impulso.id },
      });

      return publicado;
    });
  });
}
