"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import { salvarLocalizacaoAction } from "./actions";

export function LocalizacaoAcoes({ espacoId, temLocalizacao }: { espacoId: string; temLocalizacao: boolean }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  function usarLocalizacaoAtual() {
    setErro(null);
    setSucesso(false);

    if (!("geolocation" in navigator)) {
      setErro("Seu navegador não suporta localização.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (posicao) => {
        startTransition(async () => {
          try {
            await salvarLocalizacaoAction(espacoId, posicao.coords.latitude, posicao.coords.longitude);
            setSucesso(true);
          } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível salvar a localização.");
          }
        });
      },
      () => setErro("Não deu pra acessar sua localização. Verifique a permissão do navegador."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  return (
    <div className="space-y-2 rounded-lg border p-4">
      <h2 className="font-medium">Localização</h2>
      <p className="text-sm text-muted-foreground">
        Pra aparecer na busca por &quot;mais próximos de mim&quot;, precisamos da localização do espaço. Abra
        esta página <strong>de dentro do espaço</strong> (pelo celular) e clique no botão abaixo.
      </p>
      <Button type="button" size="sm" variant="outline" disabled={pending} onClick={usarLocalizacaoAtual}>
        {pending ? "Salvando..." : temLocalizacao ? "Atualizar localização atual" : "Usar minha localização atual"}
      </Button>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {sucesso && <p className="text-sm text-emerald-700">Localização salva.</p>}
    </div>
  );
}
