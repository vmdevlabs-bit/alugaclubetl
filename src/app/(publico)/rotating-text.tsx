"use client";

import { useEffect, useRef, useState } from "react";

// Slide vertical (estilo painel de embarque) — escolhido entre os 3 estilos
// testados no protótipo. Todas as opções ficam empilhadas e invisíveis na
// mesma célula de grid, reservando a largura da maior: sem isso o texto
// trocando de tamanho empurraria o resto da frase, dando um "pulo" visual.
export function RotatingText({
  options,
  intervalMs = 2800,
  destaque = true,
}: {
  options: string[];
  intervalMs?: number;
  // Só um dos dois giros da home leva a cor de destaque — duas palavras
  // competindo pela mesma cor na mesma frase diluem o que deveria chamar
  // atenção (ver seção de cor do unslop).
  destaque?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [saindo, setSaindo] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (options.length <= 1) return;
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzMovimento) return;

    function ciclo() {
      timerRef.current = setTimeout(() => {
        setSaindo(true);
        setTimeout(() => {
          setIndex((i) => (i + 1) % options.length);
          setSaindo(false);
          ciclo();
        }, 280);
      }, intervalMs);
    }
    ciclo();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [options, intervalMs]);

  return (
    // aria-hidden: o texto vivo (que troca sozinho) não deve ser lido por
    // leitor de tela — a frase completa e estática fica em um span .sr-only
    // ao lado, fora deste componente.
    <span aria-hidden className="relative inline-grid justify-items-center overflow-hidden align-top">
      {options.map((opcao) => (
        <span key={opcao} className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {opcao}
        </span>
      ))}
      <span
        className={`col-start-1 row-start-1 whitespace-nowrap transition-transform duration-300 ease-out ${destaque ? "text-primary" : ""}`}
        style={{ transform: saindo ? "translateY(-100%)" : "translateY(0)", opacity: saindo ? 0 : 1 }}
      >
        {options[index]}
      </span>
    </span>
  );
}
