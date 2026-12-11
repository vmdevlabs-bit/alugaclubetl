"use server";

import { z } from "zod";

import { criarInteresse } from "@/db/queries/interesses";
import { getEspacoPublicadoPorSlug, getWhatsappDoEspacoPublicado } from "@/db/queries/publico";
import { linkInteresseWhatsapp } from "@/lib/whatsapp";

const horarioOpcional = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .optional();

const interesseSchema = z.object({
  slug: z.string(),
  dataDesejada: z.iso.date("Informe uma data válida"),
  // Só preenchido pra campo de futebol society — validado abaixo depois de
  // sabermos o tipo do espaço (o schema não sabe disso sozinho).
  horaInicio: horarioOpcional,
  horaFim: horarioOpcional,
  pessoas: z.coerce.number().int().positive("Informe o número de pessoas"),
  tipoEvento: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  nome: z.string().trim().min(2, "Informe seu nome"),
  telefone: z
    .string()
    .trim()
    .transform((v) => {
      const digitos = v.replace(/\D/g, "");
      return digitos.length > 11 && digitos.startsWith("55") ? digitos.slice(2) : digitos;
    })
    .pipe(z.string().min(10, "Informe um telefone válido com DDD")),
  mensagem: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  consentimento: z.literal("on", {
    error: "É preciso autorizar o envio dos seus dados ao dono",
  }),
});

export async function enviarInteresse(_prevState: unknown, formData: FormData) {
  const parsed = interesseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const espaco = await getEspacoPublicadoPorSlug(parsed.data.slug);
  if (!espaco) {
    return { erro: "Espaço não encontrado." };
  }

  if (espaco.tipo === "campo_society" && (!parsed.data.horaInicio || !parsed.data.horaFim)) {
    return { erro: "Informe o horário desejado." };
  }
  if (
    parsed.data.horaInicio &&
    parsed.data.horaFim &&
    parsed.data.horaFim !== "24:00" &&
    parsed.data.horaFim <= parsed.data.horaInicio
  ) {
    return { erro: "O horário de fim precisa ser depois do início." };
  }

  try {
    await criarInteresse({
      espacoId: espaco.id,
      dataDesejada: parsed.data.dataDesejada,
      horaInicio: parsed.data.horaInicio,
      horaFim: parsed.data.horaFim,
      pessoas: parsed.data.pessoas,
      tipoEvento: parsed.data.tipoEvento,
      nome: parsed.data.nome,
      telefone: parsed.data.telefone,
      mensagem: parsed.data.mensagem,
    });
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Não foi possível enviar o interesse." };
  }

  const whatsappDono = await getWhatsappDoEspacoPublicado(espaco.id);
  if (!whatsappDono) {
    return { erro: "Não foi possível enviar o interesse." };
  }

  const linkWhatsapp = linkInteresseWhatsapp({
    whatsappDono,
    nome: parsed.data.nome,
    dataDesejada: parsed.data.dataDesejada,
    horaInicio: parsed.data.horaInicio,
    horaFim: parsed.data.horaFim,
    pessoas: parsed.data.pessoas,
    tipoEvento: parsed.data.tipoEvento,
  });

  return { sucesso: true as const, linkWhatsapp };
}
