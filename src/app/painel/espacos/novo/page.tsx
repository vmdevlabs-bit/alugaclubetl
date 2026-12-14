import { redirect } from "next/navigation";

import { EspacoFormWizard } from "@/app/painel/anuncio/espaco-form-wizard";
import { cotaEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";

import { salvarEspacoDonoAction } from "../actions";
import { AvisoAssinatura } from "./aviso-assinatura";

export default async function NovoEspacoPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/espacos/novo");

  const { limite, ativos } = await cotaEspacosDoDono(usuario.id);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Novo espaço</h1>
      {ativos >= limite ? (
        <AvisoAssinatura limite={limite} ativos={ativos} />
      ) : (
        <EspacoFormWizard action={salvarEspacoDonoAction} />
      )}
    </div>
  );
}
