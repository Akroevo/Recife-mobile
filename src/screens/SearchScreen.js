import React, { useState, useCallback } from "react";
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  ActivityIndicator, StyleSheet, Keyboard,
} from "react-native";
import { fetchHealthFacilities, createCheckin } from "../services/api";
import { facilityTypeIcon } from "../utils/formatters";
import useLocation from "../hooks/useLocation";

export default function SearchScreen({ navigation }) {
  const { location } = useLocation();
  const [query,    setQuery]    = useState("");
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(async (customQuery) => {
    const q = (customQuery ?? query).trim();
    if (!q) return;
    Keyboard.dismiss();
    setLoading(true);
    setSearched(true);
    try {
      const all = await fetchHealthFacilities({ limit: 250 });
      const lower = q.toLowerCase();
      const filtered = all.filter(item => {
        const nome = (item.ponto_de_apoio ?? item.unidade ?? "").toLowerCase();
        const tipo = (item.equipe ?? "").toLowerCase();
        const area = (item.area ?? "").toLowerCase();
        return nome.includes(lower) || tipo.includes(lower) || area.includes(lower);
      });
      setResults(filtered);
    } catch (e) {
      console.error(e);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleSuggestion = useCallback((s) => {
    setQuery(s);
    handleSearch(s);
  }, [handleSearch]);

  const handleClear = useCallback(() => {
    setQuery("");
    setResults([]);
    setSearched(false);
  }, []);

  const handleSelect = useCallback((facility) => {
    navigation.navigate("FacilityDetail", { facility, userLocation: location });
    if (location) {
      createCheckin({
        latitude:      location.latitude,
        longitude:     location.longitude,
        facility_id:   String(facility._id ?? facility.no_cnes ?? ""),
        facility_name: facility.ponto_de_apoio ?? facility.unidade ?? "Desconhecido",
        facility_type: facility.equipe ?? "Não informado",
      }).catch(e => console.warn("Erro check-in:", e.message));
    }
  }, [location, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            if (text === "") {
              setResults([]);
              setSearched(false);
            }
          }}
          placeholder="Nome ou área de estabelecimento…"
          placeholderTextColor="#AEAEB2"
          returnKeyType="search"
          onSubmitEditing={() => handleSearch()}
          autoCorrect={false}
        />
        {searched ? (
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <Text style={styles.searchBtnText}>Limpar</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.searchBtn} onPress={() => handleSearch()}>
            <Text style={styles.searchBtnText}>Buscar</Text>
          </TouchableOpacity>
        )}
      </View>

      {!searched && (
        <View style={styles.suggestions}>
          <Text style={styles.suggestionsTitle}>Sugestões</Text>
          {["USF", "NASF", "Pilar", "Santo Amaro"].map((s) => (
            <TouchableOpacity
              key={s}
              style={styles.suggestionChip}
              onPress={() => handleSuggestion(s)}
            >
              <Text style={styles.suggestionText}>
                {facilityTypeIcon(s)} {s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {loading && <ActivityIndicator style={{ marginTop: 32 }} color="#007AFF" />}

      {!loading && searched && (
        <FlatList
          data={results}
          keyExtractor={(item, i) => String(item._id ?? i)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => handleSelect(item)}>
              <Text style={styles.cardIcon}>
                {facilityTypeIcon(item.equipe ?? "")}
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName} numberOfLines={2}>
                  {item.ponto_de_apoio ?? item.unidade ?? "Nome não informado"}
                </Text>
                <Text style={styles.cardType}>
                  {item.equipe ?? "Tipo não informado"}
                </Text>
                {item.area && (
                  <Text style={styles.cardBairro}>{item.area}</Text>
                )}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Nenhum resultado para "{query}".
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: "#F2F2F7" },
  searchBar:        { flexDirection: "row", margin: 16, gap: 8 },
  input:            { flex: 1, backgroundColor: "#FFF", borderRadius: 12,
                      paddingHorizontal: 14, paddingVertical: 11, fontSize: 15,
                      shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  searchBtn:        { backgroundColor: "#007AFF", borderRadius: 12,
                      paddingHorizontal: 16, justifyContent: "center" },
  clearBtn:         { backgroundColor: "#FF3B30", borderRadius: 12,
                      paddingHorizontal: 16, justifyContent: "center" },
  searchBtnText:    { color: "#FFF", fontWeight: "700", fontSize: 15 },

  suggestions:      { marginHorizontal: 16 },
  suggestionsTitle: { fontSize: 13, fontWeight: "600", color: "#8E8E93",
                      marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 },
  suggestionChip:   { backgroundColor: "#FFF", borderRadius: 10, paddingHorizontal: 14,
                      paddingVertical: 10, marginBottom: 8,
                      shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  suggestionText:   { fontSize: 15, color: "#1C1C1E" },

  list:             { paddingHorizontal: 16, paddingBottom: 24 },
  card:             { flexDirection: "row", backgroundColor: "#FFF", borderRadius: 14,
                      padding: 14, marginBottom: 10, alignItems: "flex-start",
                      shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 5, elevation: 2 },
  cardIcon:         { fontSize: 26, marginRight: 12 },
  cardName:         { fontSize: 15, fontWeight: "600", color: "#1C1C1E" },
  cardType:         { fontSize: 12, color: "#8E8E93", marginTop: 2 },
  cardBairro:       { fontSize: 12, color: "#AEAEB2", marginTop: 2 },
  emptyText:        { textAlign: "center", color: "#8E8E93", marginTop: 40, fontSize: 15 },
});