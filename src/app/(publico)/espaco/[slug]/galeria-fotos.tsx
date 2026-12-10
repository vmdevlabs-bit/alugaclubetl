"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

const FOTOS_POR_PAGINA = 3;

export function GaleriaFotos({ fotos, alt }: { fotos: { id: string; url: string }[]; alt: string }) {
  const totalPaginas = Math.ceil(fotos.length / FOTOS_POR_PAGINA);
  const [pagina, setPagina] = useState(0);
  const [indiceAberto, setIndiceAberto] = useState<number | null>(null);

  const inicio = pagina * FOTOS_POR_PAGINA;
  const fotosDaPagina = fotos.map((foto, indice) => ({ ...foto, indice })).slice(inicio, inicio + FOTOS_POR_PAGINA);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {fotosDaPagina.map((foto) => (
          <button
            key={foto.id}
            type="button"
            onClick={() => setIndiceAberto(foto.indice)}
            className="cursor-zoom-in"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto.url} alt={alt} className="aspect-square rounded-md object-cover" />
          </button>
        ))}
      </div>

      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setPagina((p) => Math.max(0, p - 1))}
            disabled={pagina === 0}
            aria-label="Fotos anteriores"
            className="rounded-md p-1.5 hover:bg-accent disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-sm text-muted-foreground">
            {pagina + 1} / {totalPaginas}
          </span>
          <button
            type="button"
            onClick={() => setPagina((p) => Math.min(totalPaginas - 1, p + 1))}
            disabled={pagina === totalPaginas - 1}
            aria-label="Próximas fotos"
            className="rounded-md p-1.5 hover:bg-accent disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}

      {indiceAberto !== null && (
        <Carrossel fotos={fotos} alt={alt} indice={indiceAberto} aoFechar={() => setIndiceAberto(null)} aoMudar={setIndiceAberto} />
      )}
    </div>
  );
}

function Carrossel({
  fotos,
  alt,
  indice,
  aoFechar,
  aoMudar,
}: {
  fotos: { id: string; url: string }[];
  alt: string;
  indice: number;
  aoFechar: () => void;
  aoMudar: (indice: number) => void;
}) {
  const anterior = () => aoMudar((indice - 1 + fotos.length) % fotos.length);
  const proxima = () => aoMudar((indice + 1) % fotos.length);

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflowAnterior;
    };
  }, []);

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") aoFechar();
      if (e.key === "ArrowLeft") aoMudar((indice - 1 + fotos.length) % fotos.length);
      if (e.key === "ArrowRight") aoMudar((indice + 1) % fotos.length);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [indice, fotos.length, aoFechar, aoMudar]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={aoFechar}
    >
      <button
        type="button"
        onClick={aoFechar}
        aria-label="Fechar"
        className="absolute top-4 right-4 rounded-full p-2 text-white hover:bg-white/10"
      >
        <X className="h-6 w-6" />
      </button>

      {fotos.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            anterior();
          }}
          aria-label="Foto anterior"
          className="absolute left-2 rounded-full p-2 text-white hover:bg-white/10 sm:left-4"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fotos[indice].url}
        alt={alt}
        className="max-h-full max-w-full rounded-md object-contain"
        onClick={(e) => e.stopPropagation()}
      />

      {fotos.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            proxima();
          }}
          aria-label="Próxima foto"
          className="absolute right-2 rounded-full p-2 text-white hover:bg-white/10 sm:right-4"
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      )}

      {fotos.length > 1 && (
        <p className="absolute bottom-4 text-sm text-white/80">
          {indice + 1} / {fotos.length}
        </p>
      )}
    </div>
  );
}
