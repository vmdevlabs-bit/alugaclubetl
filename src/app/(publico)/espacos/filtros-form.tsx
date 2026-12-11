"use client";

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
import { ESTRUTURA_OPCOES } from "@/lib/estrutura";

import { LocalizacaoBotao } from "./localizacao-botao";

const TIPOS = [
  { value: "rancho", label: "Rancho" },
  { value: "clube", label: "Clube com piscina" },
  { value: "salao", label: "Salão de eventos" },
  { value: "campo_society", label: "Campo de futebol society" },
];

export function FiltrosForm({
  tipo,
  capacidadeMin,
  estrutura,
  lat,
  lng,
}: {
  tipo?: string;
  capacidadeMin?: string;
  estrutura: string[];
  lat?: number;
  lng?: number;
}) {
  return (
    <form className="flex flex-wrap items-start gap-4 rounded-lg border p-4">
      {lat !== undefined && <input type="hidden" name="lat" value={lat} />}
      {lng !== undefined && <input type="hidden" name="lng" value={lng} />}
      <div className="space-y-2">
        <Label htmlFor="tipo">Tipo</Label>
        <Select name="tipo" defaultValue={tipo ?? "todos"}>
          <SelectTrigger id="tipo" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            {TIPOS.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="capacidadeMin">Capacidade mínima</Label>
        <Input
          id="capacidadeMin"
          name="capacidadeMin"
          type="number"
          min={1}
          className="w-32"
          defaultValue={capacidadeMin}
        />
      </div>

      <div className="space-y-2">
        <Label>Estrutura</Label>
        <div className="flex flex-wrap items-center gap-4 py-2">
          {ESTRUTURA_OPCOES.map((opcao) => (
            <label key={opcao.value} className="flex items-center gap-2 text-sm">
              <Checkbox name="estrutura" value={opcao.value} defaultChecked={estrutura.includes(opcao.value)} />
              {opcao.label}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="invisible">Filtrar</Label>
        <Button type="submit">Filtrar</Button>
      </div>

      <div className="space-y-2">
        <Label className="invisible">Localização</Label>
        <LocalizacaoBotao temLocalizacao={lat !== undefined && lng !== undefined} />
      </div>
    </form>
  );
}
