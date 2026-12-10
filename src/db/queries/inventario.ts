import { asc, eq } from "drizzle-orm";

import { withDb } from "@/db";
import { itensInventario } from "@/db/schema";

import { verificarDono } from "./espacos";

export async function listarItensInventario(espacoId: string) {
  return withDb(async (db) => {
    return db
      .select()
      .from(itensInventario)
      .where(eq(itensInventario.espacoId, espacoId))
      .orderBy(asc(itensInventario.ordem));
  });
}

export async function adicionarItemInventario(
  donoId: string,
  espacoId: string,
  nome: string,
  quantidade: number,
) {
  return withDb(async (db) => {
    if (!(await verificarDono(db, donoId, espacoId))) throw new Error("Espaço não encontrado.");

    const existentes = await db
      .select({ id: itensInventario.id })
      .from(itensInventario)
      .where(eq(itensInventario.espacoId, espacoId));

    const [item] = await db
      .insert(itensInventario)
      .values({ espacoId, nome, quantidade, ordem: existentes.length })
      .returning();
    return item;
  });
}

export async function removerItemInventario(donoId: string, espacoId: string, itemId: string) {
  return withDb(async (db) => {
    if (!(await verificarDono(db, donoId, espacoId))) throw new Error("Espaço não encontrado.");

    const [removido] = await db
      .delete(itensInventario)
      .where(eq(itensInventario.id, itemId))
      .returning();
    return removido ?? null;
  });
}
