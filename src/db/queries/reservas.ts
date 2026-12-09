import { and, asc, eq, gte, lte, sql } from "drizzle-orm";

import { type Db, withDb } from "@/db";
import {
  assinaturas,
  configuracoes,
  espacos,
  historico,
  interesses,
  reservas,
} from "@/db/schema";
import { hojeCampoGrande } from "@/lib/datas";
import { temAcessoCompleto } from "@/lib/planos";

const PRAZO_PRE_RESERVA_PADRAO = 3;

async function getEspacoEAssinaturaDoDono(db: Db, donoId: string) {
  const [linha] = await db
    .select({
      espacoId: espacos.id,
      plano: assinaturas.plano,
      statusAssinatura: assinaturas.status,
      proximaCobranca: assinaturas.proximaCobranca,
    })
    .from(espacos)
    .leftJoin(assinaturas, eq(assinaturas.donoId, espacos.donoId))
    .where(eq(espacos.donoId, donoId))
    .limit(1);
  return linha ?? null;
}

// Única checagem de permissão de escrita na agenda — "7 dias de atraso ->
// Básico" já está embutido em temAcessoCompleto, sem precisar de cron.
function podeEditarAgenda(
  linha: { plano: string | null; statusAssinatura: string | null; proximaCobranca: string | null } | null,
) {
  if (!linha) return false;
  return temAcessoCompleto(
    { plano: linha.plano, status: linha.statusAssinatura, proximaCobranca: linha.proximaCobranca },
    hojeCampoGrande(),
  );
}

export class SemPlanoCompletoError extends Error {
  constructor() {
    super("Esse recurso é exclusivo do plano Completo.");
  }
}

export class SemEspacoError extends Error {
  constructor() {
    super("Você ainda não cadastrou um espaço.");
  }
}

export async function listarInteressesDoDono(donoId: string) {
  return withDb(async (db) => {
    const [espaco] = await db
      .select({ id: espacos.id })
      .from(espacos)
      .where(eq(espacos.donoId, donoId))
      .limit(1);
    if (!espaco) return [];

    return db
      .select()
      .from(interesses)
      .where(eq(interesses.espacoId, espaco.id))
      .orderBy(sql`${interesses.criadoEm} desc`);
  });
}

// Pré-reserva sem sinal até expira_em "volta a ficar Livre" — calculado na
// leitura (sem cron): não bloqueia a data nem aparece como ocupada.
function reservaEstaAtiva(status: string, expiraEm: Date | null) {
  if (status !== "pre_reserva") return true;
  return !expiraEm || expiraEm.getTime() > Date.now();
}

// Leitura sempre liberada (inclusive após virar Básico: "agenda fica só para
// leitura", os dados de quando foi Completo continuam visíveis). Só a
// escrita (bloquear, transformar, editar) é bloqueada por podeEditar.
export async function listarReservasDoMes(donoId: string, ano: number, mes: number) {
  return withDb(async (db) => {
    const info = await getEspacoEAssinaturaDoDono(db, donoId);
    if (!info) return { reservas: [], podeEditar: false };

    const inicio = `${ano}-${String(mes).padStart(2, "0")}-01`;
    const fim = `${ano}-${String(mes).padStart(2, "0")}-31`;

    const linhas = await db
      .select()
      .from(reservas)
      .where(
        and(eq(reservas.espacoId, info.espacoId), gte(reservas.data, inicio), lte(reservas.data, fim)),
      )
      .orderBy(asc(reservas.data));

    return {
      reservas: linhas.filter((r) => reservaEstaAtiva(r.status, r.expiraEm)),
      podeEditar: podeEditarAgenda(info),
    };
  });
}

export async function listarReservasDoDono(donoId: string) {
  return withDb(async (db) => {
    const info = await getEspacoEAssinaturaDoDono(db, donoId);
    if (!info) return { reservas: [], podeEditar: false };

    const linhas = await db
      .select()
      .from(reservas)
      .where(eq(reservas.espacoId, info.espacoId))
      .orderBy(sql`${reservas.data} desc`);

    return { reservas: linhas, podeEditar: podeEditarAgenda(info) };
  });
}

