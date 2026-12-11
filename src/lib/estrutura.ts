// Opções fixas: filtro da lista pública precisa comparar contra valores exatos,
// não texto livre. Sem dependências de servidor: importável por client components.
export const ESTRUTURA_OPCOES = [
  { value: "piscina", label: "Piscina" },
  { value: "rio", label: "Rio" },
  { value: "churrasqueira", label: "Churrasqueira" },
  { value: "som_permitido", label: "Som permitido" },
] as const;

export type EstruturaOpcao = (typeof ESTRUTURA_OPCOES)[number]["value"];
