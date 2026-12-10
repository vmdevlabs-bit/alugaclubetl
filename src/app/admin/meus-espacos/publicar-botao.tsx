"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import { publicarAction } from "./actions";

export function PublicarBotao({ espacoId }: { espacoId: string }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function publicar() {
    setErro(null);
    startTransition(async () => {
      const resultado = await publicarAction(espacoId);
      if (!resultado.sucesso) setErro(resultado.erro);
    });
  }

  return (
    <div className="flex items-center gap-2">
      <Button type="button" size="sm" disabled={pending} onClick={publicar}>
        {pending ? "Publicando..." : "Publicar"}
      </Button>
      {erro && <p className="text-xs text-destructive">{erro}</p>}
    </div>
  );
}
