import { Menu } from "lucide-react";
import { redirect } from "next/navigation";
import Link from "next/link";

import { sair } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getUsuarioAtual } from "@/lib/auth";

const LINKS_PAINEL = [
  { href: "/painel/espacos", rotulo: "Meus espaços" },
  { href: "/painel/interesses", rotulo: "Interesses" },
  { href: "/painel/agenda", rotulo: "Agenda" },
  { href: "/painel/reservas", rotulo: "Reservas" },
  { href: "/painel/plano", rotulo: "Meu plano" },
];

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await getUsuarioAtual();
  if (!usuario) {
    redirect("/login?next=/painel");
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <Link href="/painel" className="font-semibold">
          Meu painel
        </Link>
        <nav className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">
          {LINKS_PAINEL.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-foreground">
              {link.rotulo}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={sair}>
            <Button type="submit" variant="ghost" size="sm">
              Sair
            </Button>
          </form>
          <details className="relative sm:hidden">
            <summary
              className="flex h-9 w-9 list-none items-center justify-center rounded-md hover:bg-accent [&::-webkit-details-marker]:hidden"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </summary>
            <nav className="absolute top-full right-0 mt-2 flex w-44 flex-col gap-1 rounded-md border bg-popover p-2 text-sm font-medium shadow-md">
              {LINKS_PAINEL.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded px-2 py-1.5 text-popover-foreground hover:bg-accent"
                >
                  {link.rotulo}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
