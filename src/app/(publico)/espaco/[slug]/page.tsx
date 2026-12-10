import { notFound } from "next/navigation";

import {
  getEspacoPublicadoPorSlug,
  listarDatasOcupadasPublico,
  registrarVisualizacaoPublico,
} from "@/db/queries/publico";
import { hojeCampoGrande } from "@/lib/datas";
import { temAcessoCompleto } from "@/lib/planos";

import { EspacoDetalhe } from "./espaco-detalhe";

export const dynamic = "force-dynamic";

export default async function EspacoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const espaco = await getEspacoPublicadoPorSlug(slug);
  if (!espaco) notFound();

  try {
    await registrarVisualizacaoPublico(espaco.id);
  } catch {
    // contador de visualizações é só pro dashboard do admin, nunca derruba a página
  }

  const temAcesso = temAcessoCompleto(
    { plano: espaco.plano, status: espaco.statusAssinatura, proximaCobranca: espaco.proximaCobranca },
    hojeCampoGrande(),
  );
  const datasOcupadas = temAcesso ? await listarDatasOcupadasPublico(espaco.id) : undefined;

  return (
    <div className="mx-auto max-w-3xl p-6">
      <EspacoDetalhe espaco={espaco} datasOcupadas={datasOcupadas} />
    </div>
  );
}
