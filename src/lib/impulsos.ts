import { diaDaSemana, somarDias } from "@/lib/datas";

export type TipoImpulso = "semana" | "fim_de_semana" | "datas_especiais" | "patrocinado";

export const NOMES_IMPULSO: Record<TipoImpulso, string> = {
  semana: "Impulso 7 dias",
  fim_de_semana: "Impulso fim de semana livre",
  datas_especiais: "Impulso datas especiais",
  patrocinado: "Post patrocinado",
};

// Teto de publicações por dia: limite de capacidade do admin pra postar nas
// redes sociais, não tem relação com cobrança.
export const MAX_PUBLICACOES_POR_DIA = 2;

// Início/fim calculados a partir de `base` (geralmente hoje, ou hoje quando a
// publicação atrasa — ver admin/impulsos). "semana" e "patrocinado" são 7 dias
// corridos a partir de `base`; "datas_especiais" são 10 dias; "fim_de_semana"
// é sempre a próxima sexta+sábado (hoje, se hoje já for sexta).
export function periodoImpulso(tipo: TipoImpulso, base: string): { inicio: string; fim: string } {
  if (tipo === "fim_de_semana") {
    const diaSemana = diaDaSemana(base);
    const diasAteSexta = diaSemana <= 5 ? 5 - diaSemana : 6; // 5 = sexta-feira
    const inicio = somarDias(base, diasAteSexta);
    return { inicio, fim: somarDias(inicio, 1) };
  }

  if (tipo === "datas_especiais") {
    return { inicio: base, fim: somarDias(base, 9) };
  }

  return { inicio: base, fim: somarDias(base, 6) };
}
