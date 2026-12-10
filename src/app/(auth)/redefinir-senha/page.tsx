"use client";

import { useActionState } from "react";

import { redefinirSenha } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

export default function RedefinirSenhaPage() {
  const [state, formAction, pending] = useActionState(redefinirSenha, undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Escolher nova senha</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="senha">Nova senha</Label>
            <PasswordInput id="senha" name="senha" required autoComplete="new-password" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmarSenha">Confirmar nova senha</Label>
            <PasswordInput id="confirmarSenha" name="confirmarSenha" required autoComplete="new-password" />
          </div>
          {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Salvando..." : "Salvar nova senha"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
