"use client";

import { useActionState } from "react";

import { esqueciSenha } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EsqueciSenhaPage() {
  const [state, formAction, pending] = useActionState(esqueciSenha, undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recuperar senha</CardTitle>
      </CardHeader>
      <CardContent>
        {state?.sucesso ? (
          <p className="text-sm">{state.sucesso}</p>
        ) : (
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Enviando..." : "Enviar link de recuperação"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
