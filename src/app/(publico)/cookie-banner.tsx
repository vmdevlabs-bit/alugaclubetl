"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const CHAVE_LOCALSTORAGE = "aluga-clube-cookies";

// LGPD: decisão guardada só no navegador (localStorage), sem backend — se o
// acesso falhar (modo privado, storage bloqueado), não mostra o banner de
// novo a cada clique, só assume que já foi decidido.
export function CookieBanner() {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- decisão real só existe no cliente (localStorage), pós-hidratação
      if (!localStorage.getItem(CHAVE_LOCALSTORAGE)) setMostrar(true);
    } catch {
      // localStorage indisponível — não insiste, só não mostra o banner
    }
  }, []);

  function decidir(valor: "aceito" | "recusado") {
    try {
      localStorage.setItem(CHAVE_LOCALSTORAGE, valor);
    } catch {
      // segue sem persistir; o banner pode voltar a aparecer na próxima visita
    }
    setMostrar(false);
  }

  if (!mostrar) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 px-6 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          Usamos cookies só pra manter sua preferência de tema e sessão de login. Veja a{" "}
          <a href="/privacidade" className="underline">
            Política de Privacidade
          </a>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => decidir("recusado")}>
            Recusar
          </Button>
          <Button type="button" size="sm" onClick={() => decidir("aceito")}>
            Aceitar
          </Button>
        </div>
      </div>
    </div>
  );
}
