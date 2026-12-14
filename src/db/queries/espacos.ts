import { and, asc, desc, eq, ne } from "drizzle-orm";

import { type Db, withDb } from "@/db";
import { assinaturas, espacos, fotos, historico } from "@/db/schema";
import { hojeCampoGrande } from "@/lib/datas";
import { FOTOS_MAX } from "@/lib/fotos";
import { limitePublicacoes } from "@/lib/planos";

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
  checkIn?: string;
  checkOut?: string;
  whatsapp: string;
  declarouAutorizacao: boolean;
  // Vira termosAceitosEm = now() na primeira vez que chegar true; depois
  // disso o valor já gravado nunca é sobrescrito (aceite não se revoga).
  aceitouTermos: boolean;
};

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

  const { aceitouTermos, ...resto } = dados;

  const [criado] = await db
    .insert(espacos)
    .values({
      donoId,
      slug,
      ...resto,
      termosAceitosEm: aceitouTermos ? new Date() : null,
    })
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
  const [atual] = await db
    .select({ status: espacos.status, termosAceitosEm: espacos.termosAceitosEm })
    .from(espacos)
    .where(eq(espacos.id, espacoId))
    .limit(1);

  const { aceitouTermos, ...resto } = dados;

  const [atualizado] = await db
    .update(espacos)
    .set({
      ...resto,
      ...(aceitouTermos && !atual?.termosAceitosEm ? { termosAceitosEm: new Date() } : {}),
      ...(atual?.status === "em_analise" ? { motivoStatus: null } : {}),
      atualizadoEm: new Date(),
    })
    .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
    .returning();
  if (!atualizado) throw new Error("Espaço não encontrado.");
  return atualizado;
}

// Pausar/ativar e remover são self-service do próprio dono — sem aprovação
// de admin, igual ele já criou o anúncio sem aprovação prévia. "Removido" não
// tem volta por aqui (sem botão de "desfazer remoção"); "pausado" tem.
export async function pausarEspacoDono(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    const [atualizado] = await db
      .update(espacos)
      .set({ status: "pausado", atualizadoEm: new Date() })
      .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId), eq(espacos.status, "publicado")))
      .returning();
    if (!atualizado) throw new Error("Só dá para desativar um anúncio publicado.");
    await db.insert(historico).values({ espacoId, donoId, evento: "anuncio_pausado_pelo_dono" });
    return atualizado;
  });
}

export async function ativarEspacoDono(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    const [atualizado] = await db
      .update(espacos)
      .set({ status: "publicado", atualizadoEm: new Date() })
      .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId), eq(espacos.status, "pausado")))
      .returning();
    if (!atualizado) throw new Error("Só dá para ativar um anúncio desativado.");
    await db.insert(historico).values({ espacoId, donoId, evento: "anuncio_ativado_pelo_dono" });
    return atualizado;
  });
}

export async function removerEspacoDono(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    const [atualizado] = await db
      .update(espacos)
      .set({ status: "removido", atualizadoEm: new Date() })
      .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId), ne(espacos.status, "removido")))
      .returning();
    if (!atualizado) throw new Error("Esse anúncio já foi removido.");
    await db.insert(historico).values({ espacoId, donoId, evento: "anuncio_removido_pelo_dono" });
    return atualizado;
  });
}

export async function listarEspacosDoDono(donoId: string) {
  return withDb(async (db) => {
    return db
      .select({
        id: espacos.id,
        slug: espacos.slug,
        nome: espacos.nome,
        tipo: espacos.tipo,
        bairro: espacos.bairro,
        status: espacos.status,
        criadoEm: espacos.criadoEm,
      })
      .from(espacos)
      .where(eq(espacos.donoId, donoId))
      .orderBy(desc(espacos.criadoEm));
  });
}

// Quantos espaços (não removidos) o dono já tem vs. quantos o plano atual
// permite. Usada tanto pelo gate de salvarEspacoDonoAction (defesa final no
// submit) quanto pela tela de /painel/espacos/novo (evita abrir o wizard
// quando o dono já sabe, antes de preencher, que não pode cadastrar).
export async function cotaEspacosDoDono(donoId: string) {
  const [assinatura, existentes] = await Promise.all([getAssinaturaDoDono(donoId), listarEspacosDoDono(donoId)]);
  const limite = limitePublicacoes(assinatura, hojeCampoGrande());
  const ativos = existentes.filter((e) => e.status !== "removido").length;
  return { limite, ativos, disponivel: ativos < limite };
}

// Pra telas que hoje mostram "o" espaço do dono (agenda, interesses,
// reservas) mas precisam escolher um entre vários: usa o ?espacoId= da URL
// se for válido, senão cai no primeiro da lista. null quando o dono ainda
// não tem nenhum espaço.
export async function resolverEspacoAtivo(donoId: string, espacoIdParam?: string) {
  const espacosDoDono = await listarEspacosDoDono(donoId);
  if (espacosDoDono.length === 0) return { espacos: espacosDoDono, selecionado: null };

  const selecionado = espacosDoDono.find((e) => e.id === espacoIdParam) ?? espacosDoDono[0];
  return { espacos: espacosDoDono, selecionado };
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
// espacoId é obrigatório: um UPDATE só por donoId, sem limit (Postgres não
// suporta LIMIT em UPDATE), sobrescreveria a localização de TODOS os espaços
// desse dono de uma vez quando ele tiver mais de um.
export async function salvarLocalizacao(donoId: string, espacoId: string, latitude: number, longitude: number) {
  return withDb(async (db) => {
    const [atualizado] = await db
      .update(espacos)
      .set({ latitude, longitude, atualizadoEm: new Date() })
      .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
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
