"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

export function LocalizacaoBotao({ temLocalizacao }: { temLocalizacao: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function usarMinhaLocalizacao() {
    setErro(null);

    if (!("geolocation" in navigator)) {
      setErro("Seu navegador não suporta localização.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (posicao) => {
        // Arredonda pra ~100m: o bastante pra ordenar por distância, sem
        // guardar (nem mandar pro servidor) a localização exata de quem busca.
        const lat = posicao.coords.latitude.toFixed(3);
        const lng = posicao.coords.longitude.toFixed(3);

        const params = new URLSearchParams(searchParams);
        params.set("lat", lat);
        params.set("lng", lng);
        startTransition(() => router.replace(`/espacos?${params.toString()}`));
      },
      () => setErro("Não deu pra acessar sua localização. Verifique a permissão do navegador."),
      { timeout: 10_000 },
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <Button type="button" variant="outline" disabled={pending} onClick={usarMinhaLocalizacao}>
        {pending ? "Buscando..." : temLocalizacao ? "Atualizar minha localização" : "Ver os mais próximos de mim"}
      </Button>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
    </div>
  );
}
