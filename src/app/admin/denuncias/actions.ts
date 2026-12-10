"use server";

import { revalidatePath } from "next/cache";

import { arquivarDenuncia, pausarEspacoPorDenuncia } from "@/db/queries/admin-denuncias";
import { exigirAdmin } from "@/lib/admin";

export async function arquivarAction(denunciaId: string) {
  await exigirAdmin();
  await arquivarDenuncia(denunciaId);
  revalidatePath("/admin/denuncias");
}

export async function pausarAction(denunciaId: string) {
  await exigirAdmin();
  await pausarEspacoPorDenuncia(denunciaId);
  revalidatePath("/admin/denuncias");
}
