// components/MapViewWeb.js
// Fallback para web: react-native-maps não roda no browser.
// Exibe um aviso claro e os pontos de interesse em lista interativa.

import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export function MapViewFallback({ children, style }) {
  return (
    <View style={[style, estilo.container]}>
      <View style={estilo.aviso}>
        <Text style={estilo.avisoIcone}>🗺️</Text>
        <Text style={estilo.avisoTitulo}>Mapa nativo</Text>
        <Text style={estilo.avisoTexto}>
          O mapa interativo funciona no celular via Expo Go.{"\n"}
          No navegador, use a lista de pontos abaixo.
        </Text>
      </View>
      {children}
    </View>
  );
}

export function MarkerFallback() {
  return null;
}

export function CalloutFallback() {
  return null;
}

const estilo = StyleSheet.create({
  container: {
    backgroundColor: "#192231",
    alignItems: "center",
    justifyContent: "center",
  },
  aviso: {
    alignItems: "center",
    padding: 24,
  },
  avisoIcone: {
    fontSize: 48,
    marginBottom: 10,
  },
  avisoTitulo: {
    color: "#E6EDF3",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  avisoTexto: {
    color: "#8B949E",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
});
