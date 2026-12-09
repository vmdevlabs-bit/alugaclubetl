export function temAgendaPublica(plano: string | null | undefined, statusAssinatura: string | null | undefined) {
  return plano === "completo" && statusAssinatura === "ativa";
}
