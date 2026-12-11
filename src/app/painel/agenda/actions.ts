"use server";

import { revalidatePath } from "next/cache";

import { atualizarReserva, bloquearData } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";

export async function bloquearDataAction(_prevState: unknown, formData: FormData) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { erro: "Sessão expirada, faça login novamente." };

  const data = String(formData.get("data") ?? "");
  const espacoId = String(formData.get("espacoId") ?? "");
  const observacoes = String(formData.get("observacoes") ?? "").trim() || undefined;
  const horaInicio = String(formData.get("horaInicio") ?? "").trim() || undefined;
  const horaFim = String(formData.get("horaFim") ?? "").trim() || undefined;

  try {
    await bloquearData(usuario.id, espacoId, data, observacoes, horaInicio, horaFim);
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Não foi possível bloquear a data." };
  }

  revalidatePath("/painel/agenda");
  return { sucesso: true as const };
}

export async function cancelarReservaAction(reservaId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await atualizarReserva(usuario.id, reservaId, { status: "cancelada" });
  revalidatePath("/painel/agenda");
  revalidatePath("/painel/reservas");
}
