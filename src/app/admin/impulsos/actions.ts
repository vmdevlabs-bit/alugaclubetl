"use server";

import { revalidatePath } from "next/cache";

import { marcarImpulsoPublicado } from "@/db/queries/admin-impulsos";
import { exigirAdmin } from "@/lib/admin";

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
