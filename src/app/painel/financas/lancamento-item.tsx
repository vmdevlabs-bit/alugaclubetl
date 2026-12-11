"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { formatarDataPtBr } from "@/lib/datas";

import { removerLancamentoAction } from "./actions";

export type Lancamento = {
  id: string;
  tipo: "entrada" | "saida";
  origem: "manual" | "reserva";
  categoria: string | null;
  valor: string;
  data: string;
  descricao: string | null;
  espacoNome: string | null;
};

export function LancamentoItem({ lancamento }: { lancamento: Lancamento }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function remover() {
    if (!window.confirm("Remover esse lançamento?")) return;
    setErro(null);
    startTransition(async () => {
      const resultado = await removerLancamentoAction(lancamento.id);
      if (!resultado.sucesso) setErro(resultado.erro);
      else router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
      <div>
        <p className="font-medium">
          {formatarDataPtBr(lancamento.data)} ·{" "}
          <span className={lancamento.tipo === "entrada" ? "text-emerald-600" : "text-destructive"}>
            {lancamento.tipo === "entrada" ? "+" : "-"} R$ {lancamento.valor}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">
          {lancamento.espacoNome ?? "Geral"}
          {lancamento.categoria && ` · ${lancamento.categoria}`}
          {lancamento.origem === "reserva" && " · de uma reserva"}
          {lancamento.descricao && ` · ${lancamento.descricao}`}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={remover}>
          Remover
        </Button>
        {erro && <p className="text-xs text-destructive">{erro}</p>}
      </div>
    </div>
  );
}
