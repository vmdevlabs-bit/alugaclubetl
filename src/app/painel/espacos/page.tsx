import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { getAssinaturaDoDono, listarEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { limitePublicacoes } from "@/lib/planos";
import { origemAtual } from "@/lib/site";
import { linkCompartilharEspaco } from "@/lib/whatsapp";

import { EspacoAcoesMenu } from "./espaco-acoes-menu";

const ROTULO_STATUS: Record<string, string> = {
  em_analise: "Em análise",
  publicado: "Publicado",
  pausado: "Pausado",
  removido: "Removido",
};

export default async function MeusEspacosPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/espacos");

  const [espacos, assinatura, origem] = await Promise.all([
    listarEspacosDoDono(usuario.id),
    getAssinaturaDoDono(usuario.id),
    origemAtual(),
  ]);
  const limite = limitePublicacoes(assinatura, hojeCampoGrande());
  // Removido não ocupa mais vaga do plano — é exatamente o ponto de "Deletar".
  const publicacoesAtivas = espacos.filter((e) => e.status !== "removido").length;
  const bateuCota = publicacoesAtivas >= limite;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Meus espaços</h1>
          <p className="text-sm text-muted-foreground">
            {limite === 0
              ? "Você ainda não tem um plano assinado."
              : `${publicacoesAtivas} de ${limite} publicação(ões) do seu plano.`}
          </p>
        </div>
        {bateuCota ? (
          <Link href="/painel/plano" className="text-sm underline">
            {limite === 0 ? "Assinar um plano" : "Fazer upgrade pra cadastrar mais"}
          </Link>
        ) : (
          <Link href="/painel/espacos/novo" className={buttonVariants({ size: "sm" })}>
            Novo espaço
          </Link>
        )}
      </div>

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
                  <>
                    <Link
                      href={`/espaco/${e.slug}`}
                      target="_blank"
                      className={buttonVariants({ size: "sm", variant: "outline" })}
                    >
                      Ver no site
                    </Link>
                    <a
                      href={linkCompartilharEspaco({ nome: e.nome, url: `${origem}/espaco/${e.slug}` })}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({ size: "sm", variant: "outline" })}
                    >
                      Compartilhar
                    </a>
                  </>
                )}
                <EspacoAcoesMenu espacoId={e.id} status={e.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
