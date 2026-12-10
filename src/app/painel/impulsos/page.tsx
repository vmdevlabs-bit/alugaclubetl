import { redirect } from "next/navigation";

import { impulsoGratisDisponivel, listarImpulsosDoDono } from "@/db/queries/impulsos";
import { getUsuarioAtual } from "@/lib/auth";
import { formatarDataPtBr } from "@/lib/datas";
import { NOMES_IMPULSO, type TipoImpulso } from "@/lib/impulsos";

import { ImpulsosAcoes } from "./impulsos-acoes";

const STATUS_LABEL: Record<string, string> = {
  aguardando_pagamento: "Aguardando pagamento",
  agendado: "Agendado",
  publicado: "Publicado",
  expirado: "Expirado",
};

export default async function ImpulsosPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/impulsos");

  const [impulsos, gratisDisponivel] = await Promise.all([
    listarImpulsosDoDono(usuario.id),
    impulsoGratisDisponivel(usuario.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Impulsos</h1>

      <ImpulsosAcoes gratisDisponivel={gratisDisponivel} />

      <div>
        <h2 className="font-medium">Histórico</h2>
        {impulsos.length === 0 ? (
          <p className="text-muted-foreground">Nenhum impulso ainda.</p>
        ) : (
          <div className="space-y-2 pt-2">
            {impulsos.map((i) => (
              <div key={i.id} className="rounded-lg border p-3 text-sm">
                {NOMES_IMPULSO[i.tipo as TipoImpulso]} · {STATUS_LABEL[i.status] ?? i.status}
                {i.inicio && i.fim && (
                  <> · {formatarDataPtBr(i.inicio)} a {formatarDataPtBr(i.fim)}</>
                )}
                {i.gratisDoPlano && " · grátis do plano"}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
