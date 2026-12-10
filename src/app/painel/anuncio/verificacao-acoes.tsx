"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import { solicitarVerificacaoAction } from "./actions";

export function VerificacaoAcoes() {
  const [pending, startTransition] = useTransition();
  const [resultado, setResultado] = useState<{ valor: string; link: string | null } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function solicitar() {
    setErro(null);
    startTransition(async () => {
      try {
        const r = await solicitarVerificacaoAction();
        setResultado(r);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível gerar o link de pagamento.");
      }
    });
  }

  if (resultado) {
    return (
      <div className="space-y-2">
        <p>Verificação: R$ {resultado.valor}</p>
        {resultado.link ? (
          <a href={resultado.link} target="_blank" rel="noreferrer" className="text-primary underline">
            Pagar com Pix (InfinitePay)
          </a>
        ) : (
          <p className="text-sm text-destructive">Pagamento indisponível no momento, fale com o suporte.</p>
        )}
        <p className="text-xs text-muted-foreground">
          Depois de pagar, o admin entra em contato para agendar a visita ou vídeo chamada.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Button type="button" size="sm" variant="outline" disabled={pending} onClick={solicitar}>
        Solicitar verificação
      </Button>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
    </div>
  );
}
