import { and, asc, eq, gte, inArray, isNotNull, lt, lte, sql } from "drizzle-orm";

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

async function getAssinaturaDoDono(db: Db, donoId: string) {
  const [linha] = await db
    .select({
      plano: assinaturas.plano,
      status: assinaturas.status,
      proximaCobranca: assinaturas.proximaCobranca,
    })
    .from(assinaturas)
    .where(eq(assinaturas.donoId, donoId))
    .limit(1);
  return linha ?? null;
}

// Confere que o espaço existe e é desse dono — um dono pode ter vários
// espaços, então nunca dá pra assumir "o" espaço por donoId sozinho.
async function verificarEspacoDoDono(db: Db, donoId: string, espacoId: string) {
  const [linha] = await db
    .select({ id: espacos.id })
    .from(espacos)
    .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
    .limit(1);
  return Boolean(linha);
}

// Única checagem de permissão de escrita na agenda — "7 dias de atraso ->
// Básico" já está embutido em temAcessoCompleto, sem precisar de cron. A
// assinatura é por CONTA, não por espaço: vale igual pra todos os espaços
// desse dono.
function podeEditarAgenda(
  assinatura: { plano: string | null; status: string | null; proximaCobranca: string | null } | null,
) {
  return temAcessoCompleto(assinatura, hojeCampoGrande());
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

export async function listarInteressesDoDono(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    if (!(await verificarEspacoDoDono(db, donoId, espacoId))) return [];

    // Interesse já transformado em reserva some da lista — sem isso o card
    // de "Transformar em reserva" ficava clicável de novo, gerando reservas
    // duplicadas pro mesmo interesse.
    return db
      .select()
      .from(interesses)
      .where(
        and(
          eq(interesses.espacoId, espacoId),
          sql`not exists (select 1 from ${reservas} where ${reservas.interesseId} = ${interesses.id})`,
        ),
      )
      .orderBy(sql`${interesses.criadoEm} desc`);
  });
}

// Pré-reserva sem sinal até expira_em "volta a ficar Livre" — calculado na
// leitura: não bloqueia a data nem aparece como ocupada, mesmo antes do cron
// (abaixo) rodar e persistir o cancelamento de verdade.
function reservaEstaAtiva(status: string, expiraEm: Date | null) {
  if (status !== "pre_reserva") return true;
  return !expiraEm || expiraEm.getTime() > Date.now();
}

// Cron do Cloudflare (ver wrangler.jsonc "triggers.crons" e worker.ts) —
// mesma regra de reservaEstaAtiva(), só que persistindo o cancelamento em vez
// de só esconder a pré-reserva vencida na leitura. Sem checar `sinal`: igual
// à leitura, que também nunca checou — manter os dois em sincronia evita uma
// pré-reserva com sinal registrado sumir da agenda mas continuar "pre_reserva"
// pra sempre no banco (ou o contrário).
export async function expirarPreReservas() {
  return withDb(async (db) => {
    const expiradas = await db
      .update(reservas)
      .set({ status: "cancelada" })
      .where(and(eq(reservas.status, "pre_reserva"), isNotNull(reservas.expiraEm), lt(reservas.expiraEm, new Date())))
      .returning({ id: reservas.id, espacoId: reservas.espacoId });

    if (expiradas.length === 0) return 0;

    const espacoIds = [...new Set(expiradas.map((r) => r.espacoId))];
    const donos = await db
      .select({ id: espacos.id, donoId: espacos.donoId })
      .from(espacos)
      .where(inArray(espacos.id, espacoIds));
    const donoPorEspaco = new Map(donos.map((e) => [e.id, e.donoId]));

    await db.insert(historico).values(
      expiradas.map((r) => ({
        espacoId: r.espacoId,
        donoId: donoPorEspaco.get(r.espacoId) ?? null,
        evento: "reserva_expirada",
        dados: { reservaId: r.id },
      })),
    );

    return expiradas.length;
  });
}

