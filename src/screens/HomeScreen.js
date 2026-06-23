import React, { useState, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity,
  ActivityIndicator, StyleSheet, RefreshControl,
} from "react-native";
import useLocation from "../hooks/useLocation";
import { fetchNearbyFacilities, createCheckin } from "../services/api";
import { formatDistance, formatCoords, facilityTypeIcon } from "../utils/formatters";

export default function HomeScreen({ navigation }) {
  const { location, loading: locLoading, error: locError, refresh } = useLocation();

  const [facilities,   setFacilities]   = useState([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchError,   setFetchError]   = useState(null);
  const [refreshing,   setRefreshing]   = useState(false);

  const loadFacilities = useCallback(async (coords) => {
    if (!coords) return;
    setFetchLoading(true);
    setFetchError(null);
    try {
      const data = await fetchNearbyFacilities(coords.latitude, coords.longitude, 5);
      setFacilities(data);
      if (data.length === 0) {
        setFetchError("Nenhum estabelecimento encontrado em um raio de 5 km.");
      }
    } catch (e) {
      setFetchError("Falha ao buscar estabelecimentos. Verifique sua conexão.");
      console.error(e);
    } finally {
      setFetchLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (location) loadFacilities(location);
  }, [location, loadFacilities]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleFacilityPress = useCallback(async (facility) => {
      navigation.navigate("FacilityDetail", { facility, userLocation: location });
      if (location) {
        createCheckin({
          latitude:      location.latitude,
          longitude:     location.longitude,
          facility_id:   String(facility._id ?? facility.id ?? facility.no_cnes ?? ""),
          facility_name: facility.ponto_de_apoio ?? facility.unidade ?? facility.no_fantasia ?? "Desconhecido",
          facility_type: facility.equipe ?? facility.tp_unidade ?? "Não informado",
          distance_km:   facility.distance_km,
        }).catch(e => console.warn("Erro ao criar check-in:", e.message));
      }
    }, [location, navigation]);

  if (locLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Obtendo sua localização…</Text>
      </View>
    );
  }

  if (locError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{locError}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={refresh}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.locationCard}>
        <Text style={styles.locationTitle}>📍 Sua localização</Text>
        <Text style={styles.locationCoords}>
          {location ? formatCoords(location.latitude, location.longitude) : "—"}
        </Text>
        {location?.accuracy && (
          <Text style={styles.accuracy}>Precisão: ±{Math.round(location.accuracy)} m</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>
        Estabelecimentos de saúde próximos
      </Text>

      {fetchLoading ? (
        <ActivityIndicator size="small" color="#007AFF" style={{ marginTop: 24 }} />
      ) : fetchError ? (
        <Text style={styles.errorText}>{fetchError}</Text>
      ) : (
        <FlatList
          data={facilities}
          keyExtractor={(item, i) => String(item._id ?? item.no_cnes ?? i)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => handleFacilityPress(item)}
              activeOpacity={0.75}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardIcon}>
                  {facilityTypeIcon(item.equipe ?? item.tp_unidade ?? "")}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName} numberOfLines={2}>
                    {item.ponto_de_apoio ?? item.unidade ?? item.no_fantasia ?? "Nome não informado"}
                  </Text>
                  <Text style={styles.cardType}>
                    {item.equipe ?? item.tp_unidade ?? "Tipo não informado"}
                  </Text>
                </View>
                <Text style={styles.cardDistance}>
                  {formatDistance(item.distance_km)}
                </Text>
              </View>
              {item.area && (
                <Text style={styles.cardAddress} numberOfLines={1}>
                  {item.area}
                </Text>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhum resultado encontrado.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: "#F2F2F7" },
  center:         { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText:    { marginTop: 12, color: "#666", fontSize: 15 },
  errorText:      { color: "#FF3B30", fontSize: 15, textAlign: "center", marginHorizontal: 24 },
  retryBtn:       { marginTop: 16, backgroundColor: "#007AFF", borderRadius: 10, paddingHorizontal: 24, paddingVertical: 10 },
  retryText:      { color: "#FFF", fontWeight: "600" },

  locationCard:   { margin: 16, padding: 16, backgroundColor: "#FFF", borderRadius: 14,
                    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  locationTitle:  { fontSize: 13, fontWeight: "600", color: "#8E8E93", marginBottom: 4 },
  locationCoords: { fontSize: 17, fontWeight: "700", color: "#1C1C1E" },
  accuracy:       { fontSize: 12, color: "#8E8E93", marginTop: 2 },

  sectionTitle:   { fontSize: 13, fontWeight: "600", color: "#8E8E93",
                    marginHorizontal: 16, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },

  list:           { paddingHorizontal: 16, paddingBottom: 24 },
  card:           { backgroundColor: "#FFF", borderRadius: 14, padding: 14, marginBottom: 10,
                    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 5, elevation: 2 },
  cardHeader:     { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardIcon:       { fontSize: 28, marginRight: 4 },
  cardName:       { fontSize: 15, fontWeight: "600", color: "#1C1C1E", flexShrink: 1 },
  cardType:       { fontSize: 12, color: "#8E8E93", marginTop: 2 },
  cardDistance:   { fontSize: 13, fontWeight: "700", color: "#007AFF", marginLeft: 8 },
  cardAddress:    { fontSize: 12, color: "#8E8E93", marginTop: 8 },
  emptyText:      { textAlign: "center", color: "#8E8E93", marginTop: 40, fontSize: 15 },
});