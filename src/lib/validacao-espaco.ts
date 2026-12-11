import { z } from "zod";

import { ESTRUTURA_OPCOES } from "@/lib/estrutura";

export const espacoSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do espaço"),
  tipo: z.enum(["rancho", "clube", "salao", "campo_society"]),
  bairro: z.string().trim().min(2, "Informe o bairro"),
  endereco: z.string().trim().min(5, "Informe o endereço completo"),
  capacidade: z.coerce.number().int().positive("Informe a capacidade"),
  precoAPartir: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  descricao: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  estrutura: z.array(z.enum(ESTRUTURA_OPCOES.map((o) => o.value) as [string, ...string[]])),
  regras: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  checkIn: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  checkOut: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
  whatsapp: z
    .string()
    .trim()
    .transform((v) => {
      const digitos = v.replace(/\D/g, "");
      // Guarda sem o 55: o link é wa.me/55<whatsapp>.
      return digitos.length > 11 && digitos.startsWith("55") ? digitos.slice(2) : digitos;
    })
    .pipe(z.string().min(10, "Informe um WhatsApp válido com DDD")),
  declarouAutorizacao: z.literal("on", {
    error: "Você precisa declarar que é o proprietário ou tem autorização",
  }),
  aceitouTermos: z.literal("on", {
    error: "Você precisa aceitar os Termos de Local/Serviços",
  }),
});
