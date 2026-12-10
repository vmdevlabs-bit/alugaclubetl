import { redirect } from "next/navigation";
import Link from "next/link";

import { sair } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getUsuarioAtual } from "@/lib/auth";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await getUsuarioAtual();
  if (!usuario) {
    redirect("/login?next=/painel");
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Link href="/painel" className="font-semibold">
          Meu painel
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/painel/anuncio" className="hover:text-foreground">
            Meu anúncio
          </Link>
          <Link href="/painel/interesses" className="hover:text-foreground">
            Interesses
          </Link>
          <Link href="/painel/agenda" className="hover:text-foreground">
            Agenda
          </Link>
          <Link href="/painel/reservas" className="hover:text-foreground">
            Reservas
          </Link>
          <Link href="/painel/plano" className="hover:text-foreground">
            Meu plano
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={sair}>
            <Button type="submit" variant="ghost" size="sm">
              Sair
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
