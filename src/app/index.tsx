import TelaAtendimentoScreen from "@/screens/TelaAtendimentoScreen";
import TelaMapaScreen from "@/screens/TelaMapaScreen";
import TelaPlacarScreen from "@/screens/TelaPlacarScreen";
import { useState } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ThemeProvider, useTheme } from "../theme";

const ABAS = [
  { id: "mapa", label: "Mapa", icone: "🗺️" },
  { id: "placar", label: "Placar", icone: "🏅" },
  { id: "atendimento", label: "Atendimento", icone: "👤" },
];

function AppConteudo() {
  const [abaAtiva, definirAba] = useState("mapa");
  const { c } = useTheme();

  return (
    <SafeAreaView style={[estilo.raiz, { backgroundColor: c.fundoTela }]}>
      <View style={estilo.conteudo}>
        {abaAtiva === "mapa" && <TelaMapaScreen />}
        {abaAtiva === "placar" && <TelaPlacarScreen />}
        {abaAtiva === "atendimento" && <TelaAtendimentoScreen />}
      </View>

      <View
        style={[
          estilo.barra,
          { backgroundColor: c.tabBar, borderTopColor: c.tabBorda },
        ]}
      >
        {ABAS.map((aba) => {
          const ativa = abaAtiva === aba.id;
          return (
            <Pressable
              key={aba.id}
              style={estilo.botao}
              onPress={() => definirAba(aba.id)}
            >
              {ativa && (
                <View
                  style={[estilo.indicador, { backgroundColor: c.tabAtivo }]}
                />
              )}
              <Text style={[estilo.icone, ativa && estilo.iconeAtivo]}>
                {aba.icone}
              </Text>
              <Text
                style={[
                  estilo.rotulo,
                  { color: c.tabInativo },
                  ativa && { color: c.tabAtivo },
                ]}
              >
                {aba.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function Index() {
  return (
    <ThemeProvider>
      <AppConteudo />
    </ThemeProvider>
  );
}

const estilo = StyleSheet.create({
  raiz: {
    flex: 1,
  },
  conteudo: {
    flex: 1,
  },
  barra: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 16 : 0,
  },
  botao: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    position: "relative",
  },
  indicador: {
    position: "absolute",
    top: 0,
    left: "25%",
    right: "25%",
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  icone: {
    fontSize: 22,
    opacity: 0.45,
  },
  iconeAtivo: {
    opacity: 1,
  },
  rotulo: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: "500",
  },
});
