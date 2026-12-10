const RAIO_TERRA_KM = 6371;

// Fórmula de haversine, em km. É só pra testes — a ordenação de verdade roda
// em SQL (ver db/queries/publico.ts), senão fica limitada aos ~60 espaços já
// escolhidos antes pelo rodízio de destaque.
export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (graus: number) => (graus * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RAIO_TERRA_KM * c;
}

export function latitudeValida(lat: number): boolean {
  return Number.isFinite(lat) && Math.abs(lat) <= 90;
}

export function longitudeValida(lng: number): boolean {
  return Number.isFinite(lng) && Math.abs(lng) <= 180;
}
