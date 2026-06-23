
import axios from "axios";
import Constants from "expo-constants";



const DADOS_RECIFE_BASE = "https://dados.recife.pe.gov.br/api/3/action";


const HEALTH_RESOURCE_ID = "c727e8f8-40e9-415e-b14d-2c46406abb60";

const BACKEND_PORT = 3333;


const MANUAL_FALLBACK_IP = "192.168.1.4";


function getBackendBaseUrl() {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost ??
    Constants.manifest2?.extra?.expoClient?.hostUri ??
    Constants.manifest?.debuggerHost;

  const host = hostUri ? hostUri.split(":")[0] : null;

  if (host) {
    return `http://${host}:${BACKEND_PORT}/api`;
  }

  if (MANUAL_FALLBACK_IP) {
    return `http://${MANUAL_FALLBACK_IP}:${BACKEND_PORT}/api`;
  }

  console.warn(
    "Não foi possível detectar o IP do Metro automaticamente. " +
      "Defina MANUAL_FALLBACK_IP em src/services/api.js com o IP da sua máquina."
  );
  return `http://localhost:${BACKEND_PORT}/api`;
}


const BACKEND_BASE = getBackendBaseUrl();


const dadosRecifeApi = axios.create({ baseURL: DADOS_RECIFE_BASE, timeout: 15000 });
const backendApi     = axios.create({
  baseURL: BACKEND_BASE,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});



/**
 * @param {{ limit?: number, offset?: number, q?: string }} opts
 * @returns {Promise<Array>}
 */
export async function fetchHealthFacilities({ limit = 100, offset = 0, q = "" } = {}) {
  const res = await dadosRecifeApi.get("/datastore_search", {
    params: { resource_id: HEALTH_RESOURCE_ID, limit, offset, q: q || undefined },
  });
  if (!res.data.success) throw new Error("Erro ao buscar dados do Dados Recife.");
  return res.data.result.records;
}

/**
 * @param {number} latitude
 * @param {number} longitude
 * @param {number} radiusKm  
 * @returns {Promise<Array>} 
 */
export async function fetchNearbyFacilities(latitude, longitude, radiusKm = 5) {
  const records = await fetchHealthFacilities({ limit: 500 });

  return records
    .filter(r => r.latitude && r.longitude &&
                 !isNaN(parseFloat(r.latitude)) && !isNaN(parseFloat(r.longitude)))
    .map(facility => ({
      ...facility,
      distance_km: haversineDistance(
        latitude, longitude,
        parseFloat(facility.latitude), parseFloat(facility.longitude)
      ),
    }))
    .filter(f => f.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km);
}



/**
 * @param {{ user_id?: string, latitude: number, longitude: number, accuracy?: number }} data
 */
export async function saveUserLocation(data) {
  const res = await backendApi.post("/locations", data);
  return res.data;
}


export async function createCheckin(data) {
  const res = await backendApi.post("/checkins", data);
  return res.data;
}

export async function fetchCheckins(params = {}) {
  const res = await backendApi.get("/checkins", { params });
  return res.data;
}

export async function fetchCheckinStats() {
  const res = await backendApi.get("/checkins/stats");
  return res.data;
}

export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg) { return (deg * Math.PI) / 180; }
