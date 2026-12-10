"use client";

import Link from "next/link";
import { useActionState } from "react";

import { cadastrar } from "@/app/(auth)/actions";
import { GoogleButton } from "@/app/(auth)/google-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

export default function CadastroPage() {
  const [state, formAction, pending] = useActionState(cadastrar, undefined);

  if (state?.sucesso) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Quase lá</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{state.sucesso}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Criar conta</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" name="nome" required autoComplete="name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone (com DDD)</Label>
            <Input id="telefone" name="telefone" required autoComplete="tel" placeholder="67999999999" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="senha">Senha</Label>
            <PasswordInput id="senha" name="senha" required autoComplete="new-password" />
          </div>
          {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Criando conta..." : "Criar conta"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Ao criar conta, você concorda com os{" "}
            <Link href="/termos" target="_blank" className="underline">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" target="_blank" className="underline">
              Política de Privacidade
            </Link>
            .
          </p>
        </form>
        <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          ou
          <div className="h-px flex-1 bg-border" />
        </div>
        <GoogleButton />
        <div className="mt-4 text-sm text-muted-foreground">
          Já tem conta? <Link href="/login">Entrar</Link>
        </div>
      </CardContent>
    </Card>
  );
}
