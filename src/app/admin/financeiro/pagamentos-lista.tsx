"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { dataCampoGrande, formatarDataPtBr } from "@/lib/datas";

import { confirmarPagamentoAction } from "./actions";

type Pagamento = {
  id: string;
  tipo: string;
  valor: string;
  criadoEm: Date;
  donoNome: string;
  donoEmail: string | null;
  espacoNome: string | null;
};

export function PagamentosLista({ pagamentos }: { pagamentos: Pagamento[] }) {
  const [pending, startTransition] = useTransition();

  if (pagamentos.length === 0) {
    return <p className="text-muted-foreground">Nenhum pagamento pendente.</p>;
  }

  return (
    <div className="space-y-2">
      {pagamentos.map((p) => (
        <div key={p.id} className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="font-medium">
              {p.donoNome} · R$ {p.valor} · {p.tipo}
            </p>
            <p className="text-sm text-muted-foreground">
              {p.donoEmail} {p.espacoNome ? `· ${p.espacoNome}` : ""} · solicitado em{" "}
              {formatarDataPtBr(dataCampoGrande(p.criadoEm))}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={pending}
            onClick={() => startTransition(() => confirmarPagamentoAction(p.id))}
          >
            Marcar como pago
          </Button>
        </div>
      ))}
    </div>
  );
}
