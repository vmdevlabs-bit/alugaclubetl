"use client";

import { MoreVertical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { ativarEspacoAction, pausarEspacoAction, removerEspacoAction } from "./actions";

export function EspacoAcoesMenu({ espacoId, status }: { espacoId: string; status: string }) {
  const router = useRouter();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function fechar() {
    if (detailsRef.current) detailsRef.current.open = false;
  }

  function desativar() {
    fechar();
    setErro(null);
    startTransition(async () => {
      const resultado = await pausarEspacoAction(espacoId);
      if (!resultado.sucesso) setErro(resultado.erro);
      else router.refresh();
    });
  }

  function ativar() {
    fechar();
    setErro(null);
    startTransition(async () => {
      const resultado = await ativarEspacoAction(espacoId);
      if (!resultado.sucesso) setErro(resultado.erro);
      else router.refresh();
    });
  }

  function remover() {
    fechar();
    if (!window.confirm("Remover este anúncio? Ele deixa de aparecer no site, mas os interesses e reservas já registrados continuam guardados.")) {
      return;
    }
    setErro(null);
    startTransition(async () => {
      const resultado = await removerEspacoAction(espacoId);
      if (!resultado.sucesso) setErro(resultado.erro);
      else router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <details ref={detailsRef} className="relative">
        <summary
          className="flex h-8 w-8 list-none items-center justify-center rounded-md hover:bg-accent [&::-webkit-details-marker]:hidden"
          aria-label="Ações do anúncio"
        >
          <MoreVertical className="h-4 w-4" />
        </summary>
        <nav className="absolute top-full right-0 z-10 mt-1 flex w-40 flex-col gap-1 rounded-md border bg-popover p-1 text-sm shadow-md">
          <Link
            href={`/painel/espacos/${espacoId}`}
            onClick={fechar}
            className="rounded px-2 py-1.5 text-popover-foreground hover:bg-accent"
          >
            Editar
          </Link>
          {status === "publicado" && (
            <button
              type="button"
              disabled={pending}
              onClick={desativar}
              className="rounded px-2 py-1.5 text-left text-popover-foreground hover:bg-accent disabled:opacity-50"
            >
              Desativar
            </button>
          )}
          {status === "pausado" && (
            <button
              type="button"
              disabled={pending}
              onClick={ativar}
              className="rounded px-2 py-1.5 text-left text-popover-foreground hover:bg-accent disabled:opacity-50"
            >
              Ativar
            </button>
          )}
          {status !== "removido" && (
            <button
              type="button"
              disabled={pending}
              onClick={remover}
              className="rounded px-2 py-1.5 text-left text-destructive hover:bg-accent disabled:opacity-50"
            >
              Deletar
            </button>
          )}
        </nav>
      </details>
      {erro && <p className="text-xs text-destructive">{erro}</p>}
    </div>
  );
}
