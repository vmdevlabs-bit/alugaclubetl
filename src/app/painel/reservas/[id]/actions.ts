"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { criarLancamentoDeReserva } from "@/db/queries/financas";
import { atualizarReserva } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";

const reservaSchema = z.object({
  reservaId: z.string(),
  status: z.enum(["pre_reserva", "confirmada", "concluida", "cancelada"]),
  lancarComoReceita: z.literal("on").optional(),
  valor: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  sinal: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  vencimentoSaldo: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  observacoes: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  horaInicio: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  horaFim: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
});

export async function salvarReserva(_prevState: unknown, formData: FormData) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { erro: "Sessão expirada, faça login novamente." };

  const parsed = reservaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const { reservaId, lancarComoReceita, ...dados } = parsed.data;

  try {
    await atualizarReserva(usuario.id, reservaId, dados);
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Não foi possível salvar a reserva." };
  }

  if (lancarComoReceita === "on") {
    if (!dados.valor) {
      return { erro: "Reserva salva, mas informe o valor combinado pra lançar como receita." };
    }
    try {
      await criarLancamentoDeReserva(usuario.id, reservaId, dados.valor);
    } catch (e) {
      return { erro: e instanceof Error ? e.message : "Reserva salva, mas falhou ao lançar a receita." };
    }
    revalidatePath("/painel/financas");
  }

  revalidatePath(`/painel/reservas/${reservaId}`);
  revalidatePath("/painel/reservas");
  revalidatePath("/painel/agenda");
  return { sucesso: lancarComoReceita === "on" ? "Reserva atualizada e receita lançada." : "Reserva atualizada." };
}
