import { EspacoForm } from "@/app/painel/anuncio/espaco-form";

import { salvarEspacoAdminAction } from "../actions";

export default function NovoEspacoAdminPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Novo espaço</h1>
      <EspacoForm espaco={null} action={salvarEspacoAdminAction} />
    </div>
  );
}
