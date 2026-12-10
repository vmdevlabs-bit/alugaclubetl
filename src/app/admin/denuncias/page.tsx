import { listarDenunciasAbertas } from "@/db/queries/admin-denuncias";

import { DenunciasLista } from "./denuncias-lista";

export default async function AdminDenunciasPage() {
  const denuncias = await listarDenunciasAbertas();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Denúncias</h1>
      <DenunciasLista denuncias={denuncias} />
    </div>
  );
}
