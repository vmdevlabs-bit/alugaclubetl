"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";

import { FOTOS_MAX, adicionarFoto, contarFotos, removerFoto, salvarLocalizacao } from "@/db/queries/espacos";
import { adicionarItemInventario, removerItemInventario } from "@/db/queries/inventario";
import { solicitarVerificacao } from "@/db/queries/pagamentos";
// LIMITE_FOTOS não pode ser reexportado daqui: um módulo "use server" só pode
// exportar funções async. O consumidor importa FOTOS_MAX direto de db/queries.
import { getUsuarioAtual } from "@/lib/auth";
import { gerarPixParaCobranca } from "@/lib/pix";
import { createAdminClient } from "@/lib/supabase/admin";
import { PRECO_VERIFICACAO } from "@/lib/verificacao";

const BUCKET = "fotos";

export async function salvarLocalizacaoAction(espacoId: string, latitude: number, longitude: number) {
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

  await salvarLocalizacao(usuario.id, espacoId, latitude, longitude);
  revalidatePath("/painel/espacos");
}

export async function solicitarVerificacaoAction() {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  const link = process.env.INFINITEPAY_LINK_VERIFICACAO;
  const pix = gerarPixParaCobranca(PRECO_VERIFICACAO);
  if (!link && !pix) return { valor: PRECO_VERIFICACAO, link: null, pix: null };

  const pagamento = await solicitarVerificacao(usuario.id);
  revalidatePath("/painel/espacos");
  return { valor: pagamento.valor, link: link ?? null, pix };
}

export async function adicionarItemInventarioAction(espacoId: string, nome: string, quantidade: number) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");
  if (!nome.trim()) throw new Error("Informe o nome do item.");
  if (!Number.isInteger(quantidade) || quantidade < 1) throw new Error("Quantidade inválida.");

  await adicionarItemInventario(usuario.id, espacoId, nome.trim(), quantidade);
  revalidatePath("/painel/espacos");
  revalidatePath("/admin/meus-espacos");
}

export async function removerItemInventarioAction(espacoId: string, itemId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  await removerItemInventario(usuario.id, espacoId, itemId);
  revalidatePath("/painel/espacos");
  revalidatePath("/admin/meus-espacos");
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
  revalidatePath("/painel/espacos");
}

export async function excluirFoto(espacoId: string, fotoId: string) {
  const usuario = await getUsuarioAtual();
  if (!usuario) throw new Error("Sessão expirada");

  const removida = await removerFoto(usuario.id, espacoId, fotoId);
  if (removida) {
    const admin = createAdminClient();
    await admin.storage.from(BUCKET).remove([removida.caminho]);
  }
  revalidatePath("/painel/espacos");
}
