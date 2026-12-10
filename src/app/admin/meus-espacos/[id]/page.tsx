import { notFound } from "next/navigation";

import { EspacoForm } from "@/app/painel/anuncio/espaco-form";
import { FotoUploader } from "@/app/painel/anuncio/foto-uploader";
import { getEspacoDoDonoPorId } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";

import { salvarEspacoAdminAction } from "../actions";
import { PublicarBotao } from "../publicar-botao";

const ROTULO_STATUS: Record<string, string> = {
  em_analise: "Em análise",
  publicado: "Publicado",
  pausado: "Pausado",
  removido: "Removido",
};

export default async function EditarEspacoAdminPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // /admin/layout.tsx já exige admin — aqui só precisamos do id do usuário.
  const admin = (await getUsuarioAtual())!;
  const espaco = await getEspacoDoDonoPorId(admin.id, id);
  if (!espaco) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">{espaco.nome}</h1>
          <p className="text-sm text-muted-foreground">Situação: {ROTULO_STATUS[espaco.status]}</p>
        </div>
        {espaco.status === "em_analise" && <PublicarBotao espacoId={espaco.id} />}
      </div>

      <EspacoForm espaco={espaco} action={salvarEspacoAdminAction} />

      <FotoUploader espacoId={espaco.id} fotos={espaco.fotos} />
    </div>
  );
}
