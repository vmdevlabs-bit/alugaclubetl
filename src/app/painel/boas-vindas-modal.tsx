import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

// Só aparece quando o dono ainda não tem nenhum espaço — depois do primeiro
// cadastro, some de vez (a checagem é sempre "tem algum espaço?", não um
// "já vi isso" guardado em algum lugar).
export function BoasVindasModal() {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm">
      <div className="w-full max-w-sm space-y-4 rounded-xl border bg-card p-6 text-center shadow-lg">
        <h2 className="text-lg font-semibold">Bem-vindo ao Aluga Clube TL</h2>
        <p className="text-sm text-muted-foreground">
          Cadastre seu espaço pra começar a receber interesses direto no seu WhatsApp.
        </p>
        <Link href="/painel/espacos/novo" className={buttonVariants({ className: "w-full" })}>
          Cadastrar meu espaço
        </Link>
      </div>
    </div>
  );
}
