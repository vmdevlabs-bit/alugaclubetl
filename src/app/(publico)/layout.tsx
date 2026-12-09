import Link from "next/link";

export default function PublicoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Link href="/" className="font-semibold">
          Aluga Clube TL
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/espacos" className="text-muted-foreground hover:text-foreground">
            Espaços
          </Link>
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            Sou dono de um espaço
          </Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
