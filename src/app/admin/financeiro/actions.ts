"use server";

import { revalidatePath } from "next/cache";

import { confirmarPagamento } from "@/db/queries/admin";
import { exigirAdmin } from "@/lib/admin";
import { hojeCampoGrande } from "@/lib/datas";

export async function confirmarPagamentoAction(pagamentoId: string) {
  await exigirAdmin();

  await confirmarPagamento(pagamentoId, hojeCampoGrande());
  revalidatePath("/admin/financeiro");
}