// Leitura sempre liberada (inclusive após virar Básico: "agenda fica só para
// leitura", os dados de quando foi Completo continuam visíveis). Só a
// escrita (bloquear, transformar, editar) é bloqueada por podeEditar.
// Únicas do resumo do painel (seção 9 do SPEC) que somam TODOS os espaços do
// dono de uma vez — o resto do painel sempre trabalha um espaço por vez.
export async function contarInteressesPendentesDoDono(donoId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(interesses)
      .innerJoin(espacos, eq(espacos.id, interesses.espacoId))
      .where(
        and(
          eq(espacos.donoId, donoId),
          sql`not exists (select 1 from ${reservas} where ${reservas.interesseId} = ${interesses.id})`,
        ),
      );
    return linha?.total ?? 0;
  });
}

export async function proximaReservaConfirmadaDoDono(donoId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ data: reservas.data, espacoNome: espacos.nome })
      .from(reservas)
      .innerJoin(espacos, eq(espacos.id, reservas.espacoId))
      .where(
        and(
          eq(espacos.donoId, donoId),
          eq(reservas.status, "confirmada"),
          gte(reservas.data, hojeCampoGrande()),
        ),
      )
      .orderBy(asc(reservas.data))
      .limit(1);
    return linha ?? null;
  });
}

export async function listarReservasDoMes(donoId: string, espacoId: string, ano: number, mes: number) {
  return withDb(async (db) => {
    if (!(await verificarEspacoDoDono(db, donoId, espacoId))) return { reservas: [], podeEditar: false };
    const assinatura = await getAssinaturaDoDono(db, donoId);

    const inicio = `${ano}-${String(mes).padStart(2, "0")}-01`;
    const fim = `${ano}-${String(mes).padStart(2, "0")}-31`;

    const linhas = await db
      .select()
      .from(reservas)
      .where(and(eq(reservas.espacoId, espacoId), gte(reservas.data, inicio), lte(reservas.data, fim)))
      .orderBy(asc(reservas.data));

    return {
      reservas: linhas.filter((r) => reservaEstaAtiva(r.status, r.expiraEm)),
      podeEditar: podeEditarAgenda(assinatura),
    };
  });
}

export async function listarReservasDoDono(donoId: string, espacoId: string) {
  return withDb(async (db) => {
    if (!(await verificarEspacoDoDono(db, donoId, espacoId))) return { reservas: [], podeEditar: false };
    const assinatura = await getAssinaturaDoDono(db, donoId);

    const linhas = await db
      .select()
      .from(reservas)
      .where(eq(reservas.espacoId, espacoId))
      .orderBy(sql`${reservas.data} desc`);

    return { reservas: linhas, podeEditar: podeEditarAgenda(assinatura) };
  });
}

export async function getReserva(donoId: string, reservaId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ reserva: reservas, espacoDonoId: espacos.donoId })
      .from(reservas)
      .innerJoin(espacos, eq(espacos.id, reservas.espacoId))
      .where(eq(reservas.id, reservaId))
      .limit(1);
    if (!linha || linha.espacoDonoId !== donoId) return null;

    const assinatura = await getAssinaturaDoDono(db, donoId);
    return { reserva: linha.reserva, podeEditar: podeEditarAgenda(assinatura) };
  });
}

// '24:00' é o valor que o Postgres aceita pra "até meia-noite" (comum em
// campo de futebol society) — date + time '24:00' soma certo pro dia
// seguinte, então fim > início só não vale nesse caso especial.
function validarHorario(horaInicio?: string, horaFim?: string) {
  if (!horaInicio && !horaFim) return;
  if (!horaInicio || !horaFim) throw new Error("Informe início e fim do horário.");
  if (horaFim !== "24:00" && horaFim <= horaInicio) {
    throw new Error("O horário de fim precisa ser depois do início.");
  }
}

