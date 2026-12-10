import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { listarEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";

import { PublicarBotao } from "./publicar-botao";

const ROTULO_STATUS: Record<string, string> = {
  em_analise: "Em análise",
  publicado: "Publicado",
  pausado: "Pausado",
  removido: "Removido",
};

export default async function MeusEspacosAdminPage() {
  // /admin/layout.tsx já exige admin — aqui só precisamos do id do usuário.
  const admin = (await getUsuarioAtual())!;
  const espacos = await listarEspacosDoDono(admin.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Meus espaços</h1>
        <Link href="/admin/meus-espacos/novo" className={buttonVariants({ size: "sm" })}>
          Novo espaço
        </Link>
      </div>

      <p className="text-sm text-muted-foreground">
        Espaços cadastrados por você como administrador — sem assinatura, publicados direto por você.
      </p>

      {espacos.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum espaço cadastrado ainda.</p>
      ) : (
        <div className="space-y-2">
          {espacos.map((e) => (
            <div key={e.id} className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <div>
                <p className="font-medium">{e.nome}</p>
                <p className="text-sm text-muted-foreground">
                  {e.bairro} · {ROTULO_STATUS[e.status]}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {e.status === "publicado" && (
                  <Link href={`/espaco/${e.slug}`} target="_blank" className="text-sm underline">
                    Ver no site
                  </Link>
                )}
                {e.status === "em_analise" && <PublicarBotao espacoId={e.id} />}
                <Link href={`/admin/meus-espacos/${e.id}`} className="text-sm underline">
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
