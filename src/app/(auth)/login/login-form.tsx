"use client";

import Link from "next/link";
import { useActionState } from "react";

import { login } from "@/app/(auth)/actions";
import { GoogleButton } from "@/app/(auth)/google-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

const MENSAGENS_ERRO: Record<string, string> = {
  "link-invalido": "O link usado não é mais válido.",
  "login-cancelado": "Login cancelado.",
};

export function LoginForm({ next, erro }: { next: string; erro?: string }) {
  const [state, formAction, pending] = useActionState(login, undefined);
  const mensagemErro = state?.erro ?? (erro ? (MENSAGENS_ERRO[erro] ?? MENSAGENS_ERRO["link-invalido"]) : undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entrar</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <PasswordInput id="senha" name="senha" required autoComplete="current-password" />
          </div>
          {mensagemErro && <p className="text-sm text-destructive">{mensagemErro}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Entrando..." : "Entrar"}
          </Button>
        </form>
        <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          ou
          <div className="h-px flex-1 bg-border" />
        </div>
        <GoogleButton />
        <div className="mt-4 flex justify-between text-sm text-muted-foreground">
          <Link href="/esqueci-senha">Esqueci minha senha</Link>
          <Link href="/cadastro">Criar conta</Link>
        </div>
      </CardContent>
    </Card>
  );
}
