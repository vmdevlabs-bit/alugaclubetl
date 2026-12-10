import { and, desc, eq } from "drizzle-orm";

import { type DbOrTx, withDb } from "@/db";
import { espacos, historico, impulsos } from "@/db/schema";
import { hojeCampoGrande } from "@/lib/datas";
import { periodoImpulso, type TipoImpulso } from "@/lib/impulsos";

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

// Impulsionamento é um diferencial do Aluga Clube nas redes sociais, não um
// produto cobrado: pedir já agenda na fila do admin, sem pagamento envolvido.
export async function solicitarImpulso(donoId: string, tipo: TipoImpulso) {
  return withDb(async (db) => {
    const espaco = await getEspacoDoDono(db, donoId);
    if (!espaco) throw new Error("Você ainda não cadastrou um espaço.");
    if (espaco.status !== "publicado") {
      throw new Error("Seu anúncio precisa estar publicado para pedir um impulso.");
    }

    // Evita duplicar se o dono já tem um pedido do mesmo tipo esperando publicação.
    const [pendente] = await db
      .select()
      .from(impulsos)
      .where(and(eq(impulsos.espacoId, espaco.id), eq(impulsos.tipo, tipo), eq(impulsos.status, "agendado")))
      .limit(1);
    if (pendente) return pendente;

    const { inicio, fim } = periodoImpulso(tipo, hojeCampoGrande());
    const [impulso] = await db
      .insert(impulsos)
      .values({ espacoId: espaco.id, tipo, inicio, fim, status: "agendado", gratisDoPlano: true })
      .returning();

    await db.insert(historico).values({
      espacoId: espaco.id,
      donoId,
      evento: "impulso_solicitado",
      dados: { tipo },
    });

    return impulso;
  });
}
