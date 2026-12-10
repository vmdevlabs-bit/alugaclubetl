import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { getAssinaturaDoDono, listarEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { limitePublicacoes } from "@/lib/planos";
import { linkCompartilharEspaco } from "@/lib/whatsapp";

// Origin só vem preenchido em requisições cross-origin/POST — uma navegação
// GET normal (abrir esta página) não manda esse cabeçalho, então ele não
// serve aqui. Host é obrigatório em toda requisição HTTP e reflete o
// domínio de verdade da requisição.
async function origemAtual() {
  const h = await headers();
  const host = h.get("host");
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const protocolo = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return `${protocolo}://${host}`;
}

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
  const bateuCota = espacos.length >= limite;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Meus espaços</h1>
          <p className="text-sm text-muted-foreground">
            {limite === 0
              ? "Você ainda não tem um plano assinado."
              : `${espacos.length} de ${limite} publicação(ões) do seu plano.`}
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
                    <Link href={`/espaco/${e.slug}`} target="_blank" className="text-sm underline">
                      Ver no site
                    </Link>
                    <a
                      href={linkCompartilharEspaco({ nome: e.nome, url: `${origem}/espaco/${e.slug}` })}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm underline"
                    >
                      Compartilhar
                    </a>
                  </>
                )}
                <Link href={`/painel/espacos/${e.id}`} className="text-sm underline">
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
