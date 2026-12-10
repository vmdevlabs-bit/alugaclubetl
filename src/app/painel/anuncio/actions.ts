"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  FOTOS_MAX,
  adicionarFoto,
  contarFotos,
  removerFoto,
  salvarLocalizacao,
  salvarMeuEspaco,
} from "@/db/queries/espacos";
import { solicitarVerificacao } from "@/db/queries/pagamentos";
// LIMITE_FOTOS não pode ser reexportado daqui: um módulo "use server" só pode
// exportar funções async. O consumidor importa FOTOS_MAX direto de db/queries.
import { getUsuarioAtual } from "@/lib/auth";
import { ESTRUTURA_OPCOES } from "@/lib/estrutura";
import { gerarPixParaCobranca } from "@/lib/pix";
import { createAdminClient } from "@/lib/supabase/admin";
import { PRECO_VERIFICACAO } from "@/lib/verificacao";

const BUCKET = "fotos";

const espacoSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do espaço"),
  tipo: z.enum(["chacara", "rancho", "clube", "salao"]),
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
});

export async function salvarEspaco(_prevState: unknown, formData: FormData) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { erro: "Sessão expirada, faça login novamente." };

  const parsed = espacoSchema.safeParse({
    ...Object.fromEntries(formData),
    estrutura: formData.getAll("estrutura"),
  });
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const { declarouAutorizacao, ...dados } = parsed.data;
  await salvarMeuEspaco(usuario.id, { ...dados, declarouAutorizacao: declarouAutorizacao === "on" });

  revalidatePath("/painel/anuncio");
  return { sucesso: "Anúncio salvo." };
}

export async function salvarLocalizacaoAction(latitude: number, longitude: number) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    throw new Error("Localização inválida.");
  }

  await salvarLocalizacao(usuario.id, latitude, longitude);
  revalidatePath("/painel/anuncio");
}

export async function solicitarVerificacaoAction() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  const link = process.env.INFINITEPAY_LINK_VERIFICACAO;
  const pix = gerarPixParaCobranca(PRECO_VERIFICACAO);
  if (!link && !pix) return { valor: PRECO_VERIFICACAO, link: null, pix: null };

  const pagamento = await solicitarVerificacao(usuario.id);
  revalidatePath("/painel/anuncio");
  return { valor: pagamento.valor, link: link ?? null, pix };
}

export async function criarUploadAssinado(espacoId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  const totalAtual = await contarFotos(usuario.id, espacoId);
  if (totalAtual === null) throw new Error("Espaço não encontrado");
  if (totalAtual >= FOTOS_MAX) throw new Error(`Máximo de ${FOTOS_MAX} fotos por anúncio`);

  // Extensão sempre webp: é o formato gerado pela compressão no navegador.
  const caminho = `${espacoId}/${randomUUID()}.webp`;
  const admin = createAdminClient();
  const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(caminho);
  if (error) throw new Error(error.message);

  return { token: data.token, caminho };
}

export async function confirmarFoto(espacoId: string, caminho: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await adicionarFoto(usuario.id, espacoId, caminho);
  revalidatePath("/painel/anuncio");
}

export async function excluirFoto(espacoId: string, fotoId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  const removida = await removerFoto(usuario.id, espacoId, fotoId);
  if (removida) {
    const admin = createAdminClient();
    await admin.storage.from(BUCKET).remove([removida.caminho]);
  }
  revalidatePath("/painel/anuncio");
}
