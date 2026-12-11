import { and, desc, eq, gte, inArray, or, sql } from "drizzle-orm";

import { type Db, withDb } from "@/db";
import { assinaturas, espacos, fotos, itensInventario, reservas } from "@/db/schema";

// Hoje, no fuso de Três Lagoas (MS) — usado como semente do rodízio diário.
const HOJE_CAMPO_GRANDE = sql`(now() at time zone 'America/Campo_Grande')::date`;

// Mesma regra de src/lib/verificacao.ts#verificacaoValida — selo vale 12 meses,
// nunca é "desligado" por escrita, só calculado na leitura.
const verificadoValido = sql<boolean>`(
  ${espacos.verificadoEm} is not null
  and ${HOJE_CAMPO_GRANDE} < (${espacos.verificadoEm} + interval '12 months')::date
)`;

// Calculado na leitura, igual verificadoValido — "Novo" some sozinho depois
// de 14 dias, sem precisar de cron nem de desligar nada na escrita.
const ehNovo = sql<boolean>`(${HOJE_CAMPO_GRANDE} < (${espacos.criadoEm}::date + interval '14 days')::date)`;

// Nunca inclua endereco, whatsapp, donoId ou motivoStatus aqui: isso vai para
// props de client component e fica visível no HTML/payload RSC.
const colunasPublicas = {
  id: espacos.id,
  slug: espacos.slug,
  nome: espacos.nome,
  tipo: espacos.tipo,
  bairro: espacos.bairro,
  capacidade: espacos.capacidade,
  precoAPartir: espacos.precoAPartir,
  descricao: espacos.descricao,
  estrutura: espacos.estrutura,
  regras: espacos.regras,
  checkIn: espacos.checkIn,
  checkOut: espacos.checkOut,
  verificado: verificadoValido,
  novo: ehNovo,
  atualizadoEm: espacos.atualizadoEm,
};

// Mesma regra de src/lib/planos.ts#temAgendamento — qualquer mudança lá
// precisa ser espelhada aqui (não dá para reusar a função em SQL puro).
// Destaque vale a partir do Plus: o site não publica post/story por espaço,
// é o próprio hub de divulgação (ver /espaco/[slug]).
const ehDestaque = sql<boolean>`(
  ${assinaturas.plano} in ('plus', 'pro')
  and (
    (
      ${assinaturas.status} = 'ativa'
      and (${assinaturas.proximaCobranca} is null or ${HOJE_CAMPO_GRANDE} < ${assinaturas.proximaCobranca} + 7)
    )
    or (
      ${assinaturas.status} = 'cancelada'
      and ${assinaturas.proximaCobranca} is not null
      and ${HOJE_CAMPO_GRANDE} <= ${assinaturas.proximaCobranca}
    )
  )
)`;

// Prioriza destaques, depois sorteia de forma estável por dia (mesma ordem o
// dia todo, troca no dia seguinte), sem depender de duas chamadas a random().
const ORDEM_PUBLICA = [
  sql`case when ${ehDestaque} then 0 else 1 end`,
  sql`md5(${espacos.id}::text || ${HOJE_CAMPO_GRANDE}::text)`,
  desc(espacos.atualizadoEm),
];

async function comFotoCapa<T extends { id: string }>(db: Db, linhas: T[]) {
  if (linhas.length === 0) return linhas.map((l) => ({ ...l, capa: null as string | null }));

  const ids = linhas.map((l) => l.id);
  const todasFotos = await db
    .select({ espacoId: fotos.espacoId, caminho: fotos.caminho, ordem: fotos.ordem })
    .from(fotos)
    .where(inArray(fotos.espacoId, ids))
    .orderBy(fotos.ordem);

  const capaPorEspaco = new Map<string, string>();
  for (const foto of todasFotos) {
    if (!capaPorEspaco.has(foto.espacoId)) capaPorEspaco.set(foto.espacoId, foto.caminho);
  }

  return linhas.map((l) => ({ ...l, capa: capaPorEspaco.get(l.id) ?? null }));
}

export type FiltrosEspacos = {
  tipo?: "rancho" | "clube" | "salao" | "campo_society";
  capacidadeMin?: number;
  estrutura?: string[];
  // Localização de quem está buscando (navegador), não do espaço.
  lat?: number;
  lng?: number;
};

// Haversine em SQL (km), pra ordenar o banco inteiro por distância — não só
// os que o rodízio de destaque já tinha escolhido antes de aplicar o limit.
// NULL quando o espaço não tem latitude/longitude salva (fica por último).
function distanciaSql(lat: number, lng: number) {
  return sql<number | null>`(
    2 * 6371 * asin(sqrt(
      power(sin(radians((${lat}::float8 - ${espacos.latitude}) / 2)), 2)
      + cos(radians(${espacos.latitude})) * cos(radians(${lat}::float8))
        * power(sin(radians((${lng}::float8 - ${espacos.longitude}) / 2)), 2)
    ))
  )`;
}

// "No máximo 3 por lista, em rodízio" vale pra qualquer lista, não só pro
// carrossel da home — sem isso, muitos Completo/impulsionado ao mesmo tempo
// tomam o topo da lista inteira em vez de revezar.
async function idsEmRodizio(db: Db, limite = 3) {
  const linhas = await db
    .select({ id: espacos.id })
    .from(espacos)
    .leftJoin(assinaturas, eq(assinaturas.donoId, espacos.donoId))
    .where(and(eq(espacos.status, "publicado"), ehDestaque))
    .orderBy(sql`md5(${espacos.id}::text || ${HOJE_CAMPO_GRANDE}::text)`)
    .limit(limite);
  return linhas.map((l) => l.id);
}

