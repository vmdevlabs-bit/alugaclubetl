import Link from "next/link";
import { redirect } from "next/navigation";

import { getMeuEspaco } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande, formatarDataPtBr, somarMeses } from "@/lib/datas";
import { MESES_VALIDADE_VERIFICACAO, verificacaoValida } from "@/lib/verificacao";

import { EspacoForm } from "./espaco-form";
import { FotoUploader } from "./foto-uploader";
import { LocalizacaoAcoes } from "./localizacao-acoes";
import { VerificacaoAcoes } from "./verificacao-acoes";

export default async function MeuAnuncioPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/anuncio");

  const espaco = await getMeuEspaco(usuario.id);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Meu anúncio</h1>
          {espaco && (
            <p className="text-sm text-muted-foreground">
              Situação:{" "}
              {
                {
                  em_analise: "Em análise",
                  publicado: "Publicado",
                  pausado: "Pausado",
                  removido: "Removido",
                }[espaco.status]
              }
            </p>
          )}
        </div>
        {espaco && (
          <Link href="/painel/anuncio/previa" className="text-sm underline">
            Prévia
          </Link>
        )}
      </div>

      {espaco?.motivoStatus && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {espaco.status === "em_analise" ? "O admin pediu uma correção: " : "Observação do admin: "}
          {espaco.motivoStatus}
        </p>
      )}

      <EspacoForm espaco={espaco} />

      {espaco && <FotoUploader espacoId={espaco.id} fotos={espaco.fotos} />}

      {espaco && <LocalizacaoAcoes temLocalizacao={espaco.latitude !== null} />}

      {espaco && (
        <div className="space-y-2 rounded-lg border p-4">
          <h2 className="font-medium">Verificação</h2>
          {verificacaoValida(espaco.verificadoEm, hojeCampoGrande()) ? (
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
      )}
    </div>
  );
}
