"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import {
  aprovarAction,
  pausarAction,
  pedirCorrecaoAction,
  reativarAction,
  recusarAction,
  removerAction,
} from "./actions";

type EmAnalise = {
  id: string;
  nome: string;
  slug: string;
  tipo: string;
  bairro: string;
  motivoStatus: string | null;
  declarouAutorizacao: boolean;
  donoNome: string;
};

type Moderado = {
  id: string;
  nome: string;
  slug: string;
  status: string;
  motivoStatus: string | null;
  donoNome: string;
};

function Linha({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-4 rounded-lg border p-3">{children}</div>;
}

function useAcoes() {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function rodar(acao: () => Promise<{ sucesso: boolean; erro?: string }>) {
    setErro(null);
    startTransition(async () => {
      const r = await acao();
      if (!r.sucesso) setErro(r.erro ?? "Falha ao atualizar o anúncio.");
    });
  }

  return { pending, erro, rodar };
}

export function EspacosEmAnalise({ espacos }: { espacos: EmAnalise[] }) {
  const { pending, erro, rodar } = useAcoes();

  if (espacos.length === 0) return <p className="text-muted-foreground">Nada em análise.</p>;

  return (
    <div className="space-y-2">
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {espacos.map((e) => (
        <Linha key={e.id}>
          <div>
            <p className="font-medium">
              {e.nome} · {e.tipo} · {e.bairro}
            </p>
            <p className="text-sm text-muted-foreground">
              Dono: {e.donoNome}
              {!e.declarouAutorizacao && " · não declarou autorização"}
            </p>
            {e.motivoStatus ? (
              <p className="text-sm text-amber-700">Aguardando correção do dono: {e.motivoStatus}</p>
            ) : (
              <p className="text-sm text-emerald-700">Pronto para revisão</p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" size="sm" disabled={pending} onClick={() => rodar(() => aprovarAction(e.id))}>
              Aprovar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => {
                const motivo = prompt("O que o dono precisa corrigir?");
                if (motivo) rodar(() => pedirCorrecaoAction(e.id, motivo));
              }}
            >
              Pedir correção
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() => {
                const motivo = prompt("Motivo da recusa:");
                if (motivo) rodar(() => recusarAction(e.id, motivo));
              }}
            >
              Recusar
            </Button>
          </div>
        </Linha>
      ))}
    </div>
  );
}

export function EspacosPublicados({ espacos }: { espacos: Moderado[] }) {
  const { pending, erro, rodar } = useAcoes();

  if (espacos.length === 0) return <p className="text-muted-foreground">Nenhum anúncio publicado.</p>;

  return (
    <div className="space-y-2">
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {espacos.map((e) => (
        <Linha key={e.id}>
          <div>
            <p className="font-medium">{e.nome}</p>
            <p className="text-sm text-muted-foreground">Dono: {e.donoNome}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => {
                const motivo = prompt("Motivo (opcional):");
                if (motivo === null) return;
                rodar(() => pausarAction(e.id, motivo || undefined));
              }}
            >
              Pausar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() => {
                const motivo = prompt("Motivo (opcional):");
                if (motivo === null) return;
                if (!confirm(`Remover "${e.nome}"? Isso é definitivo, não tem reativar depois.`)) return;
                rodar(() => removerAction(e.id, motivo || undefined));
              }}
            >
              Remover
            </Button>
          </div>
        </Linha>
      ))}
    </div>
  );
}

export function EspacosModerados({ espacos }: { espacos: Moderado[] }) {
  const { pending, erro, rodar } = useAcoes();

  if (espacos.length === 0) return <p className="text-muted-foreground">Nenhum anúncio pausado ou removido.</p>;

  return (
    <div className="space-y-2">
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {espacos.map((e) => (
        <Linha key={e.id}>
          <div>
            <p className="font-medium">
              {e.nome} · <span className="capitalize">{e.status}</span>
            </p>
            <p className="text-sm text-muted-foreground">Dono: {e.donoNome}</p>
            {e.motivoStatus && <p className="text-sm text-muted-foreground">Motivo: {e.motivoStatus}</p>}
          </div>
          {e.status === "pausado" && (
            <Button type="button" size="sm" disabled={pending} onClick={() => rodar(() => reativarAction(e.id))}>
              Reativar
            </Button>
          )}
        </Linha>
      ))}
    </div>
  );
}
