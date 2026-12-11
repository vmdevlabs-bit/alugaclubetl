import { redirect } from "next/navigation";

import { contarInteressesPendentesDoDono, proximaReservaConfirmadaDoDono } from "@/db/queries/reservas";
import { getAssinaturaDoDono, listarEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { limitePublicacoes, planoEfetivo } from "@/lib/planos";

import { BoasVindasModal } from "./boas-vindas-modal";
import { AtalhosGrid, ResumoKpis } from "./resumo-painel";

export default async function PainelPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel");

  const espacos = await listarEspacosDoDono(usuario.id);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Bem-vindo</h1>
      {espacos.length === 0 ? (
        <BoasVindasModal />
      ) : (
        <ResumoDoDono donoId={usuario.id} espacos={espacos} />
      )}
    </div>
  );
}

async function ResumoDoDono({
  donoId,
  espacos,
}: {
  donoId: string;
  espacos: Awaited<ReturnType<typeof listarEspacosDoDono>>;
}) {
  const [assinatura, interessesPendentes, proximaReserva] = await Promise.all([
    getAssinaturaDoDono(donoId),
    contarInteressesPendentesDoDono(donoId),
    proximaReservaConfirmadaDoDono(donoId),
  ]);

  const espacosPorStatus = {
    publicado: espacos.filter((e) => e.status === "publicado").length,
    emAnalise: espacos.filter((e) => e.status === "em_analise").length,
    pausado: espacos.filter((e) => e.status === "pausado").length,
  };
  const publicacoesAtivas = espacosPorStatus.publicado + espacosPorStatus.emAnalise + espacosPorStatus.pausado;
  const hoje = hojeCampoGrande();

  return (
    <div className="space-y-6">
      <ResumoKpis
        espacos={espacosPorStatus}
        interessesPendentes={interessesPendentes}
        proximaReserva={proximaReserva}
        plano={assinatura ? { nome: planoEfetivo(assinatura, hoje), emUso: publicacoesAtivas, limite: limitePublicacoes(assinatura, hoje) } : null}
      />
      <AtalhosGrid />
    </div>
  );
}
