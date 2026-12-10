import { listarEspacosPublicadosAdmin } from "@/db/queries/admin-espacos";
import { listarFilaImpulsos } from "@/db/queries/admin-impulsos";

import { CriarImpulsoForm } from "./criar-impulso-form";
import { ImpulsosFila } from "./impulsos-fila";

export default async function AdminImpulsosPage() {
  const [itens, espacos] = await Promise.all([listarFilaImpulsos(), listarEspacosPublicadosAdmin()]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Impulsos</h1>
        <p className="text-sm text-muted-foreground">
          Divulgação é decisão da equipe do Aluga Clube, não um pedido do dono. Escolha um espaço publicado pra
          programar um post/story nas redes sociais.
        </p>
        <CriarImpulsoForm espacos={espacos} />
      </div>

      <div className="space-y-3">
        <h2 className="font-medium">Fila de publicação</h2>
        <p className="text-sm text-muted-foreground">Máximo 2 publicações por dia.</p>
        <ImpulsosFila itens={itens} />
      </div>
    </div>
  );
}
