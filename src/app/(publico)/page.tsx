import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { listarDestaques } from "@/db/queries/publico";

import { EspacoCard } from "./espaco-card";
import { HeroCardDeck } from "./hero-card-deck";
import { RotatingText } from "./rotating-text";

export const dynamic = "force-dynamic";

// Sem "chácara" (tipo removido do site), sobra só substantivo masculino —
// "certo" não precisa mais girar junto pra concordar em gênero, fica fixo.
const TIPOS_ESPACO = ["Rancho", "Clube", "Campo"];
const OCASIOES = ["evento", "lazer", "festa"];

const TIPOS_TICKER = [
  "Rancho",
  "Clube com piscina",
  "Salão de eventos",
  "Campo society",
  "Rio",
  "Piscina",
  "Churrasqueira",
  "Som permitido",
  "Área de lazer",
];

const PASSOS = [
  {
    numero: "1",
    titulo: "Busque pelo bairro e pela data",
    descricao: "Filtre por capacidade, piscina, churrasqueira e veja quem está livre no fim de semana.",
  },
  {
    numero: "2",
    titulo: "Veja fotos e fale com o dono",
    descricao: "Sem cadastro, sem intermediário. Um clique abre o WhatsApp direto com o dono do espaço.",
  },
  {
    numero: "3",
    titulo: "Combine e aproveite a festa",
    descricao: "Preço, sinal e detalhes da locação ficam só entre você e o dono — a plataforma não cobra nada disso.",
  },
];

export default async function HomePage() {
  const destaques = await listarDestaques(3);

  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-10 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h1 className="text-4xl leading-[1.05] font-black tracking-tight sm:text-6xl">
              <span className="sr-only">Aluga o rancho certo pra festa em Três Lagoas</span>
              <span aria-hidden>
                Aluga <RotatingText options={TIPOS_ESPACO} intervalMs={3200} /> certo pra{" "}
                <RotatingText options={OCASIOES} intervalMs={2600} destaque={false} /> em Três Lagoas
              </span>
            </h1>
            <p className="max-w-md text-lg text-muted-foreground">
              Ranchos, clubes e campos de futebol society, com fotos, estrutura e contato direto com o
              dono pelo WhatsApp — sem taxa pra quem procura.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/espacos" className={buttonVariants({ size: "lg" })}>
                Ver espaços disponíveis
              </Link>
              <Link href="/cadastro" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Anunciar meu espaço
              </Link>
            </div>
          </div>
          <HeroCardDeck
            destaques={destaques.map((d) => ({
              nome: d.nome,
              bairro: d.bairro,
              precoAPartir: d.precoAPartir,
              tipo: d.tipo,
              verificado: d.verificado,
              novo: d.novo,
              capa: d.capa,
            }))}
          />
        </div>
      </section>

      <div className="overflow-hidden border-y border-border/70 bg-secondary/40 py-3">
        <div className="flex w-max gap-10 animate-marquee text-sm font-medium tracking-wide text-muted-foreground">
          {[...TIPOS_TICKER, ...TIPOS_TICKER].map((tipo, i) => (
            <span key={i} className="flex items-center gap-10">
              {tipo}
              <span aria-hidden className="text-muted-foreground/50">
                •
              </span>
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <h2 className="max-w-lg text-2xl font-bold sm:text-3xl">Do bairro ao WhatsApp em três passos</h2>
        <div className="mt-10 grid gap-10 sm:grid-cols-3">
          {PASSOS.map((passo) => (
            <div key={passo.numero} className="space-y-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {passo.numero}
              </span>
              <h3 className="font-semibold">{passo.titulo}</h3>
              <p className="text-sm text-muted-foreground">{passo.descricao}</p>
            </div>
          ))}
        </div>
      </section>

      {destaques.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-16 sm:pb-24">
          <h2 className="text-2xl font-bold sm:text-3xl">Em destaque</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {destaques.map((espaco) => (
              <EspacoCard key={espaco.id} espaco={espaco} />
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-border/70 bg-secondary/40">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 sm:flex-row sm:items-center sm:justify-between sm:py-20">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold sm:text-3xl">Tem um rancho, clube ou campo?</h2>
            <p className="max-w-md text-muted-foreground">
              Cadastre o seu espaço de graça e comece a receber mensagens de interesse direto no seu WhatsApp.
            </p>
          </div>
          <Link href="/cadastro" className={buttonVariants({ size: "lg" })}>
            Anunciar meu espaço
          </Link>
        </div>
      </section>
    </div>
  );
}
