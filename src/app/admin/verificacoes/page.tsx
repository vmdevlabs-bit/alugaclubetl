import { listarVerificacoesPendentes } from "@/db/queries/admin-verificacoes";

import { VerificacoesLista } from "./verificacoes-lista";

export default async function AdminVerificacoesPage() {
  const itens = await listarVerificacoesPendentes();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Verificações</h1>
      <VerificacoesLista itens={itens} />
    </div>
  );
}
