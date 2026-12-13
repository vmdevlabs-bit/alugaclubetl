"use client";

import { useEffect, useRef, useState } from "react";

import { urlFotoPublica } from "@/lib/storage";

export type CartaoDestaque = {
  nome: string;
  bairro: string;
  precoAPartir: string | null;
  tipo: string;
  verificado: boolean;
  novo: boolean;
  capa: string | null;
};

const POS_FRENTE = "rotate-3 translate-x-0 translate-y-0 scale-100 opacity-100 z-[3]";
const POS_TRAS = "-rotate-6 translate-x-[18px] translate-y-[22px] scale-100 opacity-75 z-[2]";
const POS_SAI = "rotate-12 translate-x-[120px] -translate-y-[50px] scale-90 opacity-0 z-[4]";
const POS_ENTRA = "-rotate-12 translate-x-[36px] translate-y-[46px] scale-[0.85] opacity-0 z-[1]";

function Cartao({ item, posicao }: { item: CartaoDestaque; posicao: string }) {
  const rotulo = item.verificado ? "Verificado" : item.novo ? "Novo" : null;

  return (
    <div
      className={`absolute inset-x-4 overflow-hidden rounded-2xl border border-border bg-card shadow-xl transition-all duration-500 ease-out ${posicao}`}
    >
      <div className="relative flex h-28 items-end bg-muted p-3">
        {item.capa && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={urlFotoPublica(item.capa)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        {rotulo && (
          <span className="relative flex items-center gap-1.5 rounded-full border border-border/50 bg-background/80 px-2 py-0.5 text-xs font-medium text-foreground backdrop-blur-sm">
            {item.novo && !item.verificado && <span aria-hidden className="size-1.5 rounded-full bg-primary" />}
            {rotulo}
          </span>
        )}
      </div>
      <div className="space-y-1 p-3">
        <p className="font-semibold">{item.nome}</p>
        <p className="text-sm text-muted-foreground">
          {item.bairro}
          {item.precoAPartir
            ? ` · a partir de R$ ${item.precoAPartir}${item.tipo === "campo_society" ? "/hora" : ""}`
            : ""}
        </p>
      </div>
    </div>
  );
}

// Reaproveita os destaques reais que a home já busca (listarDestaques) em vez
// de inventar nomes de negócio fictícios — com 0 ou 1 destaque fica estático
// (não tem o que revezar), com 2+ troca sozinho a cada alguns segundos, estilo
// baralho: o da frente sai, o de trás assume, um novo entra por trás.
export function HeroCardDeck({ destaques }: { destaques: CartaoDestaque[] }) {
  const [frente, setFrente] = useState(0);
  const [tras, setTras] = useState(1 % Math.max(destaques.length, 1));
  const [proximo, setProximo] = useState(2 % Math.max(destaques.length, 1));
  const [saindo, setSaindo] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (destaques.length < 2) return;
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzMovimento) return;

    function ciclo() {
      timerRef.current = setTimeout(() => {
        setSaindo(true);
        setTimeout(() => {
          setFrente(tras);
          setTras(proximo);
          setProximo((p) => (p + 1) % destaques.length);
          setSaindo(false);
          ciclo();
        }, 500);
      }, 3200);
    }
    ciclo();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [destaques.length, tras, proximo]);

  if (destaques.length === 0) return null;

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <Cartao item={destaques[frente]} posicao={saindo ? POS_SAI : POS_FRENTE} />
      {destaques.length > 1 && (
        <Cartao item={destaques[tras]} posicao={saindo ? POS_FRENTE : POS_TRAS} />
      )}
      {destaques.length > 2 && saindo && <Cartao item={destaques[proximo]} posicao={POS_ENTRA} />}
      <div className="invisible h-72" aria-hidden />
    </div>
  );
}
