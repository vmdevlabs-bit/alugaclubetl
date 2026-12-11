import { asc, eq, inArray } from "drizzle-orm";

import { withDb } from "@/db";
import { espacos, fotos, historico, perfis } from "@/db/schema";
import { FOTOS_MIN } from "@/lib/fotos";

export async function listarEspacosEmAnalise() {
  return withDb(async (db) => {
    return db
      .select({
        id: espacos.id,
        nome: espacos.nome,
        slug: espacos.slug,
        tipo: espacos.tipo,
        bairro: espacos.bairro,
        motivoStatus: espacos.motivoStatus,
        declarouAutorizacao: espacos.declarouAutorizacao,
        criadoEm: espacos.criadoEm,
        donoNome: perfis.nome,
      })
      .from(espacos)
      .innerJoin(perfis, eq(perfis.id, espacos.donoId))
      .where(eq(espacos.status, "em_analise"))
      .orderBy(asc(espacos.criadoEm));
  });
}

async function listarPorStatus(status: ("publicado" | "pausado" | "removido")[]) {
  return withDb(async (db) => {
    return db
      .select({
        id: espacos.id,
        nome: espacos.nome,
        slug: espacos.slug,
        status: espacos.status,
        motivoStatus: espacos.motivoStatus,
        donoNome: perfis.nome,
      })
      .from(espacos)
      .innerJoin(perfis, eq(perfis.id, espacos.donoId))
      .where(inArray(espacos.status, status))
      .orderBy(asc(espacos.atualizadoEm));
  });
}

export const listarEspacosPublicadosAdmin = () => listarPorStatus(["publicado"]);
export const listarEspacosPausadosOuRemovidos = () => listarPorStatus(["pausado", "removido"]);

async function mudarStatus(
  espacoId: string,
  dados: { status: "publicado" | "pausado" | "removido" | "em_analise"; motivoStatus?: string | null },
  evento: string,
) {
  return withDb(async (db) => {
    const [atualizado] = await db
      .update(espacos)
      .set({
        status: dados.status,
        motivoStatus: dados.motivoStatus ?? null,
        atualizadoEm: new Date(),
      })
      .where(eq(espacos.id, espacoId))
      .returning();
    if (!atualizado) throw new Error("Anúncio não encontrado.");

    await db.insert(historico).values({
      espacoId,
      donoId: atualizado.donoId,
      evento,
      dados: dados.motivoStatus ? { motivo: dados.motivoStatus } : null,
    });

    return atualizado;
  });
}

export async function aprovarEspaco(espacoId: string) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select({ declarouAutorizacao: espacos.declarouAutorizacao, termosAceitosEm: espacos.termosAceitosEm })
      .from(espacos)
      .where(eq(espacos.id, espacoId))
      .limit(1);
    if (!espaco) throw new Error("Anúncio não encontrado.");
    if (!espaco.declarouAutorizacao) {
      throw new Error("O dono ainda não declarou autorização/propriedade do espaço.");
    }
    if (!espaco.termosAceitosEm) {
      throw new Error("O dono ainda não aceitou os Termos de Local/Serviços.");
    }

    const totalFotos = await db.select({ id: fotos.id }).from(fotos).where(eq(fotos.espacoId, espacoId));
    if (totalFotos.length < FOTOS_MIN) {
      throw new Error(`O anúncio precisa de no mínimo ${FOTOS_MIN} fotos para ser aprovado.`);
    }

    return mudarStatus(espacoId, { status: "publicado" }, "anuncio_aprovado");
  });
}

export async function pedirCorrecaoEspaco(espacoId: string, motivo: string) {
  return mudarStatus(espacoId, { status: "em_analise", motivoStatus: motivo }, "anuncio_correcao_solicitada");
}

export async function recusarEspaco(espacoId: string, motivo: string) {
  return mudarStatus(espacoId, { status: "removido", motivoStatus: motivo }, "anuncio_recusado");
}

export async function pausarEspacoAdmin(espacoId: string, motivo?: string) {
  return mudarStatus(espacoId, { status: "pausado", motivoStatus: motivo ?? null }, "anuncio_pausado");
}

export async function removerEspacoAdmin(espacoId: string, motivo?: string) {
  return mudarStatus(espacoId, { status: "removido", motivoStatus: motivo ?? null }, "anuncio_removido");
}

export async function reativarEspaco(espacoId: string) {
  return mudarStatus(espacoId, { status: "publicado" }, "anuncio_reativado");
}
