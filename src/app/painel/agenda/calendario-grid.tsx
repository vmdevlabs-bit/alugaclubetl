import Link from "next/link";

import { cn } from "cn";
import { diaDaSemanaPrimeiroDia, diasDoMes } from "@/lib/datas";

type ReservaResumo = { data: string; status: string };

const PRIORIDADE: Record<string, number> = {
  confirmada: 4,
  bloqueada: 3,
  pre_reserva: 2,
  concluida: 1,
};

const ROTULO: Record<string, string> = {
  confirmada: "Reservada",
  bloqueada: "Bloqueada",
  pre_reserva: "Pré-reserva",
  concluida: "Concluída",
};

const COR: Record<string, string> = {
  confirmada: "bg-emerald-100 text-emerald-900",
  bloqueada: "bg-zinc-200 text-zinc-900",
  pre_reserva: "bg-amber-100 text-amber-900",
  concluida: "bg-zinc-100 text-zinc-600",
};

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export function CalendarioGrid({
  ano,
  mes,
  espacoId,
  reservas,
  dataSelecionada,
}: {
  ano: number;
  mes: number;
  espacoId: string;
  reservas: ReservaResumo[];
  dataSelecionada?: string;
}) {
  const porData = new Map<string, string>();
  for (const r of reservas) {
    const atual = porData.get(r.data);
    if (!atual || (PRIORIDADE[r.status] ?? 0) > (PRIORIDADE[atual] ?? 0)) {
      porData.set(r.data, r.status);
    }
  }

  const dias = diasDoMes(ano, mes);
  const espacosVazios = diaDaSemanaPrimeiroDia(ano, mes);
  const mesParam = `${ano}-${String(mes).padStart(2, "0")}`;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {DIAS_SEMANA.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: espacosVazios }).map((_, i) => (
          <div key={`vazio-${i}`} />
        ))}
        {dias.map((data) => {
          const status = porData.get(data);
          const dia = Number(data.split("-")[2]);
          return (
            <Link
              key={data}
              href={`/painel/agenda?mes=${mesParam}&data=${data}&espacoId=${espacoId}`}
              className={cn(
                "flex aspect-square flex-col items-center justify-center rounded-md border text-sm",
                status ? COR[status] : "bg-background hover:bg-muted",
                dataSelecionada === data && "ring-2 ring-primary",
              )}
            >
              <span>{dia}</span>
              {status && <span className="text-[10px] leading-tight">{ROTULO[status]}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
