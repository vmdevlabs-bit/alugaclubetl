"use server";

import { revalidatePath } from "next/cache";

import { comprarImpulso, usarImpulsoGratis } from "@/db/queries/impulsos";
import { getUsuarioAtual } from "@/lib/auth";
import type { TipoImpulso } from "@/lib/impulsos";

export async function comprarImpulsoAction(tipo: TipoImpulso) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  const resultado = await comprarImpulso(usuario.id, tipo);
  revalidatePath("/painel/impulsos");
  return resultado;
}

export async function usarImpulsoGratisAction() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await usarImpulsoGratis(usuario.id);
  revalidatePath("/painel/impulsos");
}
