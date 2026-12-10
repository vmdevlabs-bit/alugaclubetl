"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { dataCampoGrande, formatarDataPtBr } from "@/lib/datas";
import { linkAgendarVerificacao } from "@/lib/whatsapp";

import { marcarComoVerificadoAction } from "./actions";

type Item = {
  pagamentoId: string;
  pagoEm: Date | null;
  espacoId: string;
  espacoNome: string;
  whatsapp: string;
  donoNome: string;
};

export function VerificacoesLista({ itens }: { itens: Item[] }) {
  const [pending, startTransition] = useTransition();

  if (itens.length === 0) return <p className="text-muted-foreground">Nenhuma verificação pendente.</p>;

  return (
    <div className="space-y-2">
      {itens.map((i) => (
        <div key={i.pagamentoId} className="flex items-center justify-between gap-4 rounded-lg border p-3">
          <div>
            <p className="font-medium">{i.espacoNome}</p>
            <p className="text-sm text-muted-foreground">
              Dono: {i.donoNome}
              {i.pagoEm && ` · pago em ${formatarDataPtBr(dataCampoGrande(i.pagoEm))}`}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <a
              href={linkAgendarVerificacao({ whatsappDono: i.whatsapp, espacoNome: i.espacoNome })}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary underline"
            >
              Agendar no WhatsApp
            </a>
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={() => startTransition(() => marcarComoVerificadoAction(i.espacoId))}
            >
              Marcar como verificado
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
