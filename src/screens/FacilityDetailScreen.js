

import React from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking,
} from "react-native";
import { formatDistance, formatCoords, facilityTypeIcon } from "../utils/formatters";

export default function FacilityDetailScreen({ route }) {
  const { facility, userLocation } = route.params ?? {};

  if (!facility) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Dados não disponíveis.</Text>
      </View>
    );
  }

  
  const name     = facility.ponto_de_apoio ?? facility.unidade    ?? facility.no_fantasia  ?? "Nome não informado";
  const type     = facility.equipe         ?? facility.tp_unidade ?? "Tipo não informado";
  const street   = facility.ds_logradouro  ?? "";
  const number   = facility.nu_numero      ?? "";
  const bairro   = facility.area           ?? facility.ds_bairro  ?? "";
  const cep      = facility.nu_cep         ?? "";
  const tel      = facility.telefone       ?? facility.nu_telefone ?? "";
  const cnes     = facility.no_cnes        ?? facility.co_cnes     ?? "";
  const lat      = facility.latitude  ? parseFloat(facility.latitude)  : null;
  const lon      = facility.longitude ? parseFloat(facility.longitude) : null;

  
  const openMaps = () => {
    if (!lat || !lon) return;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`);
  };

  
  const callPhone = () => {
    if (!tel) return;
    Linking.openURL(`tel:${tel.replace(/\D/g, "")}`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Cabeçalho */}
      <View style={styles.headerCard}>
        <Text style={styles.icon}>{facilityTypeIcon(type)}</Text>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.type}>{type}</Text>
        {facility.distance_km != null && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>
              {formatDistance(facility.distance_km)} de você
            </Text>
          </View>
        )}
      </View>

      {/* Endereço */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ENDEREÇO</Text>
        <InfoRow label="Logradouro" value={[street, number].filter(Boolean).join(", ") || "—"} />
        <InfoRow label="Bairro"     value={bairro || "—"} />
        <InfoRow label="CEP"        value={cep    || "—"} />
      </View>

      {/* Contato */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>CONTATO</Text>
        <InfoRow label="Telefone" value={tel || "—"} />
        <InfoRow label="CNES"     value={cnes ? String(cnes) : "—"} />
      </View>

      {/* Coordenadas */}
      {lat && lon && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LOCALIZAÇÃO GPS</Text>
          <InfoRow label="Coordenadas" value={formatCoords(lat, lon)} />
          {userLocation && (
            <InfoRow
              label="Distância calculada"
              value={formatDistance(facility.distance_km)}
            />
          )}
        </View>
      )}

      {/* Botões de ação */}
      <View style={styles.actions}>
        {lat && lon && (
          <TouchableOpacity style={[styles.actionBtn, styles.mapsBtn]} onPress={openMaps}>
            <Text style={styles.actionText}>🗺️  Ver no Mapa</Text>
          </TouchableOpacity>
        )}
        {tel ? (
          <TouchableOpacity style={[styles.actionBtn, styles.callBtn]} onPress={callPhone}>
            <Text style={styles.actionText}>📞  Ligar</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </ScrollView>
  );
}


function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: "#F2F2F7" },
  content:        { padding: 16, paddingBottom: 40 },
  center:         { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText:      { color: "#FF3B30", fontSize: 15 },

  headerCard:     { backgroundColor: "#FFF", borderRadius: 16, padding: 20, alignItems: "center",
                    marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  icon:           { fontSize: 48, marginBottom: 8 },
  name:           { fontSize: 20, fontWeight: "700", color: "#1C1C1E", textAlign: "center" },
  type:           { fontSize: 14, color: "#8E8E93", marginTop: 4, textAlign: "center" },
  distanceBadge:  { marginTop: 10, backgroundColor: "#E8F4FF", borderRadius: 20,
                    paddingHorizontal: 14, paddingVertical: 5 },
  distanceText:   { color: "#007AFF", fontWeight: "600", fontSize: 14 },

  section:        { backgroundColor: "#FFF", borderRadius: 14, padding: 16, marginBottom: 12,
                    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  sectionTitle:   { fontSize: 11, fontWeight: "700", color: "#8E8E93",
                    letterSpacing: 0.8, marginBottom: 10 },
  infoRow:        { flexDirection: "row", justifyContent: "space-between",
                    paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: "#E5E5EA" },
  infoLabel:      { fontSize: 14, color: "#8E8E93", flex: 1 },
  infoValue:      { fontSize: 14, color: "#1C1C1E", fontWeight: "500", flex: 2, textAlign: "right" },

  actions:        { gap: 10, marginTop: 8 },
  actionBtn:      { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  mapsBtn:        { backgroundColor: "#007AFF" },
  callBtn:        { backgroundColor: "#34C759" },
  actionText:     { color: "#FFF", fontWeight: "700", fontSize: 16 },
});
