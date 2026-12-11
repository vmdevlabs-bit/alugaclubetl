"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { aprovarEspaco } from "@/db/queries/admin-espacos";
import { atualizarEspaco, criarEspaco } from "@/db/queries/espacos";
import { exigirAdmin } from "@/lib/admin";
import { espacoSchema } from "@/lib/validacao-espaco";

export async function salvarEspacoAdminAction(_prevState: unknown, formData: FormData) {
  const admin = await exigirAdmin();

  const parsed = espacoSchema.safeParse({
    ...Object.fromEntries(formData),
    estrutura: formData.getAll("estrutura"),
  });
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const { declarouAutorizacao, aceitouTermos, ...dados } = parsed.data;
  const dadosEspaco = {
    ...dados,
    declarouAutorizacao: declarouAutorizacao === "on",
    aceitouTermos: aceitouTermos === "on",
  };
  const espacoId = formData.get("espacoId");

  if (typeof espacoId === "string" && espacoId) {
    await atualizarEspaco(admin.id, espacoId, dadosEspaco);
    revalidatePath(`/admin/meus-espacos/${espacoId}`);
    revalidatePath("/admin/meus-espacos");
    return { sucesso: "Anúncio salvo." };
  }

  const criado = await criarEspaco(admin.id, dadosEspaco);
  revalidatePath("/admin/meus-espacos");
  redirect(`/admin/meus-espacos/${criado.id}`);
}

// É o mesmo aprovarEspaco de /admin/espacos (checa fotos mínimas e
// autorização) — como admin, o próprio Misael/VM Dev Labs aprova os espaços
// que ele mesmo está divulgando, sem fila de moderação de outra pessoa.
export async function publicarAction(espacoId: string) {
  await exigirAdmin();
  try {
    await aprovarEspaco(espacoId);
    revalidatePath("/admin/meus-espacos");
    return { sucesso: true as const };
  } catch (e) {
    return { sucesso: false as const, erro: e instanceof Error ? e.message : "Falha ao publicar." };
  }
}
