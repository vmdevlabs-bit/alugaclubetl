import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

// Mostrado no lugar do wizard quando a cota do plano já está estourada —
// cobre tanto quem nunca assinou (limite 0) quanto quem já tem espaço(s) e
// bateu no teto do plano atual. Evita que o dono preencha os 4 passos só
// pra descobrir isso no fim (salvarEspacoDonoAction mantém a mesma checagem
// como rede de segurança).
export function AvisoAssinatura({ limite, ativos }: { limite: number; ativos: number }) {
  const nuncaAssinou = limite === 0;

  return (
    <div className="mx-auto w-full max-w-sm space-y-4 rounded-xl border bg-card p-6 text-center shadow-sm">
      <h2 className="text-lg font-semibold">
        {nuncaAssinou ? "Assine um plano pra continuar" : "Seu plano já está no limite"}
      </h2>
      <p className="text-sm text-muted-foreground">
        {nuncaAssinou
          ? "Pra cadastrar seu espaço, você precisa assinar um plano primeiro."
          : `Seu plano permite até ${limite} publicação(ões) e você já tem ${ativos}. Faça upgrade pra cadastrar mais um espaço.`}
      </p>
      <p className="text-xs text-muted-foreground">
        O pagamento é confirmado manualmente pela nossa equipe e pode levar algumas horas.
      </p>
      <Link href="/painel/plano" className={buttonVariants({ className: "w-full" })}>
        Ver planos
      </Link>
    </div>
  );
}
