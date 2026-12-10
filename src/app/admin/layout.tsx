import Link from "next/link";

import { sair } from "@/app/(auth)/actions";
import { MobileNavMenu } from "@/components/mobile-nav-menu";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { exigirAdmin } from "@/lib/admin";

const LINKS_ADMIN = [
  { href: "/admin/espacos", rotulo: "Espaços" },
  { href: "/admin/meus-espacos", rotulo: "Meus espaços" },
  { href: "/admin/verificacoes", rotulo: "Verificações" },
  { href: "/admin/denuncias", rotulo: "Denúncias" },
  { href: "/admin/financeiro", rotulo: "Financeiro" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <Link href="/admin" className="font-semibold">
          Admin
        </Link>
        <NavLinks links={LINKS_ADMIN} className="hidden sm:flex" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={sair}>
            <Button type="submit" variant="ghost" size="sm">
              Sair
            </Button>
          </form>
          <MobileNavMenu links={LINKS_ADMIN} />
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </div>
  );
}
