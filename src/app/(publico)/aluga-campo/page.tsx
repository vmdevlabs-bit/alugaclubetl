import { listarEspacosPublicados } from "@/db/queries/publico";

import { EspacoCard } from "../espaco-card";

export const dynamic = "force-dynamic";

export default async function AlugaCampoPage() {
  const campos = await listarEspacosPublicados({ tipo: "campo_society" });

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-xl font-semibold">Campos de futebol society em Três Lagoas</h1>
        <p className="text-muted-foreground">
          Reserve o horário certo pro seu jogo — contato direto com o dono pelo WhatsApp.
        </p>
      </div>

      {campos.length === 0 ? (
        <p className="text-muted-foreground">Nenhum campo cadastrado ainda.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campos.map((campo) => (
            <EspacoCard key={campo.id} espaco={campo} />
          ))}
        </div>
      )}
    </div>
  );
}
