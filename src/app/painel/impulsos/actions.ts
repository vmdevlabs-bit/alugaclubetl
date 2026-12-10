"use server";

import { revalidatePath } from "next/cache";

import { solicitarImpulso } from "@/db/queries/impulsos";
import { getUsuarioAtual } from "@/lib/auth";
import type { TipoImpulso } from "@/lib/impulsos";

export async function solicitarImpulsoAction(tipo: TipoImpulso) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await solicitarImpulso(usuario.id, tipo);
  revalidatePath("/painel/impulsos");
}
