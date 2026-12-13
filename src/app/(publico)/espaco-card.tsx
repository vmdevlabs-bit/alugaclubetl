import { Fish, Flame, Music, Waves } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { ESTRUTURA_OPCOES } from "@/lib/estrutura";
import { urlFotoPublica } from "@/lib/storage";

const TIPO_LABEL: Record<string, string> = {
  rancho: "Rancho",
  clube: "Clube com piscina",
  salao: "Salão de eventos",
  campo_society: "Campo de futebol society",
};

const ESTRUTURA_ICONE: Record<string, typeof Waves> = {
  piscina: Waves,
  rio: Fish,
  churrasqueira: Flame,
  som_permitido: Music,
};

export type EspacoCardDados = {
  slug: string;
  nome: string;
  tipo: string;
  bairro: string;
  capacidade: number;
  precoAPartir: string | null;
  verificado: boolean;
  novo: boolean;
  estrutura: string[];
  distanciaKm?: number | null;
  capa: string | null;
};

export function EspacoCard({ espaco }: { espaco: EspacoCardDados }) {
  return (
    <Link
      href={`/espaco/${espaco.slug}`}
      className="block overflow-hidden rounded-lg border transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-video bg-muted">
        {espaco.capa && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={urlFotoPublica(espaco.capa)}
            alt={espaco.nome}
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute top-2 left-2 flex gap-1.5">
          {espaco.verificado && (
            <Badge className="border-border/50 bg-background/80 text-foreground backdrop-blur-sm">Verificado</Badge>
          )}
          {espaco.novo && (
            <Badge className="border-border/50 bg-background/80 text-foreground backdrop-blur-sm">
              <span aria-hidden className="size-1.5 rounded-full bg-primary" />
              Novo
            </Badge>
          )}
        </div>
      </div>
      <div className="space-y-1 p-3">
        <h3 className="font-medium">{espaco.nome}</h3>
        <p className="text-sm text-muted-foreground">
          {TIPO_LABEL[espaco.tipo] ?? espaco.tipo} · {espaco.bairro} · até {espaco.capacidade} pessoas
        </p>
        {espaco.estrutura.length > 0 && (
          <div className="flex gap-3 pt-1 text-muted-foreground">
            {espaco.estrutura.map((valor) => {
              const Icone = ESTRUTURA_ICONE[valor];
              if (!Icone) return null;
              const label = ESTRUTURA_OPCOES.find((o) => o.value === valor)?.label ?? valor;
              return <Icone key={valor} className="h-4 w-4" aria-label={label} />;
            })}
          </div>
        )}
        {espaco.precoAPartir && (
          <p className="text-sm font-medium">
            A partir de R$ {espaco.precoAPartir}
            {espaco.tipo === "campo_society" ? "/hora" : ""}
          </p>
        )}
        {typeof espaco.distanciaKm === "number" && (
          <p className="text-sm text-muted-foreground">~{espaco.distanciaKm.toFixed(1)} km de você</p>
        )}
      </div>
    </Link>
  );
}
