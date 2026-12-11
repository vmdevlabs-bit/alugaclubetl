"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { getEspacoDoDonoPorId } from "@/db/queries/espacos";
import { ESTRUTURA_OPCOES } from "@/lib/estrutura";

const TIPOS = [
  { value: "rancho", label: "Rancho" },
  { value: "clube", label: "Clube com piscina" },
  { value: "salao", label: "Salão de eventos" },
  { value: "campo_society", label: "Campo de futebol society" },
];

type EspacoPrefill = Awaited<ReturnType<typeof getEspacoDoDonoPorId>>;
type AcaoSalvar = (
  prevState: unknown,
  formData: FormData,
) => Promise<{ erro?: string; sucesso?: string } | undefined>;

export function EspacoForm({
  espaco,
  action,
}: {
  espaco: EspacoPrefill;
  action: AcaoSalvar;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-6 rounded-lg border p-4">
      {espaco?.id && <input type="hidden" name="espacoId" value={espaco.id} />}

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">Sobre o espaço</h3>
        <div className="space-y-2">
          <Label htmlFor="nome">Nome do espaço</Label>
          <Input id="nome" name="nome" defaultValue={espaco?.nome} required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue={espaco?.tipo} required>
            <SelectTrigger id="tipo" className="w-full">
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              {TIPOS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="text-sm font-semibold text-muted-foreground">Localização e capacidade</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bairro">Bairro</Label>
            <Input id="bairro" name="bairro" defaultValue={espaco?.bairro} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="capacidade">Capacidade (pessoas)</Label>
            <Input
              id="capacidade"
              name="capacidade"
              type="number"
              min={1}
              defaultValue={espaco?.capacidade}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="endereco">Endereço completo (privado, não aparece no site)</Label>
          <Input id="endereco" name="endereco" defaultValue={espaco?.endereco} required />
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="text-sm font-semibold text-muted-foreground">Preço e estrutura</h3>
        <div className="space-y-2">
          <Label htmlFor="precoAPartir">Preço a partir de (R$, opcional)</Label>
          <Input
            id="precoAPartir"
            name="precoAPartir"
            type="number"
            step="0.01"
            min={0}
            defaultValue={espaco?.precoAPartir ?? ""}
          />
        </div>

        <div className="space-y-2">
          <Label>Estrutura</Label>
          <div className="flex flex-wrap gap-4">
            {ESTRUTURA_OPCOES.map((opcao) => (
              <div key={opcao.value} className="flex items-center gap-2">
                <Checkbox
                  id={`estrutura-${opcao.value}`}
                  name="estrutura"
                  value={opcao.value}
                  defaultChecked={espaco?.estrutura.includes(opcao.value)}
                />
                <Label htmlFor={`estrutura-${opcao.value}`} className="font-normal">
                  {opcao.label}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="text-sm font-semibold text-muted-foreground">Descrição</h3>
        <div className="space-y-2">
          <Label htmlFor="descricao">Descrição</Label>
          <Textarea id="descricao" name="descricao" defaultValue={espaco?.descricao ?? ""} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="regras">Regras do espaço</Label>
          <Textarea id="regras" name="regras" defaultValue={espaco?.regras ?? ""} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="checkIn">Check-in (opcional)</Label>
            <Input id="checkIn" name="checkIn" type="time" defaultValue={espaco?.checkIn ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="checkOut">Check-out (opcional)</Label>
            <Input id="checkOut" name="checkOut" type="time" defaultValue={espaco?.checkOut ?? ""} />
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="text-sm font-semibold text-muted-foreground">Contato e autorização</h3>
        <div className="space-y-2">
          <Label htmlFor="whatsapp">WhatsApp que recebe os interesses (com DDD)</Label>
          <Input
            id="whatsapp"
            name="whatsapp"
            placeholder="67999999999"
            defaultValue={espaco?.whatsapp}
            required
          />
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="declarouAutorizacao"
            name="declarouAutorizacao"
            defaultChecked={espaco?.declarouAutorizacao}
          />
          <Label htmlFor="declarouAutorizacao" className="font-normal">
            Declaro que sou proprietário ou tenho autorização para alugar este espaço
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="aceitouTermos" name="aceitouTermos" defaultChecked={!!espaco?.termosAceitosEm} />
          <Label htmlFor="aceitouTermos" className="font-normal">
            Li e aceito os{" "}
            <a href="/termos/locador" target="_blank" className="underline">
              Termos de Local/Serviços
            </a>
          </Label>
        </div>
      </div>

      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
      {state?.sucesso && <p className="text-sm text-emerald-600">{state.sucesso}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Salvando..." : "Salvar anúncio"}
      </Button>
    </form>
  );
}
