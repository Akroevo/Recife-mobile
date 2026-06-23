

import { useState, useEffect, useCallback } from "react";
import * as Location from "expo-location";
import { saveUserLocation } from "../services/api";


export default function useLocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLocation = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permissão de localização negada.");
        setLoading(false);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude, accuracy } = position.coords;
      const coords = { latitude, longitude, accuracy };
      setLocation(coords);
      setLoading(false);

      
      try {
        await saveUserLocation(coords);
      } catch (e) {
        console.warn("Não foi possível salvar localização no backend:", e.message);
      }
    } catch (err) {
      console.error("Geolocation error:", err);
      setError("Não foi possível obter a localização. Verifique o GPS.");
      setLoading(false);
    }
  }, []);

  
  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  return { location, loading, error, refresh: fetchLocation };
}
