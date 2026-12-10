"use server";

import { revalidatePath } from "next/cache";

import { criarImpulsoAdmin, marcarImpulsoPublicado } from "@/db/queries/admin-impulsos";
import { exigirAdmin } from "@/lib/admin";
import type { TipoImpulso } from "@/lib/impulsos";

export async function criarImpulsoAction(espacoId: string, tipo: TipoImpulso) {
  await exigirAdmin();
  try {
    await criarImpulsoAdmin(espacoId, tipo);
    revalidatePath("/admin/impulsos");
    return { sucesso: true as const };
  } catch (e) {
    return { sucesso: false as const, erro: e instanceof Error ? e.message : "Falha ao programar a divulgação." };
  }
}

export async function marcarPublicadoAction(impulsoId: string) {
  await exigirAdmin();
  try {
    await marcarImpulsoPublicado(impulsoId);
    revalidatePath("/admin/impulsos");
    return { sucesso: true as const };
  } catch (e) {
    return { sucesso: false as const, erro: e instanceof Error ? e.message : "Falha ao publicar." };
  }
}
