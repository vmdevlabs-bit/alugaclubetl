"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { formatarDataPtBr } from "@/lib/datas";
import { linkRespostaInteresse } from "@/lib/whatsapp";

import { transformarInteresseEmReserva } from "./actions";

type Interesse = {
  id: string;
  dataDesejada: string;
  pessoas: number;
  tipoEvento: string | null;
  nome: string;
  telefone: string;
  mensagem: string | null;
  criadoEm: Date;
};

export function InteressesLista({
  interesses,
  planoCompleto,
}: {
  interesses: Interesse[];
  planoCompleto: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [transformandoId, setTransformandoId] = useState<string | null>(null);

  if (interesses.length === 0) {
    return <p className="text-muted-foreground">Nenhum interesse recebido ainda.</p>;
  }

  return (
    <div className="space-y-3">
      {interesses.map((interesse) => (
        <div key={interesse.id} className="space-y-1 rounded-lg border p-4">
          <p className="font-medium">
            {interesse.nome} · {formatarDataPtBr(interesse.dataDesejada)} · {interesse.pessoas} pessoas
          </p>
          {interesse.tipoEvento && (
            <p className="text-sm text-muted-foreground">Evento: {interesse.tipoEvento}</p>
          )}
          {interesse.mensagem && <p className="text-sm">{interesse.mensagem}</p>}
          <p className="text-xs text-muted-foreground">
            Recebido em {interesse.criadoEm.toLocaleDateString("pt-BR")}
          </p>
          <div className="flex gap-3 pt-2">
            <a
              href={linkRespostaInteresse({
                telefoneInteressado: interesse.telefone,
                nomeInteressado: interesse.nome,
                dataDesejada: interesse.dataDesejada,
              })}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Responder no WhatsApp
            </a>
            {planoCompleto && (
              <Button
                type="button"
                size="sm"
                disabled={pending}
                onClick={() => {
                  setTransformandoId(interesse.id);
                  startTransition(async () => {
                    try {
                      await transformarInteresseEmReserva(interesse.id);
                    } finally {
                      setTransformandoId(null);
                    }
                  });
                }}
              >
                {transformandoId === interesse.id && <Loader2 className="h-4 w-4 animate-spin" />}
                {transformandoId === interesse.id ? "Transformando..." : "Transformar em reserva"}
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
