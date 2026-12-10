import { redirect } from "next/navigation";

import { listarImpulsosDoDono } from "@/db/queries/impulsos";
import { getUsuarioAtual } from "@/lib/auth";
import { formatarDataPtBr } from "@/lib/datas";
import { NOMES_IMPULSO, type TipoImpulso } from "@/lib/impulsos";

const STATUS_LABEL: Record<string, string> = {
  aguardando_pagamento: "Aguardando publicação",
  agendado: "Agendado",
  publicado: "Publicado",
  expirado: "Expirado",
};

export default async function ImpulsosPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/impulsos");

  const impulsos = await listarImpulsosDoDono(usuario.id);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Impulsos</h1>
      <p className="text-sm text-muted-foreground">
        A divulgação do seu espaço nas redes sociais do Aluga Clube é feita pela nossa equipe, sem custo — é um
        diferencial de todo anúncio publicado. Aqui você acompanha quando isso aconteceu.
      </p>

      <div>
        <h2 className="font-medium">Histórico</h2>
        {impulsos.length === 0 ? (
          <p className="text-muted-foreground">Ainda não divulgamos seu espaço.</p>
        ) : (
          <div className="space-y-2 pt-2">
            {impulsos.map((i) => (
              <div key={i.id} className="rounded-lg border p-3 text-sm">
                {NOMES_IMPULSO[i.tipo as TipoImpulso]} · {STATUS_LABEL[i.status] ?? i.status}
                {i.inicio && i.fim && (
                  <> · {formatarDataPtBr(i.inicio)} a {formatarDataPtBr(i.fim)}</>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
