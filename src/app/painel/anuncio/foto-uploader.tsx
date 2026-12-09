"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import type { fotos as fotosTable } from "@/db/schema";
import { FOTOS_MAX, FOTOS_MIN } from "@/lib/fotos";
import { createClient } from "@/lib/supabase/client";

import { confirmarFoto, criarUploadAssinado, excluirFoto } from "./actions";

const LARGURA_MAXIMA = 1600;

async function comprimirParaWebp(arquivo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, LARGURA_MAXIMA / bitmap.width);
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const contexto = canvas.getContext("2d");
  if (!contexto) throw new Error("Não foi possível processar a imagem");
  contexto.drawImage(bitmap, 0, 0, largura, altura);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar a imagem"))),
      "image/webp",
      0.85,
    );
  });
}

function urlPublica(caminho: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/fotos/${caminho}`;
}

type Foto = typeof fotosTable.$inferSelect;

export function FotoUploader({ espacoId, fotos }: { espacoId: string; fotos: Foto[] }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function aoSelecionarArquivos(event: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (arquivos.length === 0) return;

    if (fotos.length + arquivos.length > FOTOS_MAX) {
      setErro(`Máximo de ${FOTOS_MAX} fotos por anúncio.`);
      return;
    }

    setErro(null);
    setEnviando(true);
    try {
      const supabase = createClient();
      for (const arquivo of arquivos) {
        const blob = await comprimirParaWebp(arquivo);
        const { token, caminho } = await criarUploadAssinado(espacoId);
        const { error } = await supabase.storage
          .from("fotos")
          .uploadToSignedUrl(caminho, token, blob, { contentType: "image/webp" });
        if (error) throw error;
        await confirmarFoto(espacoId, caminho);
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao enviar a foto.");
    } finally {
      setEnviando(false);
    }
  }

  function remover(fotoId: string) {
    startTransition(() => {
      excluirFoto(espacoId, fotoId);
    });
  }

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">Fotos ({fotos.length}/{FOTOS_MAX})</h2>
        <label>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={enviando || fotos.length >= FOTOS_MAX}
            onChange={aoSelecionarArquivos}
          />
          <Button
            variant="outline"
            size="sm"
            disabled={enviando || fotos.length >= FOTOS_MAX}
            nativeButton={false}
            render={<span />}
          >
            {enviando ? "Enviando..." : "Adicionar fotos"}
          </Button>
        </label>
      </div>

      {fotos.length < FOTOS_MIN && (
        <p className="text-sm text-amber-600">
          Faltam {FOTOS_MIN - fotos.length} foto(s) para o mínimo exigido ({FOTOS_MIN}).
        </p>
      )}
      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {fotos.map((foto) => (
          <div key={foto.id} className="group relative aspect-square overflow-hidden rounded-md border">
            {/* Já comprimida para WebP no envio; next/image exigiria configurar remotePatterns sem ganho real aqui. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={urlPublica(foto.caminho)} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              disabled={pending}
              onClick={() => remover(foto.id)}
              className="absolute top-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              Excluir
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
