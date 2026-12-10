"use client";

import { useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { itensInventario } from "@/db/schema";

import { adicionarItemInventarioAction, removerItemInventarioAction } from "./actions";

type Item = typeof itensInventario.$inferSelect;

export function InventarioEditor({ espacoId, itens }: { espacoId: string; itens: Item[] }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function adicionar(formData: FormData) {
    setErro(null);
    const nome = String(formData.get("nome") ?? "");
    const quantidade = Number(formData.get("quantidade") ?? 1);
    startTransition(async () => {
      try {
        await adicionarItemInventarioAction(espacoId, nome, quantidade);
        formRef.current?.reset();
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível adicionar o item.");
      }
    });
  }

  function remover(itemId: string) {
    startTransition(() => removerItemInventarioAction(espacoId, itemId));
  }

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <h2 className="font-medium">Inventário</h2>
      <p className="text-sm text-muted-foreground">
        Itens que o espaço já tem (mesas, cadeiras, fogão, freezer, talheres...) — ajuda o cliente a saber o
        que precisa levar.
      </p>

      {itens.length > 0 && (
        <div className="space-y-1">
          {itens.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
              <span>
                {item.nome} · {item.quantidade}
              </span>
              <button
                type="button"
                disabled={pending}
                onClick={() => remover(item.id)}
                className="text-xs text-destructive underline"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      )}

      <form ref={formRef} action={adicionar} className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <label htmlFor="inv-nome" className="text-sm">
            Item
          </label>
          <Input id="inv-nome" name="nome" placeholder="Ex.: Mesa" required />
        </div>
        <div className="space-y-1">
          <label htmlFor="inv-quantidade" className="text-sm">
            Quantidade
          </label>
          <Input id="inv-quantidade" name="quantidade" type="number" min={1} defaultValue={1} required />
        </div>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Salvando..." : "Adicionar"}
        </Button>
      </form>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
    </div>
  );
}
