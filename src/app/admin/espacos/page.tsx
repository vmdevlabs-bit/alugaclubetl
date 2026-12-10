import {
  listarEspacosEmAnalise,
  listarEspacosPausadosOuRemovidos,
  listarEspacosPublicadosAdmin,
} from "@/db/queries/admin-espacos";

import { EspacosEmAnalise, EspacosModerados, EspacosPublicados } from "./espacos-lista";

export default async function AdminEspacosPage() {
  const [emAnalise, publicados, moderados] = await Promise.all([
    listarEspacosEmAnalise(),
    listarEspacosPublicadosAdmin(),
    listarEspacosPausadosOuRemovidos(),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Espaços</h1>

      <section className="space-y-3">
        <h2 className="font-medium">Em análise</h2>
        <EspacosEmAnalise espacos={emAnalise} />
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Publicados</h2>
        <EspacosPublicados espacos={publicados} />
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Pausados e removidos</h2>
        <EspacosModerados espacos={moderados} />
      </section>
    </div>
  );
}
