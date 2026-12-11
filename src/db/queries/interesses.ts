import { and, eq, gte, sql } from "drizzle-orm";

import { withDb } from "@/db";
import { denuncias, espacos, historico, interesses } from "@/db/schema";

const HOJE_CAMPO_GRANDE = sql`(now() at time zone 'America/Campo_Grande')::date`;

export const LIMITE_INTERESSES_POR_TELEFONE_DIA = 3;

export type NovoInteresse = {
  espacoId: string;
  dataDesejada: string;
  horaInicio?: string;
  horaFim?: string;
  pessoas: number;
  tipoEvento?: string;
  nome: string;
  telefone: string;
  mensagem?: string;
};

export async function criarInteresse(dados: NovoInteresse) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select({ id: espacos.id, donoId: espacos.donoId })
      .from(espacos)
      .where(and(eq(espacos.id, dados.espacoId), eq(espacos.status, "publicado")))
      .limit(1);
    if (!espaco) throw new Error("Espaço não encontrado");

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(interesses)
      .where(
        and(
          eq(interesses.telefone, dados.telefone),
          gte(sql`${interesses.criadoEm}::date`, HOJE_CAMPO_GRANDE),
        ),
      );
    if (total >= LIMITE_INTERESSES_POR_TELEFONE_DIA) {
      throw new Error("Limite de interesses por telefone no dia atingido. Tente amanhã.");
    }

    const [interesse] = await db
      .insert(interesses)
      .values({ ...dados, consentimento: true })
      .returning();

    await db.insert(historico).values({
      espacoId: espaco.id,
      donoId: espaco.donoId,
      evento: "interesse_recebido",
      dados: { interesseId: interesse.id },
    });

    return interesse;
  });
}

export type NovaDenuncia = {
  espacoId: string;
  motivo: "golpe" | "informacao_falsa" | "nao_existe" | "outro";
  descricao?: string;
  telefone?: string;
};

export async function criarDenuncia(dados: NovaDenuncia) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select({ id: espacos.id, donoId: espacos.donoId })
      .from(espacos)
      .where(and(eq(espacos.id, dados.espacoId), eq(espacos.status, "publicado")))
      .limit(1);
    if (!espaco) throw new Error("Espaço não encontrado");

    await db.insert(denuncias).values(dados);

    if (dados.motivo === "golpe") {
      // Só conta denúncias "aberta": uma arquivada pelo admin não deve voltar
      // a pausar o anúncio quando uma denúncia nova chega depois.
      const [{ total }] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(denuncias)
        .where(
          and(
            eq(denuncias.espacoId, espaco.id),
            eq(denuncias.motivo, "golpe"),
            eq(denuncias.status, "aberta"),
          ),
        );

      // Duas denúncias de golpe pausam o anúncio até a análise do admin.
      if (total >= 2) {
        await db
          .update(espacos)
          .set({ status: "pausado", motivoStatus: "Pausado automaticamente: 2+ denúncias de golpe" })
          .where(eq(espacos.id, espaco.id));

        await db.insert(historico).values({
          espacoId: espaco.id,
          donoId: espaco.donoId,
          evento: "anuncio_pausado",
          dados: { motivo: "denuncias_golpe" },
        });
      }
    }
  });
}
