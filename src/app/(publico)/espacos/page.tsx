import { listarEspacosPublicados } from "@/db/queries/publico";

import { EspacoCard } from "../espaco-card";
import { FiltrosForm } from "./filtros-form";

export const dynamic = "force-dynamic";

const TIPOS_VALIDOS = ["chacara", "rancho", "clube", "salao"] as const;

export default async function EspacosPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; capacidadeMin?: string; estrutura?: string | string[] }>;
}) {
  const params = await searchParams;
  const tipo = TIPOS_VALIDOS.includes(params.tipo as (typeof TIPOS_VALIDOS)[number])
    ? (params.tipo as (typeof TIPOS_VALIDOS)[number])
    : undefined;
  const capacidadeMin = params.capacidadeMin ? Number(params.capacidadeMin) : undefined;
  const estrutura = params.estrutura
    ? Array.isArray(params.estrutura)
      ? params.estrutura
      : [params.estrutura]
    : [];

  const espacos = await listarEspacosPublicados({ tipo, capacidadeMin, estrutura });

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-xl font-semibold">Espaços em Três Lagoas</h1>
      <FiltrosForm tipo={tipo} capacidadeMin={params.capacidadeMin} estrutura={estrutura} />

      {espacos.length === 0 ? (
        <p className="text-muted-foreground">Nenhum espaço encontrado com esses filtros.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {espacos.map((espaco) => (
            <EspacoCard key={espaco.id} espaco={espaco} />
          ))}
        </div>
      )}
    </div>
  );
}
