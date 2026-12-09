"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import { assinarCompleto, cancelarPlano } from "./actions";

export function PlanoAcoes({
  textoAssinar,
  mostrarCancelar,
}: {
  textoAssinar: string;
  mostrarCancelar: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [resultado, setResultado] = useState<{ valor: string; link: string | null } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function aoAssinar() {
    setErro(null);
    startTransition(async () => {
      try {
        const r = await assinarCompleto();
        setResultado(r);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível gerar o link de pagamento.");
      }
    });
  }

  if (resultado) {
    return (
      <div className="space-y-2 rounded-lg border p-4">
        <p>Valor da assinatura: R$ {resultado.valor}</p>
        {resultado.link ? (
          <a
            href={resultado.link}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            Pagar com Pix (InfinitePay)
          </a>
        ) : (
          <p className="text-sm text-destructive">
            Pagamento indisponível no momento, fale com o suporte.
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Depois de pagar, a confirmação é manual e pode levar um tempo.
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Button type="button" disabled={pending} onClick={aoAssinar}>
        {pending ? "Gerando link..." : textoAssinar}
      </Button>
      {mostrarCancelar && (
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            if (!confirm("Cancelar a assinatura do Completo? Você mantém o acesso até o fim do período já pago.")) {
              return;
            }
            startTransition(() => cancelarPlano());
          }}
        >
          Cancelar
        </Button>
      )}
      {erro && <p className="text-sm text-destructive">{erro}</p>}
    </div>
  );
}
