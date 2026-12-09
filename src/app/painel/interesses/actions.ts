"use server";

import { revalidatePath } from "next/cache";

import { transformarEmReserva } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";

export async function transformarInteresseEmReserva(interesseId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await transformarEmReserva(usuario.id, interesseId);
  revalidatePath("/painel/interesses");
  revalidatePath("/painel/agenda");
  revalidatePath("/painel/reservas");
}
