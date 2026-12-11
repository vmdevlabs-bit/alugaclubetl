import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { hojeCampoGrande } from "@/lib/datas";
import { ESTRUTURA_OPCOES } from "@/lib/estrutura";
import { temAcessoCompleto } from "@/lib/planos";
import { origemAtual } from "@/lib/site";
import { urlFotoPublica } from "@/lib/storage";
import { linkCompartilharEspaco } from "@/lib/whatsapp";

import { CalendarioPublico } from "./calendario-publico";
import { GaleriaFotos } from "./galeria-fotos";

const TIPO_LABEL: Record<string, string> = {
  rancho: "Rancho",
  clube: "Clube com piscina",
  salao: "Salão de eventos",
  campo_society: "Campo de futebol society",
};

export type EspacoDetalheDados = {
  slug: string;
  nome: string;
  tipo: string;
  bairro: string;
  capacidade: number;
  precoAPartir: string | null;
  descricao: string | null;
  estrutura: string[];
  regras: string | null;
  checkIn: string | null;
  checkOut: string | null;
  plano?: string | null;
  statusAssinatura?: string | null;
  proximaCobranca?: string | null;
  fotos: { id: string; caminho: string }[];
  itensInventario?: { id: string; nome: string; quantidade: number }[];
};

// Usado pela página pública do espaço e pela Prévia do dono no painel —
// só campos seguros para exibição (nunca endereço, whatsapp ou dono_id).
export async function EspacoDetalhe({
  espaco,
  acoes = true,
  datasOcupadas,
}: {
  espaco: EspacoDetalheDados;
  acoes?: boolean;
  datasOcupadas?: string[];
}) {
  const origem = acoes ? await origemAtual() : null;
  const nomesEstrutura = espaco.estrutura
    .map((valor) => ESTRUTURA_OPCOES.find((o) => o.value === valor)?.label ?? valor)
    .join(", ");

  return (
    <div className="space-y-6">
      {espaco.fotos.length > 0 && (
        <GaleriaFotos
          fotos={espaco.fotos.map((foto) => ({ id: foto.id, url: urlFotoPublica(foto.caminho) }))}
          alt={espaco.nome}
        />
      )}

      <div>
        <h1 className="text-2xl font-semibold">{espaco.nome}</h1>
        <p className="text-muted-foreground">
          {TIPO_LABEL[espaco.tipo] ?? espaco.tipo} · {espaco.bairro} · até {espaco.capacidade} pessoas
        </p>
        {espaco.precoAPartir && (
          <p className="mt-1 font-medium">
            A partir de R$ {espaco.precoAPartir}
            {espaco.tipo === "campo_society" ? "/hora" : ""} (valor informativo)
          </p>
        )}
      </div>

      {espaco.descricao && <p>{espaco.descricao}</p>}

      {nomesEstrutura && (
        <div>
          <h2 className="font-medium">Estrutura</h2>
          <p className="text-muted-foreground">{nomesEstrutura}</p>
        </div>
      )}

      {espaco.regras && (
        <div>
          <h2 className="font-medium">Regras do espaço</h2>
          <p className="text-muted-foreground">{espaco.regras}</p>
        </div>
      )}

      {(espaco.checkIn || espaco.checkOut) && (
        <div>
          <h2 className="font-medium">Horário</h2>
          <p className="text-muted-foreground">
            {espaco.checkIn && `Check-in a partir das ${espaco.checkIn.slice(0, 5)}`}
            {espaco.checkIn && espaco.checkOut && " · "}
            {espaco.checkOut && `Check-out até as ${espaco.checkOut.slice(0, 5)}`}
          </p>
        </div>
      )}

      {espaco.itensInventario && espaco.itensInventario.length > 0 && (
        <div>
          <h2 className="font-medium">O que tem no espaço</h2>
          <p className="text-muted-foreground">
            {espaco.itensInventario.map((item) => `${item.nome} (${item.quantidade})`).join(", ")}
          </p>
        </div>
      )}

      <div>
        <h2 className="font-medium">Datas livres</h2>
        {espaco.tipo === "campo_society" ? (
          // Campo reserva por horário, não por dia inteiro — o calendário de
          // "dia livre/ocupado" induziria a erro (um jogo às 19h deixaria o
          // dia inteiro parecendo ocupado). Sem widget de horário público
          // por enquanto: o dono confirma a disponibilidade pelo WhatsApp.
          <p className="text-muted-foreground">Consulte os horários disponíveis com o dono.</p>
        ) : temAcessoCompleto(
            { plano: espaco.plano, status: espaco.statusAssinatura, proximaCobranca: espaco.proximaCobranca },
            hojeCampoGrande(),
          ) ? (
          <CalendarioPublico datasOcupadas={datasOcupadas ?? []} />
        ) : (
          <p className="text-muted-foreground">Consulte a data com o dono.</p>
        )}
      </div>

      {acoes && (
        <div className="flex flex-wrap gap-3">
          <Link href={`/espaco/${espaco.slug}/interesse`} className={buttonVariants()}>
            Tenho interesse
          </Link>
          <a
            href={linkCompartilharEspaco({ nome: espaco.nome, url: `${origem}/espaco/${espaco.slug}` })}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            Compartilhar
          </a>
          <Link
            href={`/espaco/${espaco.slug}/denuncia`}
            className="text-sm text-muted-foreground underline"
          >
            Denunciar anúncio
          </Link>
        </div>
      )}

      <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        Nunca pague sinal sem visitar o espaço ou confirmar o dono. A plataforma só divulga e não
        recebe pagamentos da locação.
      </p>
    </div>
  );
}
