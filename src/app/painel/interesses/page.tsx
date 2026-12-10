import { redirect } from "next/navigation";

import { SeletorEspaco } from "@/app/painel/seletor-espaco";
import { getAssinaturaDoDono, resolverEspacoAtivo } from "@/db/queries/espacos";
import { listarInteressesDoDono } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { temAcessoCompleto } from "@/lib/planos";

import { InteressesLista } from "./interesses-lista";

export default async function InteressesPage({
  searchParams,
}: {
  searchParams: Promise<{ espacoId?: string }>;
}) {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/interesses");

  const params = await searchParams;
  const { espacos, selecionado } = await resolverEspacoAtivo(usuario.id, params.espacoId);

  if (!selecionado) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Interesses recebidos</h1>
        <p className="text-muted-foreground">Você ainda não cadastrou um espaço.</p>
      </div>
    );
  }

  const [interesses, assinatura] = await Promise.all([
    listarInteressesDoDono(usuario.id, selecionado.id),
    getAssinaturaDoDono(usuario.id),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Interesses recebidos</h1>
      <SeletorEspaco espacos={espacos} espacoIdAtual={selecionado.id} basePath="/painel/interesses" />
      <InteressesLista
        interesses={interesses}
        planoCompleto={temAcessoCompleto(assinatura, hojeCampoGrande())}
      />
    </div>
  );
}
