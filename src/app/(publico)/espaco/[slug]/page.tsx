import { notFound } from "next/navigation";

import {
  getEspacoPublicadoPorSlug,
  listarDatasOcupadasPublico,
  registrarVisualizacaoPublico,
} from "@/db/queries/publico";
import { hojeCampoGrande } from "@/lib/datas";
import { temAcessoCompleto, temInventario } from "@/lib/planos";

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

  const assinatura = {
    plano: espaco.plano,
    status: espaco.statusAssinatura,
    proximaCobranca: espaco.proximaCobranca,
  };
  const hoje = hojeCampoGrande();
  const temAcesso = temAcessoCompleto(assinatura, hoje);
  // Campo não mostra o calendário público (reserva por horário, não por
  // dia) — ver EspacoDetalhe. Sem isso daria pra achar que buscar as datas
  // ocupadas aqui adianta alguma coisa.
  const datasOcupadas =
    temAcesso && espaco.tipo !== "campo_society" ? await listarDatasOcupadasPublico(espaco.id) : undefined;
  const liberaInventario = temInventario(assinatura, hoje);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <EspacoDetalhe
        espaco={{ ...espaco, itensInventario: liberaInventario ? espaco.itensInventario : undefined }}
        datasOcupadas={datasOcupadas}
      />
    </div>
  );
}
