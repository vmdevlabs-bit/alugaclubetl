import Link from "next/link";
import { notFound } from "next/navigation";

import { EspacoForm } from "@/app/painel/anuncio/espaco-form";
import { FotoUploader } from "@/app/painel/anuncio/foto-uploader";
import { InventarioEditor } from "@/app/painel/anuncio/inventario-editor";
import { LocalizacaoAcoes } from "@/app/painel/anuncio/localizacao-acoes";
import { VerificacaoAcoes } from "@/app/painel/anuncio/verificacao-acoes";
import { listarItensInventario } from "@/db/queries/inventario";
import { getAssinaturaDoDono, getEspacoDoDonoPorId } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande, formatarDataPtBr, somarMeses } from "@/lib/datas";
import { temInventario } from "@/lib/planos";
import { MESES_VALIDADE_VERIFICACAO, verificacaoValida } from "@/lib/verificacao";

import { salvarEspacoDonoAction } from "../actions";

const ROTULO_STATUS: Record<string, string> = {
  em_analise: "Em análise",
  publicado: "Publicado",
  pausado: "Pausado",
  removido: "Removido",
};

export default async function EditarEspacoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const usuario = await getUsuarioAtual();
  if (!usuario) notFound();

  const [espaco, assinatura] = await Promise.all([
    getEspacoDoDonoPorId(usuario.id, id),
    getAssinaturaDoDono(usuario.id),
  ]);
  if (!espaco) notFound();

  const hoje = hojeCampoGrande();
  const liberaInventario = temInventario(assinatura, hoje);
  const itensInventario = liberaInventario ? await listarItensInventario(espaco.id) : [];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">{espaco.nome}</h1>
          <p className="text-sm text-muted-foreground">Situação: {ROTULO_STATUS[espaco.status]}</p>
        </div>
        <Link href={`/painel/espacos/${espaco.id}/previa`} className="text-sm underline">
          Prévia
        </Link>
      </div>

      {espaco.motivoStatus && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {espaco.status === "em_analise" ? "O admin pediu uma correção: " : "Observação do admin: "}
          {espaco.motivoStatus}
        </p>
      )}

      <EspacoForm espaco={espaco} action={salvarEspacoDonoAction} />

      <FotoUploader espacoId={espaco.id} fotos={espaco.fotos} />

      <LocalizacaoAcoes espacoId={espaco.id} temLocalizacao={espaco.latitude !== null} />

      {liberaInventario ? (
        <InventarioEditor espacoId={espaco.id} itens={itensInventario} />
      ) : (
        <div className="space-y-1 rounded-lg border p-4">
          <h2 className="font-medium">Inventário</h2>
          <p className="text-sm text-muted-foreground">
            Exclusivo do plano Pro.{" "}
            <Link href="/painel/plano" className="underline">
              Fazer upgrade
            </Link>
            .
          </p>
        </div>
      )}

      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="font-medium">Verificação</h2>
        {verificacaoValida(espaco.verificadoEm, hoje) ? (
          <p className="text-sm text-emerald-700">
            Verificado até {formatarDataPtBr(somarMeses(espaco.verificadoEm!, MESES_VALIDADE_VERIFICACAO))}.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {espaco.verificadoEm ? "Sua verificação venceu." : "Seu espaço ainda não é verificado."} O selo
              &quot;Verificado&quot; vale 12 meses.
            </p>
            <VerificacaoAcoes />
          </>
        )}
      </div>
    </div>
  );
}
