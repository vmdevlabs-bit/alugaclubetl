"use server";

import { revalidatePath } from "next/cache";

import { marcarComoVerificado } from "@/db/queries/admin-verificacoes";
import { exigirAdmin } from "@/lib/admin";

export async function marcarComoVerificadoAction(espacoId: string) {
  await exigirAdmin();
  await marcarComoVerificado(espacoId);
  revalidatePath("/admin/verificacoes");
}
