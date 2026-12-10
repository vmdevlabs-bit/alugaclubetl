import Link from "next/link";
import { notFound } from "next/navigation";

import { EspacoDetalhe } from "@/app/(publico)/espaco/[slug]/espaco-detalhe";
import { listarItensInventario } from "@/db/queries/inventario";
import { getAssinaturaDoDono, getEspacoDoDonoPorId } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande } from "@/lib/datas";
import { temInventario } from "@/lib/planos";

export default async function PreviaEspacoPage({ params }: { params: Promise<{ id: string }> }) {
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
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <div className="rounded-md border border-blue-300 bg-blue-50 p-3 text-sm text-blue-900">
        Prévia de como o inquilino vê seu anúncio — os botões de interesse e denúncia ficam
        desativados aqui.{" "}
        <Link href={`/painel/espacos/${espaco.id}`} className="underline">
          Voltar a editar
        </Link>
      </div>
      <EspacoDetalhe
        espaco={{
          ...espaco,
          plano: assinatura?.plano,
          statusAssinatura: assinatura?.status,
          proximaCobranca: assinatura?.proximaCobranca,
          itensInventario,
        }}
        acoes={false}
      />
    </div>
  );
}
