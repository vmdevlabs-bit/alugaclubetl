import { listarFilaImpulsos } from "@/db/queries/admin-impulsos";

import { ImpulsosFila } from "./impulsos-fila";

export default async function AdminImpulsosPage() {
  const itens = await listarFilaImpulsos();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Impulsos</h1>
      <p className="text-sm text-muted-foreground">
        Fila de posts e stories aguardando publicação na página de divulgação. Máximo 2 pagos por dia.
      </p>
      <ImpulsosFila itens={itens} />
    </div>
  );
}
