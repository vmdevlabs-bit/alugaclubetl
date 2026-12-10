import { asc, eq } from "drizzle-orm";

import { withDb } from "@/db";
import { denuncias, espacos, historico } from "@/db/schema";

export async function listarDenunciasAbertas() {
  return withDb(async (db) => {
    return db
      .select({
        id: denuncias.id,
        espacoId: denuncias.espacoId,
        espacoNome: espacos.nome,
        motivo: denuncias.motivo,
        descricao: denuncias.descricao,
        telefone: denuncias.telefone,
        criadoEm: denuncias.criadoEm,
      })
      .from(denuncias)
      .innerJoin(espacos, eq(espacos.id, denuncias.espacoId))
      .where(eq(denuncias.status, "aberta"))
      .orderBy(asc(denuncias.criadoEm));
  });
}

export async function arquivarDenuncia(denunciaId: string) {
  return withDb(async (db) => {
    const [arquivada] = await db
      .update(denuncias)
      .set({ status: "arquivada" })
      .where(eq(denuncias.id, denunciaId))
      .returning();
    if (!arquivada) throw new Error("Denúncia não encontrada.");
    return arquivada;
  });
}

export async function pausarEspacoPorDenuncia(denunciaId: string) {
  return withDb(async (db) => {
    return db.transaction(async (tx) => {
      const [denuncia] = await tx
        .update(denuncias)
        .set({ status: "acao_tomada" })
        .where(eq(denuncias.id, denunciaId))
        .returning();
      if (!denuncia) throw new Error("Denúncia não encontrada.");

      const [espaco] = await tx
        .update(espacos)
        .set({ status: "pausado", motivoStatus: `Denúncia: ${denuncia.motivo}`, atualizadoEm: new Date() })
        .where(eq(espacos.id, denuncia.espacoId))
        .returning();

      await tx.insert(historico).values({
        espacoId: denuncia.espacoId,
        donoId: espaco?.donoId,
        evento: "anuncio_pausado",
        dados: { motivo: "denuncia", denunciaId },
      });

      return denuncia;
    });
  });
}
