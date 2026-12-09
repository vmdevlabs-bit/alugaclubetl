import { redirect } from "next/navigation";

import { getAssinaturaDoDono } from "@/db/queries/espacos";
import { listarInteressesDoDono } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { temAcessoCompleto } from "@/lib/planos";

import { InteressesLista } from "./interesses-lista";

export default async function InteressesPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/interesses");

  const [interesses, assinatura] = await Promise.all([
    listarInteressesDoDono(usuario.id),
    getAssinaturaDoDono(usuario.id),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Interesses recebidos</h1>
      <InteressesLista
        interesses={interesses}
        planoCompleto={temAcessoCompleto(assinatura, hojeCampoGrande())}
      />
    </div>
  );
}
