"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { formatarDataPtBr } from "@/lib/datas";
import { NOMES_IMPULSO, type TipoImpulso } from "@/lib/impulsos";

import { marcarPublicadoAction } from "./actions";

type Item = {
  id: string;
  tipo: string;
  inicio: string | null;
  fim: string | null;
  gratisDoPlano: boolean;
  espacoNome: string;
  donoNome: string;
};

export function ImpulsosFila({ itens }: { itens: Item[] }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  if (itens.length === 0) return <p className="text-muted-foreground">Nada na fila.</p>;

  return (
    <div className="space-y-2">
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {itens.map((i) => (
        <div key={i.id} className="flex items-center justify-between gap-4 rounded-lg border p-3">
          <div>
            <p className="font-medium">
              {i.espacoNome} · {NOMES_IMPULSO[i.tipo as TipoImpulso]}
              {i.gratisDoPlano && " (grátis)"}
            </p>
            <p className="text-sm text-muted-foreground">
              Dono: {i.donoNome}
              {i.inicio && i.fim && ` · previsto ${formatarDataPtBr(i.inicio)} a ${formatarDataPtBr(i.fim)}`}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                setErro(null);
                const r = await marcarPublicadoAction(i.id);
                if (!r.sucesso) setErro(r.erro ?? "Falha ao publicar.");
              })
            }
          >
            Marcar como publicado
          </Button>
        </div>
      ))}
    </div>
  );
}
