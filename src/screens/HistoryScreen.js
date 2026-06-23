

import React, { useState, useCallback } from "react";
import {
  View, Text, FlatList, ActivityIndicator,
  StyleSheet, TouchableOpacity, RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { fetchCheckins } from "../services/api";
import { formatDateTime, formatDistance, formatCoords, facilityTypeIcon } from "../utils/formatters";

export default function HistoryScreen() {
  const [checkins,   setCheckins]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [total,      setTotal]      = useState(0);

  const loadCheckins = useCallback(async () => {
    setError(null);
    try {
      const response = await fetchCheckins({ limit: 50 });
      setCheckins(response.data ?? []);
      setTotal(response.total ?? 0);
    } catch (e) {
      setError("Não foi possível carregar o histórico. Verifique se o backend está rodando.");
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  
  useFocusEffect(
      useCallback(() => {
        const timer = setTimeout(() => {
          setLoading(true);
          loadCheckins();
        }, 500);
        return () => clearTimeout(timer);
      }, [loadCheckins])
    );
    
  const onRefresh = () => { setRefreshing(true); loadCheckins(); };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando histórico…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadCheckins}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Contador total */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryNumber}>{total}</Text>
        <Text style={styles.summaryLabel}>
          {total === 1 ? "consulta registrada" : "consultas registradas"}
        </Text>
        <Text style={styles.summarySubLabel}>
          Histórico de localização + estabelecimento do backend
        </Text>
      </View>

      <FlatList
        data={checkins}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Tipo + nome do estabelecimento */}
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>
                {facilityTypeIcon(item.facility_type)}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} numberOfLines={2}>{item.facility_name}</Text>
                <Text style={styles.cardType}>{item.facility_type}</Text>
              </View>
              {item.distance_km != null && (
                <Text style={styles.cardDistance}>{formatDistance(item.distance_km)}</Text>
              )}
            </View>

            <View style={styles.divider} />

            {/* Localização GPS no momento da consulta */}
            <Text style={styles.gpsLabel}>📍 GPS no momento da consulta</Text>
            <Text style={styles.gpsValue}>
              {formatCoords(item.latitude, item.longitude)}
            </Text>

            {/* Timestamp */}
            <Text style={styles.timestamp}>{formatDateTime(item.created_at)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>
              Nenhum histórico ainda.{"\n"}Consulte estabelecimentos na tela inicial.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: "#F2F2F7" },
  center:           { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText:      { marginTop: 12, color: "#666", fontSize: 15 },
  errorText:        { color: "#FF3B30", fontSize: 15, textAlign: "center" },
  retryBtn:         { marginTop: 16, backgroundColor: "#007AFF", borderRadius: 10,
                      paddingHorizontal: 24, paddingVertical: 10 },
  retryText:        { color: "#FFF", fontWeight: "600" },

  summaryCard:      { margin: 16, backgroundColor: "#007AFF", borderRadius: 16,
                      padding: 20, alignItems: "center" },
  summaryNumber:    { fontSize: 48, fontWeight: "800", color: "#FFF" },
  summaryLabel:     { fontSize: 16, color: "rgba(255,255,255,0.9)", fontWeight: "600" },
  summarySubLabel:  { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 4, textAlign: "center" },

  list:             { paddingHorizontal: 16, paddingBottom: 24 },
  card:             { backgroundColor: "#FFF", borderRadius: 14, padding: 14, marginBottom: 10,
                      shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 5, elevation: 2 },
  cardHeader:       { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardIcon:         { fontSize: 26, marginRight: 4 },
  cardName:         { fontSize: 15, fontWeight: "600", color: "#1C1C1E" },
  cardType:         { fontSize: 12, color: "#8E8E93", marginTop: 2 },
  cardDistance:     { fontSize: 13, fontWeight: "700", color: "#007AFF" },

  divider:          { height: 0.5, backgroundColor: "#E5E5EA", marginVertical: 10 },

  gpsLabel:         { fontSize: 11, fontWeight: "600", color: "#8E8E93", marginBottom: 2 },
  gpsValue:         { fontSize: 13, color: "#3C3C43", fontFamily: "Courier" },
  timestamp:        { fontSize: 11, color: "#AEAEB2", marginTop: 8, textAlign: "right" },

  emptyContainer:   { alignItems: "center", marginTop: 60 },
  emptyIcon:        { fontSize: 48, marginBottom: 12 },
  emptyText:        { color: "#8E8E93", fontSize: 15, textAlign: "center", lineHeight: 22 },
});
