import Link from "next/link";
import { redirect } from "next/navigation";

import { getMeuEspaco } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";

import { EspacoForm } from "./espaco-form";
import { FotoUploader } from "./foto-uploader";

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

      <EspacoForm espaco={espaco} />

      {espaco && <FotoUploader espacoId={espaco.id} fotos={espaco.fotos} />}
    </div>
  );
}