export async function getReserva(donoId: string, reservaId: string) {
  return withDb(async (db) => {
    const info = await getEspacoEAssinaturaDoDono(db, donoId);
    if (!info) return null;

    const [reserva] = await db
      .select()
      .from(reservas)
      .where(and(eq(reservas.id, reservaId), eq(reservas.espacoId, info.espacoId)))
      .limit(1);
    if (!reserva) return null;

    return { reserva, podeEditar: podeEditarAgenda(info) };
  });
}

export async function bloquearData(donoId: string, data: string, observacoes?: string) {
  return withDb(async (db) => {
    const info = await getEspacoEAssinaturaDoDono(db, donoId);
    if (!info) throw new SemEspacoError();
    if (!podeEditarAgenda(info)) throw new SemPlanoCompletoError();

    try {
      const [reserva] = await db
        .insert(reservas)
        .values({ espacoId: info.espacoId, data, status: "bloqueada", observacoes })
        .returning();

      await db.insert(historico).values({
        espacoId: info.espacoId,
        donoId,
        evento: "reserva_criada",
        dados: { reservaId: reserva.id, status: "bloqueada" },
      });

      return reserva;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Essa data já está reservada ou bloqueada.");
      throw e;
    }
  });
}

export async function transformarEmReserva(donoId: string, interesseId: string) {
  return withDb(async (db) => {
    const info = await getEspacoEAssinaturaDoDono(db, donoId);
    if (!info) throw new SemEspacoError();
    if (!podeEditarAgenda(info)) throw new SemPlanoCompletoError();

    const [interesse] = await db
      .select()
      .from(interesses)
      .where(and(eq(interesses.id, interesseId), eq(interesses.espacoId, info.espacoId)))
      .limit(1);
    if (!interesse) throw new Error("Interesse não encontrado.");

    const [configPrazo] = await db
      .select({ valor: configuracoes.valor })
      .from(configuracoes)
      .where(eq(configuracoes.chave, "prazo_pre_reserva_dias"))
      .limit(1);
    const prazoDias = Number(configPrazo?.valor ?? PRAZO_PRE_RESERVA_PADRAO);

    const expiraEm = new Date(Date.now() + prazoDias * 24 * 60 * 60 * 1000);

    try {
      const [reserva] = await db
        .insert(reservas)
        .values({
          espacoId: info.espacoId,
          interesseId: interesse.id,
          data: interesse.dataDesejada,
          status: "pre_reserva",
          clienteNome: interesse.nome,
          clienteTelefone: interesse.telefone,
          pessoas: interesse.pessoas,
          tipoEvento: interesse.tipoEvento,
          expiraEm,
        })
        .returning();

      await db.insert(historico).values({
        espacoId: info.espacoId,
        donoId,
        evento: "reserva_criada",
        dados: { reservaId: reserva.id, status: "pre_reserva", interesseId },
      });

      return reserva;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Essa data já está reservada ou bloqueada.");
      throw e;
    }
  });
}

export type AtualizacaoReserva = {
  status?: "pre_reserva" | "confirmada" | "concluida" | "cancelada";
  valor?: string;
  sinal?: string;
  vencimentoSaldo?: string;
  observacoes?: string;
};

export async function atualizarReserva(donoId: string, reservaId: string, dados: AtualizacaoReserva) {
  return withDb(async (db) => {
    const info = await getEspacoEAssinaturaDoDono(db, donoId);
    if (!info) throw new SemEspacoError();
    if (!podeEditarAgenda(info)) throw new SemPlanoCompletoError();

    const valor = dados.valor !== undefined ? Number(dados.valor) : undefined;
    const sinal = dados.sinal !== undefined ? Number(dados.sinal) : undefined;
    const saldo =
      valor !== undefined && sinal !== undefined ? (valor - sinal).toFixed(2) : undefined;

    try {
      const [atualizada] = await db
        .update(reservas)
        .set({
          ...dados,
          saldo,
        })
        .where(and(eq(reservas.id, reservaId), eq(reservas.espacoId, info.espacoId)))
        .returning();
      if (!atualizada) throw new Error("Reserva não encontrada.");

      await db.insert(historico).values({
        espacoId: info.espacoId,
        donoId,
        evento: "reserva_alterada",
        dados: { reservaId, ...dados },
      });

      return atualizada;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Essa data já está reservada ou bloqueada.");
      throw e;
    }
  });
}

function violacaoDeUnicidade(e: unknown) {
  const codigo = (e as { code?: string; cause?: { code?: string } })?.code
    ?? (e as { cause?: { code?: string } })?.cause?.code;
  return codigo === "23505";
}