export async function bloquearData(
  donoId: string,
  espacoId: string,
  data: string,
  observacoes?: string,
  horaInicio?: string,
  horaFim?: string,
) {
  return withDb(async (db) => {
    if (!(await verificarEspacoDoDono(db, donoId, espacoId))) throw new SemEspacoError();
    const assinatura = await getAssinaturaDoDono(db, donoId);
    if (!podeEditarAgenda(assinatura)) throw new SemPlanoCompletoError();
    validarHorario(horaInicio, horaFim);

    try {
      const [reserva] = await db
        .insert(reservas)
        .values({ espacoId, data, status: "bloqueada", observacoes, horaInicio, horaFim })
        .returning();

      await db.insert(historico).values({
        espacoId,
        donoId,
        evento: "reserva_criada",
        dados: { reservaId: reserva.id, status: "bloqueada" },
      });

      return reserva;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Esse dia/horário já está reservado ou bloqueado.");
      throw e;
    }
  });
}

export async function transformarEmReserva(donoId: string, interesseId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ interesse: interesses, espacoDonoId: espacos.donoId })
      .from(interesses)
      .innerJoin(espacos, eq(espacos.id, interesses.espacoId))
      .where(eq(interesses.id, interesseId))
      .limit(1);
    if (!linha || linha.espacoDonoId !== donoId) throw new Error("Interesse não encontrado.");
    const interesse = linha.interesse;

    // Idempotente: duplo-clique ou corrida não pode gerar duas reservas pro
    // mesmo interesse — devolve a que já existe em vez de inserir de novo.
    const [existente] = await db
      .select()
      .from(reservas)
      .where(eq(reservas.interesseId, interesseId))
      .limit(1);
    if (existente) return existente;

    const assinatura = await getAssinaturaDoDono(db, donoId);
    if (!podeEditarAgenda(assinatura)) throw new SemPlanoCompletoError();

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
          espacoId: interesse.espacoId,
          interesseId: interesse.id,
          data: interesse.dataDesejada,
          horaInicio: interesse.horaInicio,
          horaFim: interesse.horaFim,
          status: "pre_reserva",
          clienteNome: interesse.nome,
          clienteTelefone: interesse.telefone,
          pessoas: interesse.pessoas,
          tipoEvento: interesse.tipoEvento,
          expiraEm,
        })
        .returning();

      await db.insert(historico).values({
        espacoId: interesse.espacoId,
        donoId,
        evento: "reserva_criada",
        dados: { reservaId: reserva.id, status: "pre_reserva", interesseId },
      });

      return reserva;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Esse dia/horário já está reservado ou bloqueado.");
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
  horaInicio?: string;
  horaFim?: string;
};

export async function atualizarReserva(donoId: string, reservaId: string, dados: AtualizacaoReserva) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ espacoId: reservas.espacoId, espacoDonoId: espacos.donoId })
      .from(reservas)
      .innerJoin(espacos, eq(espacos.id, reservas.espacoId))
      .where(eq(reservas.id, reservaId))
      .limit(1);
    if (!linha || linha.espacoDonoId !== donoId) throw new SemEspacoError();

    const assinatura = await getAssinaturaDoDono(db, donoId);
    if (!podeEditarAgenda(assinatura)) throw new SemPlanoCompletoError();
    validarHorario(dados.horaInicio, dados.horaFim);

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
        .where(eq(reservas.id, reservaId))
        .returning();
      if (!atualizada) throw new Error("Reserva não encontrada.");

      await db.insert(historico).values({
        espacoId: linha.espacoId,
        donoId,
        evento: "reserva_alterada",
        dados: { reservaId, ...dados },
      });

      return atualizada;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Esse dia/horário já está reservado ou bloqueado.");
      throw e;
    }
  });
}

function violacaoDeUnicidade(e: unknown) {
  const codigo = (e as { code?: string; cause?: { code?: string } })?.code
    ?? (e as { cause?: { code?: string } })?.cause?.code;
  // 23505 = unique_violation (chácara/rancho/clube/salão, índices antigos
  // já removidos mas o código genérico continua válido pra outras unique
  // constraints do projeto); 23P01 = exclusion_violation, da constraint
  // reservas_sem_sobreposicao (usada por todos os tipos, inclusive campo).
  return codigo === "23505" || codigo === "23P01";
}