export async function listarEspacosPublicados(filtros: FiltrosEspacos = {}) {
  return withDb(async (db) => {
    const condicoes = [eq(espacos.status, "publicado")];
    // Campo de futebol society tem vitrine própria (/aluga-campo) — some de
    // /espacos e da home sempre que ninguém pediu esse tipo explicitamente.
    if (filtros.tipo) condicoes.push(eq(espacos.tipo, filtros.tipo));
    else condicoes.push(sql`${espacos.tipo} <> 'campo_society'`);
    if (filtros.capacidadeMin) condicoes.push(gte(espacos.capacidade, filtros.capacidadeMin));
    for (const item of filtros.estrutura ?? []) {
      condicoes.push(sql`${espacos.estrutura} @> array[${item}]::text[]`);
    }

    const destaques = await idsEmRodizio(db);
    // inArray, não `= any(${array})`: o template `sql` do Drizzle expande um
    // array JS em vários parâmetros "(p1, p2, ...)", não num array do Postgres
    // — `any()` com isso quebra pra 1 elemento (vira any('x') em vez de any(array['x'])).
    const emRodizio = destaques.length > 0 ? inArray(espacos.id, destaques) : sql`false`;

    // Com localização: destaque continua no topo (é o diferencial do plano),
    // mas o resto da lista ordena por distância em vez do rodízio por hash.
    const temLocalizacao = filtros.lat !== undefined && filtros.lng !== undefined;
    const distancia = temLocalizacao ? distanciaSql(filtros.lat!, filtros.lng!) : null;

    const linhas = await db
      .select(distancia ? { ...colunasPublicas, distanciaKm: distancia } : { ...colunasPublicas, distanciaKm: sql<null>`null` })
      .from(espacos)
      .leftJoin(assinaturas, eq(assinaturas.donoId, espacos.donoId))
      .where(and(...condicoes))
      .orderBy(
        sql`case when ${emRodizio} then 0 else 1 end`,
        ...(distancia
          ? [sql`${distancia} asc nulls last`]
          : [sql`md5(${espacos.id}::text || ${HOJE_CAMPO_GRANDE}::text)`]),
        desc(espacos.atualizadoEm),
      )
      .limit(60);

    return comFotoCapa(db, linhas);
  });
}

export async function listarDestaques(limite = 3) {
  return withDb(async (db) => {
    const linhas = await db
      .select(colunasPublicas)
      .from(espacos)
      .leftJoin(assinaturas, eq(assinaturas.donoId, espacos.donoId))
      .where(and(eq(espacos.status, "publicado"), ehDestaque, sql`${espacos.tipo} <> 'campo_society'`))
      .orderBy(...ORDEM_PUBLICA)
      .limit(limite);

    return comFotoCapa(db, linhas);
  });
}

export async function getEspacoPublicadoPorSlug(slug: string) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select({
        ...colunasPublicas,
        plano: assinaturas.plano,
        statusAssinatura: assinaturas.status,
        proximaCobranca: assinaturas.proximaCobranca,
      })
      .from(espacos)
      .leftJoin(assinaturas, eq(assinaturas.donoId, espacos.donoId))
      .where(and(eq(espacos.slug, slug), eq(espacos.status, "publicado")))
      .limit(1);

    if (!espaco) return null;

    const fotosDoEspaco = await db
      .select({ id: fotos.id, caminho: fotos.caminho, ordem: fotos.ordem })
      .from(fotos)
      .where(eq(fotos.espacoId, espaco.id))
      .orderBy(fotos.ordem);

    const itensDoEspaco = await db
      .select({ id: itensInventario.id, nome: itensInventario.nome, quantidade: itensInventario.quantidade })
      .from(itensInventario)
      .where(eq(itensInventario.espacoId, espaco.id))
      .orderBy(itensInventario.ordem);

    return { ...espaco, fotos: fotosDoEspaco, itensInventario: itensDoEspaco };
  });
}

// Só datas ocupadas, sem nome/telefone/valor/status — é isso (e só isso) que
// pode aparecer no calendário público.
export async function listarDatasOcupadasPublico(espacoId: string) {
  return withDb(async (db) => {
    const linhas = await db
      .select({ data: reservas.data })
      .from(reservas)
      .where(
        and(
          eq(reservas.espacoId, espacoId),
          or(
            inArray(reservas.status, ["confirmada", "bloqueada"]),
            and(
              eq(reservas.status, "pre_reserva"),
              or(sql`${reservas.expiraEm} is null`, gte(reservas.expiraEm, sql`now()`)),
            ),
          ),
        ),
      );
    return linhas.map((l) => l.data);
  });
}

// Best-effort: nunca deve derrubar a página de detalhe se o contador falhar.
export async function registrarVisualizacaoPublico(espacoId: string) {
  return withDb(async (db) => {
    await db
      .update(espacos)
      .set({ visualizacoes: sql`${espacos.visualizacoes} + 1` })
      .where(eq(espacos.id, espacoId));
  });
}

// Só para uso dentro de server actions (ex.: montar o link do wa.me) — nunca
// repassar para props de client component.
export async function getWhatsappDoEspacoPublicado(espacoId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ whatsapp: espacos.whatsapp })
      .from(espacos)
      .where(and(eq(espacos.id, espacoId), eq(espacos.status, "publicado")))
      .limit(1);
    return linha?.whatsapp ?? null;
  });
}
