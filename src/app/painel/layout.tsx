import { redirect } from "next/navigation";
import Link from "next/link";

import { sair } from "@/app/(auth)/actions";
import { MobileNavMenu } from "@/components/mobile-nav-menu";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getUsuarioAtual } from "@/lib/auth";

const LINKS_PAINEL = [
  { href: "/painel/espacos", rotulo: "Meus espaços" },
  { href: "/painel/interesses", rotulo: "Interesses" },
  { href: "/painel/agenda", rotulo: "Agenda" },
  { href: "/painel/reservas", rotulo: "Reservas" },
  { href: "/painel/financas", rotulo: "Finanças" },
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
        <NavLinks links={LINKS_PAINEL} className="hidden sm:flex" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={sair}>
            <Button type="submit" variant="ghost" size="sm">
              Sair
            </Button>
          </form>
          <MobileNavMenu links={LINKS_PAINEL} />
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
