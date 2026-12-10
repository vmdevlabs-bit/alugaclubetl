import Link from "next/link";

import { sair } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { exigirAdmin } from "@/lib/admin";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Link href="/admin" className="font-semibold">
          Admin
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/admin/espacos" className="hover:text-foreground">
            Espaços
          </Link>
          <Link href="/admin/verificacoes" className="hover:text-foreground">
            Verificações
          </Link>
          <Link href="/admin/denuncias" className="hover:text-foreground">
            Denúncias
          </Link>
          <Link href="/admin/financeiro" className="hover:text-foreground">
            Financeiro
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
