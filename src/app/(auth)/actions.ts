"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

// process.env.NEXT_PUBLIC_* é fixado no build (Next inlina em todo o bundle,
// servidor incluso), então não serve para descobrir a origem em runtime.
// O cabeçalho Origin reflete o deploy de verdade; o env var é só um fallback.
async function origem() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function caminhoSeguro(valor: FormDataEntryValue | null) {
  if (typeof valor !== "string") return "/painel";
  if (!valor.startsWith("/") || valor.startsWith("//") || valor.startsWith("/\\")) return "/painel";
  return valor;
}

const cadastroSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome"),
  email: z.email("E-mail inválido"),
  telefone: z.string().trim().min(8, "Informe um telefone com DDD"),
  senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
});

export async function cadastrar(_prevState: unknown, formData: FormData) {
  const parsed = cadastroSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }
  const { nome, email, telefone, senha } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: {
      data: { nome, telefone },
      emailRedirectTo: `${await origem()}/auth/confirm?next=/painel`,
    },
  });

  if (error) {
    return { erro: error.message };
  }

  // Com confirmação de e-mail desligada, signUp já devolve uma sessão ativa.
  if (data.session) {
    redirect("/painel");
  }

  return { sucesso: "Verifique seu e-mail para confirmar o cadastro." };
}

const loginSchema = z.object({
  email: z.email("E-mail inválido"),
  senha: z.string().min(1, "Informe sua senha"),
});

export async function login(_prevState: unknown, formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.senha,
  });

  if (error) {
    return { erro: "E-mail ou senha incorretos." };
  }

  redirect(caminhoSeguro(formData.get("next")));
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

const esqueciSenhaSchema = z.object({ email: z.email("E-mail inválido") });

export async function esqueciSenha(_prevState: unknown, formData: FormData) {
  const parsed = esqueciSenhaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await origem()}/auth/confirm?next=/redefinir-senha`,
  });

  // Mesma mensagem com ou sem sucesso: não revela se o e-mail existe.
  return { sucesso: "Se esse e-mail estiver cadastrado, enviamos um link de recuperação." };
}

const redefinirSenhaSchema = z
  .object({
    senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
    confirmarSenha: z.string(),
  })
  .refine((v) => v.senha === v.confirmarSenha, {
    error: "As senhas não coincidem",
    path: ["confirmarSenha"],
  });

export async function redefinirSenha(_prevState: unknown, formData: FormData) {
  const parsed = redefinirSenhaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.senha });

  if (error) {
    return { erro: error.message };
  }

  redirect("/painel");
}
