import { getResumoFinanceiro, listarPagamentosPendentes } from "@/db/queries/admin";

import { PagamentosLista } from "./pagamentos-lista";

function Cartao({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold">{valor}</p>
    </div>
  );
}

export default async function FinanceiroPage() {
  const [pagamentos, resumo] = await Promise.all([listarPagamentosPendentes(), getResumoFinanceiro()]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Financeiro</h1>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Cartao label="Assinaturas ativas" valor={String(resumo.assinaturasAtivas)} />
        <Cartao label="Inadimplentes" valor={String(resumo.inadimplentes)} />
        <Cartao label="Pagamentos do mês" valor={`R$ ${resumo.pagamentosDoMes}`} />
        <Cartao label="Receita de impulsos" valor={`R$ ${resumo.receitaImpulsos}`} />
      </div>

      <div>
        <h2 className="font-medium">Baixa manual de pagamentos</h2>
        <div className="pt-2">
          <PagamentosLista pagamentos={pagamentos} />
        </div>
      </div>
    </div>
  );
}
