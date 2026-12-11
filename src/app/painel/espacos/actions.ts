"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  ativarEspacoDono,
  atualizarEspaco,
  criarEspaco,
  getAssinaturaDoDono,
  listarEspacosDoDono,
  pausarEspacoDono,
  removerEspacoDono,
} from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { limitePublicacoes } from "@/lib/planos";
import { espacoSchema } from "@/lib/validacao-espaco";

export async function salvarEspacoDonoAction(_prevState: unknown, formData: FormData) {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { erro: "Sessão expirada, faça login novamente." };

  const parsed = espacoSchema.safeParse({
    ...Object.fromEntries(formData),
    estrutura: formData.getAll("estrutura"),
  });
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const { declarouAutorizacao, aceitouTermos, ...dados } = parsed.data;
  const dadosEspaco = {
    ...dados,
    declarouAutorizacao: declarouAutorizacao === "on",
    aceitouTermos: aceitouTermos === "on",
  };
  const espacoId = formData.get("espacoId");

  if (typeof espacoId === "string" && espacoId) {
    await atualizarEspaco(usuario.id, espacoId, dadosEspaco);
    revalidatePath(`/painel/espacos/${espacoId}`);
    revalidatePath("/painel/espacos");
    return { sucesso: "Anúncio salvo." };
  }

  const [assinatura, existentes] = await Promise.all([
    getAssinaturaDoDono(usuario.id),
    listarEspacosDoDono(usuario.id),
  ]);
  const limite = limitePublicacoes(assinatura, hojeCampoGrande());
  // Removido não ocupa mais vaga do plano — é exatamente o ponto de "Deletar".
  const publicacoesAtivas = existentes.filter((e) => e.status !== "removido").length;
  if (publicacoesAtivas >= limite) {
    return {
      erro:
        limite === 0
          ? 'Assine um plano em "Meu plano" antes de cadastrar seu espaço.'
          : `Seu plano permite até ${limite} publicação(ões). Faça upgrade em "Meu plano" pra cadastrar mais espaços.`,
    };
  }

  const criado = await criarEspaco(usuario.id, dadosEspaco);
  revalidatePath("/painel/espacos");
  redirect(`/painel/espacos/${criado.id}`);
}

type ResultadoAcao = { sucesso: true } | { sucesso: false; erro: string };

export async function pausarEspacoAction(espacoId: string): Promise<ResultadoAcao> {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { sucesso: false, erro: "Sessão expirada, faça login novamente." };
  try {
    await pausarEspacoDono(usuario.id, espacoId);
    revalidatePath("/painel/espacos");
    return { sucesso: true };
  } catch (e) {
    return { sucesso: false, erro: e instanceof Error ? e.message : "Falha ao desativar." };
  }
}

export async function ativarEspacoAction(espacoId: string): Promise<ResultadoAcao> {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { sucesso: false, erro: "Sessão expirada, faça login novamente." };
  try {
    await ativarEspacoDono(usuario.id, espacoId);
    revalidatePath("/painel/espacos");
    return { sucesso: true };
  } catch (e) {
    return { sucesso: false, erro: e instanceof Error ? e.message : "Falha ao ativar." };
  }
}

export async function removerEspacoAction(espacoId: string): Promise<ResultadoAcao> {
  const usuario = await getUsuarioAtual();
  if (!usuario) return { sucesso: false, erro: "Sessão expirada, faça login novamente." };
  try {
    await removerEspacoDono(usuario.id, espacoId);
    revalidatePath("/painel/espacos");
    return { sucesso: true };
  } catch (e) {
    return { sucesso: false, erro: e instanceof Error ? e.message : "Falha ao remover." };
  }
}
