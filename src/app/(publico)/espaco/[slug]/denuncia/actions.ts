"use server";

import { z } from "zod";

import { criarDenuncia } from "@/db/queries/interesses";
import { getEspacoPublicadoPorSlug } from "@/db/queries/publico";

const denunciaSchema = z.object({
  slug: z.string(),
  motivo: z.enum(["golpe", "informacao_falsa", "nao_existe", "outro"]),
  descricao: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  telefone: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
});

export async function enviarDenuncia(_prevState: unknown, formData: FormData) {
  const parsed = denunciaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const espaco = await getEspacoPublicadoPorSlug(parsed.data.slug);
  if (!espaco) {
    return { erro: "Espaço não encontrado." };
  }

  await criarDenuncia({
    espacoId: espaco.id,
    motivo: parsed.data.motivo,
    descricao: parsed.data.descricao,
    telefone: parsed.data.telefone,
  });

  return { sucesso: "Denúncia enviada. Obrigado por ajudar a manter a plataforma segura." };
}
