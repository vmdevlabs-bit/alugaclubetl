"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { PixPagamento } from "@/components/pix-pagamento";

import { assinarPlano, cancelarPlano } from "./actions";

export function PlanoAcoes({
  planoEscolhido,
  textoAssinar,
  mostrarCancelar,
  destacado,
}: {
  planoEscolhido: "basico" | "plus" | "pro";
  textoAssinar: string;
  mostrarCancelar: boolean;
  destacado: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [resultado, setResultado] = useState<{ valor: string; link: string | null; pix: string | null } | null>(
    null,
  );
  const [erro, setErro] = useState<string | null>(null);

  function aoAssinar() {
    setErro(null);
    startTransition(async () => {
      try {
        const r = await assinarPlano(planoEscolhido);
        setResultado(r);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível gerar o link de pagamento.");
      }
    });
  }

  if (resultado) {
    return (
      <div className="space-y-3 rounded-lg border p-4">
        {(resultado.pix || resultado.link) && (
          <p className="flex items-center gap-2 font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" />
            Pix gerado
          </p>
        )}
        <p>Valor da assinatura: R$ {resultado.valor}</p>
        {resultado.pix && <PixPagamento codigo={resultado.pix} />}
        {resultado.link && (
          <a href={resultado.link} target="_blank" rel="noreferrer" className="text-primary underline">
            Ou pagar com cartão (InfinitePay)
          </a>
        )}
        {!resultado.pix && !resultado.link && (
          <p className="text-sm text-destructive">
            Pagamento indisponível no momento, fale com o suporte.
          </p>
        )}
        {(resultado.pix || resultado.link) && (
          <p className="text-xs text-muted-foreground">
            Depois de pagar, nossa equipe confirma manualmente — pode levar algumas horas. Assim que
            confirmar, seu plano já aparece ativo aqui no painel.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant={destacado ? "default" : "outline"}
        className="w-full"
        disabled={pending}
        onClick={aoAssinar}
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? "Gerando link..." : textoAssinar}
      </Button>
      {mostrarCancelar && (
        <Button
          type="button"
          variant="destructive"
          className="w-full"
          disabled={pending}
          onClick={() => {
            if (!confirm("Cancelar a assinatura? Você mantém o acesso até o fim do período já pago.")) {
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
