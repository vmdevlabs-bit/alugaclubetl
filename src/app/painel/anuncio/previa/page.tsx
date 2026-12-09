import Link from "next/link";
import { redirect } from "next/navigation";

import { EspacoDetalhe } from "@/app/(publico)/espaco/[slug]/espaco-detalhe";
import { getAssinaturaDoDono, getMeuEspaco } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";

export default async function PreviaPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/anuncio/previa");

  const espaco = await getMeuEspaco(usuario.id);
  if (!espaco) redirect("/painel/anuncio");

  const assinatura = await getAssinaturaDoDono(usuario.id);

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <div className="rounded-md border border-blue-300 bg-blue-50 p-3 text-sm text-blue-900">
        Prévia de como o inquilino vê seu anúncio — os botões de interesse e denúncia ficam
        desativados aqui. <Link href="/painel/anuncio" className="underline">Voltar a editar</Link>
      </div>
      <EspacoDetalhe
        espaco={{
          ...espaco,
          plano: assinatura?.plano,
          statusAssinatura: assinatura?.status,
          proximaCobranca: assinatura?.proximaCobranca,
        }}
        acoes={false}
      />
    </div>
  );
}
