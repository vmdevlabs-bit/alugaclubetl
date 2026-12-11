import { listarEspacosPublicados } from "@/db/queries/publico";
import { latitudeValida, longitudeValida } from "@/lib/distancia";

import { EspacoCard } from "../espaco-card";
import { FiltrosForm } from "./filtros-form";

export const dynamic = "force-dynamic";

const TIPOS_VALIDOS = ["rancho", "clube", "salao", "campo_society"] as const;

export default async function EspacosPage({
  searchParams,
}: {
  searchParams: Promise<{
    tipo?: string;
    capacidadeMin?: string;
    estrutura?: string | string[];
    lat?: string;
    lng?: string;
  }>;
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

  // Nunca confia em query param sem validar: só usa se for um número plausível.
  const latParsed = params.lat ? Number(params.lat) : undefined;
  const lngParsed = params.lng ? Number(params.lng) : undefined;
  const lat = latParsed !== undefined && latitudeValida(latParsed) ? latParsed : undefined;
  const lng = lngParsed !== undefined && longitudeValida(lngParsed) ? lngParsed : undefined;

  const espacos = await listarEspacosPublicados({ tipo, capacidadeMin, estrutura, lat, lng });

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-xl font-semibold">Espaços em Três Lagoas</h1>
      <FiltrosForm tipo={tipo} capacidadeMin={params.capacidadeMin} estrutura={estrutura} lat={lat} lng={lng} />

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
