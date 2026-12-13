import { and, desc, eq, gte, lt, sql } from "drizzle-orm";

import { type Db, withDb } from "@/db";
import { espacos, lancamentosFinanceiros, reservas } from "@/db/schema";
import { hojeCampoGrande } from "@/lib/datas";

export type NovoLancamento = {
  espacoId?: string;
  tipo: "entrada" | "saida";
  categoria?: string;
  valor: string;
  data: string;
  descricao?: string;
};

function violacaoDeUnicidade(e: unknown) {
  const codigo = (e as { code?: string; cause?: { code?: string } })?.code
    ?? (e as { cause?: { code?: string } })?.cause?.code;
  return codigo === "23505";
}

// Confere que o espaço (quando informado) é desse dono — um lançamento
// "Geral" (espacoId null) não precisa dessa checagem.
async function verificarEspacoDoDono(db: Db, donoId: string, espacoId: string) {
  const [linha] = await db
    .select({ id: espacos.id })
    .from(espacos)
    .where(and(eq(espacos.id, espacoId), eq(espacos.donoId, donoId)))
    .limit(1);
  return Boolean(linha);
}

function periodo(ano: number, mes: number) {
  const inicio = `${ano}-${String(mes).padStart(2, "0")}-01`;
  const proximoMes = mes === 12 ? 1 : mes + 1;
  const proximoAno = mes === 12 ? ano + 1 : ano;
  const fim = `${proximoAno}-${String(proximoMes).padStart(2, "0")}-01`;
  return { inicio, fim };
}

export async function criarLancamento(donoId: string, dados: NovoLancamento) {
  return withDb(async (db) => {
    if (dados.espacoId && !(await verificarEspacoDoDono(db, donoId, dados.espacoId))) {
      throw new Error("Espaço não encontrado.");
    }
    const [criado] = await db
      .insert(lancamentosFinanceiros)
      .values({
        donoId,
        espacoId: dados.espacoId ?? null,
        tipo: dados.tipo,
        categoria: dados.categoria,
        valor: dados.valor,
        data: dados.data,
        descricao: dados.descricao,
      })
      .returning();
    return criado;
  });
}

// Chamado quando o dono marca uma reserva como "Concluída" e confirma que
// ela virou receita — a unique index em reserva_id garante que isso só
// acontece uma vez por reserva, mesmo em caso de clique duplo.
export async function criarLancamentoDeReserva(donoId: string, reservaId: string, valor: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ espacoId: reservas.espacoId, espacoDonoId: espacos.donoId })
      .from(reservas)
      .innerJoin(espacos, eq(espacos.id, reservas.espacoId))
      .where(eq(reservas.id, reservaId))
      .limit(1);
    if (!linha || linha.espacoDonoId !== donoId) throw new Error("Reserva não encontrada.");

    try {
      const [criado] = await db
        .insert(lancamentosFinanceiros)
        .values({
          donoId,
          espacoId: linha.espacoId,
          reservaId,
          tipo: "entrada",
          origem: "reserva",
          valor,
          data: hojeCampoGrande(),
        })
        .returning();
      return criado;
    } catch (e) {
      if (violacaoDeUnicidade(e)) throw new Error("Essa reserva já tem uma receita lançada.");
      throw e;
    }
  });
}

export async function reservaTemLancamento(reservaId: string) {
  return withDb(async (db) => {
    const [linha] = await db
      .select({ id: lancamentosFinanceiros.id })
      .from(lancamentosFinanceiros)
      .where(eq(lancamentosFinanceiros.reservaId, reservaId))
      .limit(1);
    return Boolean(linha);
  });
}

export async function removerLancamento(donoId: string, id: string) {
  return withDb(async (db) => {
    const [removido] = await db
      .delete(lancamentosFinanceiros)
      .where(and(eq(lancamentosFinanceiros.id, id), eq(lancamentosFinanceiros.donoId, donoId)))
      .returning();
    if (!removido) throw new Error("Lançamento não encontrado.");
    return removido;
  });
}

export async function listarLancamentos(
  donoId: string,
  { espacoId, ano, mes }: { espacoId?: string; ano: number; mes: number },
) {
  return withDb(async (db) => {
    const { inicio, fim } = periodo(ano, mes);
    const condicoes = [
      eq(lancamentosFinanceiros.donoId, donoId),
      gte(lancamentosFinanceiros.data, inicio),
      lt(lancamentosFinanceiros.data, fim),
    ];
    if (espacoId) condicoes.push(eq(lancamentosFinanceiros.espacoId, espacoId));

    return db
      .select({
        id: lancamentosFinanceiros.id,
        tipo: lancamentosFinanceiros.tipo,
        origem: lancamentosFinanceiros.origem,
        categoria: lancamentosFinanceiros.categoria,
        valor: lancamentosFinanceiros.valor,
        data: lancamentosFinanceiros.data,
        descricao: lancamentosFinanceiros.descricao,
        espacoNome: espacos.nome,
      })
      .from(lancamentosFinanceiros)
      .leftJoin(espacos, eq(espacos.id, lancamentosFinanceiros.espacoId))
      .where(and(...condicoes))
      .orderBy(desc(lancamentosFinanceiros.data), desc(lancamentosFinanceiros.criadoEm));
  });
}

export async function resumoFinanceiro(
  donoId: string,
  { espacoId, ano, mes }: { espacoId?: string; ano: number; mes: number },
) {
  return withDb(async (db) => {
    const { inicio, fim } = periodo(ano, mes);
    const condicoes = [
      eq(lancamentosFinanceiros.donoId, donoId),
      gte(lancamentosFinanceiros.data, inicio),
      lt(lancamentosFinanceiros.data, fim),
    ];
    if (espacoId) condicoes.push(eq(lancamentosFinanceiros.espacoId, espacoId));

    const [linha] = await db
      .select({
        receita: sql<string>`coalesce(sum(case when ${lancamentosFinanceiros.tipo} = 'entrada' then ${lancamentosFinanceiros.valor} else 0 end), 0)`,
        despesas: sql<string>`coalesce(sum(case when ${lancamentosFinanceiros.tipo} = 'saida' then ${lancamentosFinanceiros.valor} else 0 end), 0)`,
      })
      .from(lancamentosFinanceiros)
      .where(and(...condicoes));

    const receita = Number(linha?.receita ?? 0);
    const despesas = Number(linha?.despesas ?? 0);
    return { receita, despesas, saldo: receita - despesas };
  });
}
