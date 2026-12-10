import { cn } from "cn";
import { diaDaSemanaPrimeiroDia, diasDoMes, hojeCampoGrande } from "@/lib/datas";

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

// Só livre/ocupado — nunca nome, telefone, valor ou situação da reserva.
export function CalendarioPublico({ datasOcupadas }: { datasOcupadas: string[] }) {
  const ocupadas = new Set(datasOcupadas);
  const hoje = hojeCampoGrande();
  const [anoHoje, mesHoje] = hoje.split("-").map(Number);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-emerald-600 bg-emerald-100 dark:border-emerald-400 dark:bg-emerald-900" />
          Livre
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border bg-muted" />
          Ocupado ou indisponível
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {[0, 1].map((offset) => {
          let ano = anoHoje;
          let mes = mesHoje + offset;
          if (mes > 12) {
            mes -= 12;
            ano += 1;
          }
          const dias = diasDoMes(ano, mes);
          const espacosVazios = diaDaSemanaPrimeiroDia(ano, mes);
          const nomeMes = new Date(Date.UTC(ano, mes - 1, 1)).toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          });

          return (
            <div key={offset} className="space-y-2">
              <h3 className="text-sm font-medium capitalize">{nomeMes}</h3>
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
                  const ocupado = ocupadas.has(data) || data < hoje;
                  const dia = Number(data.split("-")[2]);
                  return (
                    <div
                      key={data}
                      className={cn(
                        "flex aspect-square items-center justify-center rounded-md border text-xs",
                        ocupado
                          ? "bg-muted text-muted-foreground"
                          : "border-emerald-600 bg-emerald-100 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-900 dark:text-emerald-100",
                      )}
                    >
                      {dia}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Confirme sempre com o dono antes de combinar qualquer pagamento.
      </p>
    </div>
  );
}
