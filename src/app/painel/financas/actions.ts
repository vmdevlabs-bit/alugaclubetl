"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { criarLancamento, removerLancamento } from "@/db/queries/financas";
import { getUsuarioAtual } from "@/lib/auth";

const lancamentoSchema = z.object({
  espacoId: z
    .string()
    .trim()
    .transform((v) => (v === "" || v === "geral" ? undefined : v))
    .optional(),
  tipo: z.enum(["entrada", "saida"]),
  valor: z.coerce.number().positive("Informe um valor maior que zero").transform((v) => v.toFixed(2)),
  data: z.string().min(1, "Informe a data"),
  categoria: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  descricao: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
});

export async function criarLancamentoAction(_prevState: unknown, formData: FormData) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { erro: "Sessão expirada, faça login novamente." };

  const parsed = lancamentoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  try {
    await criarLancamento(usuario.id, parsed.data);
    revalidatePath("/painel/financas");
    return { sucesso: "Lançamento registrado." };
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Falha ao registrar lançamento." };
  }
}

export async function removerLancamentoAction(id: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { sucesso: false as const, erro: "Sessão expirada, faça login novamente." };

  try {
    await removerLancamento(usuario.id, id);
    revalidatePath("/painel/financas");
    return { sucesso: true as const };
  } catch (e) {
    return { sucesso: false as const, erro: e instanceof Error ? e.message : "Falha ao remover." };
  }
}
