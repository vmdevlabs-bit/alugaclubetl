import { EspacoForm } from "@/app/painel/anuncio/espaco-form";

import { salvarEspacoDonoAction } from "../actions";

export default function NovoEspacoPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Novo espaço</h1>
      <EspacoForm espaco={null} action={salvarEspacoDonoAction} />
    </div>
  );
}
