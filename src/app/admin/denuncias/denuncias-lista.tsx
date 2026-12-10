"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { dataCampoGrande, formatarDataPtBr } from "@/lib/datas";

import { arquivarAction, pausarAction } from "./actions";

const MOTIVO_LABEL: Record<string, string> = {
  golpe: "Golpe",
  informacao_falsa: "Informação falsa",
  nao_existe: "Espaço não existe",
  outro: "Outro",
};

type Denuncia = {
  id: string;
  espacoNome: string;
  motivo: string;
  descricao: string | null;
  telefone: string | null;
  criadoEm: Date;
};

export function DenunciasLista({ denuncias }: { denuncias: Denuncia[] }) {
  const [pending, startTransition] = useTransition();

  if (denuncias.length === 0) return <p className="text-muted-foreground">Nenhuma denúncia em aberto.</p>;

  return (
    <div className="space-y-2">
      {denuncias.map((d) => (
        <div key={d.id} className="flex items-center justify-between gap-4 rounded-lg border p-3">
          <div>
            <p className="font-medium">
              {d.espacoNome} · {MOTIVO_LABEL[d.motivo] ?? d.motivo}
            </p>
            {d.descricao && <p className="text-sm text-muted-foreground">{d.descricao}</p>}
            <p className="text-sm text-muted-foreground">
              {d.telefone ? `${d.telefone} · ` : ""}
              {formatarDataPtBr(dataCampoGrande(d.criadoEm))}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => startTransition(() => arquivarAction(d.id))}
            >
              Arquivar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() => startTransition(() => pausarAction(d.id))}
            >
              Pausar anúncio
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
