import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { urlFotoPublica } from "@/lib/storage";

const TIPO_LABEL: Record<string, string> = {
  chacara: "Chácara",
  rancho: "Rancho",
  clube: "Clube",
  salao: "Salão com piscina",
};

export type EspacoCardDados = {
  slug: string;
  nome: string;
  tipo: string;
  bairro: string;
  capacidade: number;
  precoAPartir: string | null;
  verificado: boolean;
  distanciaKm?: number | null;
  capa: string | null;
};

export function EspacoCard({ espaco }: { espaco: EspacoCardDados }) {
  return (
    <Link
      href={`/espaco/${espaco.slug}`}
      className="block overflow-hidden rounded-lg border transition-shadow hover:shadow-md"
    >
      <div className="aspect-video bg-muted">
        {espaco.capa && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={urlFotoPublica(espaco.capa)}
            alt={espaco.nome}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="space-y-1 p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-medium">{espaco.nome}</h3>
          {espaco.verificado && <Badge variant="secondary">Verificado</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">
          {TIPO_LABEL[espaco.tipo] ?? espaco.tipo} · {espaco.bairro} · até {espaco.capacidade} pessoas
        </p>
        {espaco.precoAPartir && (
          <p className="text-sm font-medium">A partir de R$ {espaco.precoAPartir}</p>
        )}
        {typeof espaco.distanciaKm === "number" && (
          <p className="text-sm text-muted-foreground">~{espaco.distanciaKm.toFixed(1)} km de você</p>
        )}
      </div>
    </Link>
  );
}
