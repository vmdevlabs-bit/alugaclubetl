"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; rotulo: string };

export function NavLinks({ links, className }: { links: NavLink[]; className?: string }) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex items-center gap-1 text-base font-bold", className)}>
      {links.map((link) => {
        const ativo = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={ativo ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 transition-colors",
              ativo
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {link.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
