import { listarPagamentosPendentes } from "@/db/queries/admin";

import { PagamentosLista } from "./pagamentos-lista";

export default async function FinanceiroPage() {
  const pagamentos = await listarPagamentosPendentes();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Financeiro — baixa manual</h1>
      <PagamentosLista pagamentos={pagamentos} />
    </div>
  );
}
