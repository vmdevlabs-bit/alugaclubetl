"use server";

import { revalidatePath } from "next/cache";

import {
  aprovarEspaco,
  pausarEspacoAdmin,
  pedirCorrecaoEspaco,
  reativarEspaco,
  recusarEspaco,
  removerEspacoAdmin,
} from "@/db/queries/admin-espacos";
import { exigirAdmin } from "@/lib/admin";

async function executar(acao: () => Promise<unknown>) {
  await exigirAdmin();
  try {
    await acao();
    revalidatePath("/admin/espacos");
    return { sucesso: true as const };
  } catch (e) {
    return { sucesso: false as const, erro: e instanceof Error ? e.message : "Falha ao atualizar o anúncio." };
  }
}

export async function aprovarAction(espacoId: string) {
  return executar(() => aprovarEspaco(espacoId));
}

export async function pedirCorrecaoAction(espacoId: string, motivo: string) {
  return executar(() => pedirCorrecaoEspaco(espacoId, motivo));
}

export async function recusarAction(espacoId: string, motivo: string) {
  return executar(() => recusarEspaco(espacoId, motivo));
}

export async function pausarAction(espacoId: string, motivo?: string) {
  return executar(() => pausarEspacoAdmin(espacoId, motivo));
}

export async function removerAction(espacoId: string, motivo?: string) {
  return executar(() => removerEspacoAdmin(espacoId, motivo));
}

export async function reativarAction(espacoId: string) {
  return executar(() => reativarEspaco(espacoId));
}
