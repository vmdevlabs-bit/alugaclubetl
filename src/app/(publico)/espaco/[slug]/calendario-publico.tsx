import { cn } from "cn";
import { diaDaSemanaPrimeiroDia, diasDoMes, hojeCampoGrande } from "@/lib/datas";

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

// Só livre/ocupado — nunca nome, telefone, valor ou situação da reserva.
export function CalendarioPublico({ datasOcupadas }: { datasOcupadas: string[] }) {
  const ocupadas = new Set(datasOcupadas);
  const hoje = hojeCampoGrande();
  const [anoHoje, mesHoje] = hoje.split("-").map(Number);

  return (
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
                      ocupado ? "bg-muted text-muted-foreground" : "bg-emerald-50 text-emerald-900",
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
      <p className="text-xs text-muted-foreground sm:col-span-2">
        Verde = data livre. Confirme sempre com o dono antes de combinar qualquer pagamento.
      </p>
    </div>
  );
}
