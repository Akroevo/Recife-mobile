// src/utils/formatters.js
// Funções utilitárias de formatação usadas em toda a aplicação

/**
 * Formata distância em metros ou quilômetros de forma legível.
 * Exemplo: 0.4 → "400 m" | 1.8 → "1,8 km"
 */
export function formatDistance(km) {
  if (km === null || km === undefined) return "—";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace(".", ",")} km`;
}

/**
 * Formata uma data ISO ou string de banco para exibição amigável em pt-BR.
 * Exemplo: "2024-05-15 14:30:00" → "15/05/2024 às 14:30"
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr.replace(" ", "T"));
    return d.toLocaleString("pt-BR", {
      day:    "2-digit",
      month:  "2-digit",
      year:   "numeric",
      hour:   "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

/**
 * Formata coordenadas GPS para exibição compacta.
 * Exemplo: (-8.052, -34.928) → "-8.0520, -34.9280"
 */
export function formatCoords(latitude, longitude) {
  if (!latitude || !longitude) return "—";
  return `${parseFloat(latitude).toFixed(4)}, ${parseFloat(longitude).toFixed(4)}`;
}

/**
 * Retorna um emoji representativo para cada tipo de estabelecimento de saúde.
 */
export function facilityTypeIcon(type = "") {
  const t = type.toLowerCase();
  if (t.includes("hospital"))  return "🏥";
  if (t.includes("upa"))       return "🚑";
  if (t.includes("ups"))       return "🏢";
  if (t.includes("clínica") || t.includes("clinica")) return "🩺";
  if (t.includes("policlínica") || t.includes("policlinica")) return "🏨";
  if (t.includes("farmácia") || t.includes("farmacia")) return "💊";
  if (t.includes("laboratório") || t.includes("laboratorio")) return "🔬";
  return "🏪";
}
