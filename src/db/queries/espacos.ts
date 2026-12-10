import { and, asc, desc, eq } from "drizzle-orm";

import { type Db, withDb } from "@/db";
import { assinaturas, espacos, fotos, historico } from "@/db/schema";
import { FOTOS_MAX } from "@/lib/fotos";

export { FOTOS_MIN, FOTOS_MAX } from "@/lib/fotos";

function slugify(nome: string) {
  return (
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "espaco"
  );
}

export async function getAssinaturaDoDono(donoId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({
        plano: assinaturas.plano,
        status: assinaturas.status,
        proximaCobranca: assinaturas.proximaCobranca,
        cobrancasPagas: assinaturas.cobrancasPagas,
      })
      .from(assinaturas)
      .where(eq(assinaturas.donoId, donoId))
      .limit(1);
    return linha ?? null;
  });
}

export async function getMeuEspaco(donoId: string) {
  return withDb(async (db) => {
    const [espaco] = await db.select().from(espacos).where(eq(espacos.donoId, donoId)).limit(1);
    if (!espaco) return null;

    const fotosDoEspaco = await db
      .select()
      .from(fotos)
      .where(eq(fotos.espacoId, espaco.id))
      .orderBy(asc(fotos.ordem));

    return { ...espaco, fotos: fotosDoEspaco };
  });
}

export type DadosEspaco = {
  nome: string;
  tipo: (typeof espacos.$inferInsert)["tipo"];
  bairro: string;
  endereco: string;
  capacidade: number;
  precoAPartir?: string;
  descricao?: string;
  estrutura: string[];
  regras?: string;
  whatsapp: string;
  declarouAutorizacao: boolean;
};

export async function salvarMeuEspaco(donoId: string, dados: DadosEspaco) {
  return withDb(async (db) => {
    const [existente] = await db
      .select({ id: espacos.id })
      .from(espacos)
      .where(eq(espacos.donoId, donoId))
      .limit(1);

    if (existente) return atualizarEspacoComDb(db, donoId, existente.id, dados);
    return criarEspacoComDb(db, donoId, dados);
  });
}

// Pra uso de /admin/meus-espacos: aqui 1 dono pode ter vários espaços, então
// precisa do espacoId explícito em vez do "o único espaço desse dono" que
// salvarMeuEspaco assume.
export async function criarEspaco(donoId: string, dados: DadosEspaco) {
  return withDb((db) => criarEspacoComDb(db, donoId, dados));
}

export async function atualizarEspaco(donoId: string, espacoId: string, dados: DadosEspaco) {
  return withDb((db) => atualizarEspacoComDb(db, donoId, espacoId, dados));
}

async function criarEspacoComDb(db: Db, donoId: string, dados: DadosEspaco) {
  const base = slugify(dados.nome);
  let slug = base;
  for (let sufixo = 2; ; sufixo++) {
    const [colisao] = await db.select({ id: espacos.id }).from(espacos).where(eq(espacos.slug, slug)).limit(1);
    if (!colisao) break;
    slug = `${base}-${sufixo}`;
  }

  const [criado] = await db
    .insert(espacos)
    .values({ donoId, slug, ...dados })
    .returning();

  await db.insert(historico).values({
    espacoId: criado.id,
    donoId,
    evento: "anuncio_criado",
  });

  return criado;
}

async function atualizarEspacoComDb(db: Db, donoId: string, espacoId: string, dados: DadosEspaco) {
  // Edição enquanto em análise "limpa" o pedido de correção: sinaliza pro
  // admin que o anúncio foi atualizado e está pronto pra ser revisto de novo.
  const [atual] = await db.select({ status: espacos.status }).from(espacos).where(eq(espacos.id, espacoId)).limit(1);

  const [atualizado] = await db
    .update(espacos)
    .set({
      ...dados,
      ...(atual?.status === "em_analise" ? { motivoStatus: null } : {}),
      atualizadoEm: new Date(),
    })
    .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
    .returning();
  if (!atualizado) throw new Error("Espaço não encontrado.");
  return atualizado;
}

export async function listarEspacosDoDono(donoId: string) {
  return withDb(async (db) => {
    return db
      .select({
        id: espacos.id,
        slug: espacos.slug,
        nome: espacos.nome,
        bairro: espacos.bairro,
        status: espacos.status,
        criadoEm: espacos.criadoEm,
      })
      .from(espacos)
      .where(eq(espacos.donoId, donoId))
      .orderBy(desc(espacos.criadoEm));
  });
}

export async function getEspacoDoDonoPorId(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select()
      .from(espacos)
      .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
      .limit(1);
    if (!espaco) return null;

    const fotosDoEspaco = await db
      .select()
      .from(fotos)
      .where(eq(fotos.espacoId, espaco.id))
      .orderBy(asc(fotos.ordem));

    return { ...espaco, fotos: fotosDoEspaco };
  });
}

// Coordenada vem do GPS do navegador de quem está no espaço (dono), não de
// geocodificação do endereço — é bem mais precisa pra zona rural/rodovia.
export async function salvarLocalizacao(donoId: string, latitude: number, longitude: number) {
  return withDb(async (db) => {
    const [atualizado] = await db
      .update(espacos)
      .set({ latitude, longitude, atualizadoEm: new Date() })
      .where(eq(espacos.donoId, donoId))
      .returning({ id: espacos.id });
    if (!atualizado) throw new Error("Espaço não encontrado.");
    return atualizado;
  });
}

export async function verificarDono(db: Db, donoId: string, espacoId: string) {
  const [espaco] = await db
    .select({ id: espacos.id })
    .from(espacos)
    .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
    .limit(1);
  return Boolean(espaco);
}

export async function contarFotos(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    if (!(await verificarDono(db, donoId, espacoId))) return null;
    const lista = await db.select({ id: fotos.id }).from(fotos).where(eq(fotos.espacoId, espacoId));
    return lista.length;
  });
}

export async function adicionarFoto(donoId: string, espacoId: string, caminho: string) {
  return withDb(async (db) => {
    if (!(await verificarDono(db, donoId, espacoId))) {
      throw new Error("Espaço não encontrado");
    }

    // O caminho precisa estar dentro da pasta do próprio espaço: impede registrar
    // (e depois excluir, via removerFoto) um arquivo de outro dono.
    const caminhoEsperado = new RegExp(`^${espacoId}/[0-9a-f-]{36}\\.webp$`);
    if (!caminhoEsperado.test(caminho)) {
      throw new Error("Caminho de foto inválido");
    }

    const existentes = await db.select({ id: fotos.id }).from(fotos).where(eq(fotos.espacoId, espacoId));
    if (existentes.length >= FOTOS_MAX) {
      throw new Error(`Máximo de ${FOTOS_MAX} fotos por anúncio`);
    }

    const [foto] = await db
      .insert(fotos)
      .values({ espacoId, caminho, ordem: existentes.length })
      .returning();
    return foto;
  });
}

export async function removerFoto(donoId: string, espacoId: string, fotoId: string) {
  return withDb(async (db) => {
    if (!(await verificarDono(db, donoId, espacoId))) {
      throw new Error("Espaço não encontrado");
    }
    const [removida] = await db
      .delete(fotos)
      .where(and(eq(fotos.id, fotoId), eq(fotos.espacoId, espacoId)))
      .returning();
    return removida ?? null;
  });
}
