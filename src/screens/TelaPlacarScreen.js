// screens/TelaPlacarScreen.js
// Placar: pontuação (somente leitura) + Amigos + Ranking Mundial

import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AMIGOS, JOGADOR_LOCAL, RANKING_MUNDIAL } from "../data/dados";
import { inscreverPontuacao } from "../data/pontuacaoExploracao";
import { useTheme } from "../theme";

const ABAS = ["Minha Pontuação", "Amigos", "Ranking Mundial"];

export default function TelaPlacarScreen() {
  const insets = useSafeAreaInsets();
  const { darkMode, toggleTheme, c } = useTheme();
  const [abaAtiva, definirAba] = useState(0);
  const [pontosExploracao, definirPontosExploracao] = useState(0);

  useEffect(
    () =>
      inscreverPontuacao((estado) => {
        definirPontosExploracao(estado.pontos);
      }),
    [],
  );

  const pontuacaoTotal = pontosExploracao;
  const posicaoMundial =
    RANKING_MUNDIAL.filter((j) => j.pontuacao > pontuacaoTotal).length + 1;
  const amigosOrdenados = [...AMIGOS].sort((a, b) => b.pontuacao - a.pontuacao);

  function renderAmigo({ item, index }) {
    const diff = pontuacaoTotal - item.pontuacao;
    return (
      <View
        style={[estilo.linhaJogador, { borderBottomColor: c.bordaCabecalho }]}
      >
        <Text style={[estilo.jogarPosicao, { color: c.subTexto }]}>
          {index + 1}
        </Text>
        <View style={estilo.jogadorAvatar}>
          <Text style={{ fontSize: 18 }}>{item.avatar}</Text>
        </View>
        <View style={{ flex: 1, minHeight: 0 }}>
          <Text style={[estilo.jogadorNome, { color: c.titulo }]}>
            {item.nome}
          </Text>
          <Text style={[estilo.jogadorSub, { color: c.eyebrow }]}>
            Nível {item.nivel}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[estilo.jogadorPontuacao, { color: c.titulo }]}>
            {item.pontuacao.toLocaleString("pt-BR")}
          </Text>
          {diff !== 0 && (
            <Text
              style={[
                estilo.jogadorDiff,
                { color: diff > 0 ? "#A3C49B" : "#D49C75" },
              ]}
            >
              {diff > 0 ? `+${diff}` : diff}
            </Text>
          )}
        </View>
      </View>
    );
  }

  function renderMundial({ item, index }) {
    const medalha =
      index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : null;
    return (
      <View
        style={[estilo.linhaJogador, { borderBottomColor: c.bordaCabecalho }]}
      >
        <Text style={[estilo.jogarPosicao, { color: c.eyebrow }]}>
          {medalha ?? index + 1}
        </Text>
        <View style={estilo.jogadorAvatar}>
          <Text style={{ fontSize: 16 }}>{item.pais}</Text>
        </View>
        <View style={{ flex: 1, minHeight: 0 }}>
          <Text style={[estilo.jogadorNome, { color: c.titulo }]}>
            {item.nome}
          </Text>
          <Text style={[estilo.jogadorSub, { color: c.subTexto }]}>Global</Text>
        </View>
        <Text style={[estilo.jogadorPontuacao, { color: c.titulo }]}>
          {item.pontuacao.toLocaleString("pt-BR")}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        estilo.tela,
        { backgroundColor: c.fundoTela, paddingTop: insets.top },
      ]}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={c.fundoCabecalho}
      />

      <View
        style={[
          estilo.cabecalho,
          {
            backgroundColor: c.fundoCabecalho,
            borderBottomColor: c.bordaCabecalho,
          },
        ]}
      >
        <View>
          <Text style={[estilo.cabecalhoEyebrow, { color: c.eyebrow }]}>
            MODO DEMONSTRATIVO
          </Text>
          <Text style={[estilo.cabecalhoTitulo, { color: c.titulo }]}>
            Placar
          </Text>
          <Text style={[estilo.cabecalhoSub, { color: c.subTexto }]}>
            Pontos da exploração no mapa
          </Text>
        </View>

        <Pressable
          style={[
            estilo.botaoTema,
            {
              backgroundColor: c.botaoFundo,
              borderColor: c.bordaCabecalho,
            },
          ]}
          onPress={toggleTheme}
        >
          <Text style={{ fontSize: 14 }}>{darkMode ? "☀️" : "🌙"}</Text>
        </Pressable>
      </View>

      <View style={[estilo.abas, { borderBottomColor: c.bordaCabecalho }]}>
        {ABAS.map((aba, i) => (
          <Pressable
            key={aba}
            style={[
              estilo.aba,
              abaAtiva === i && [
                estilo.abaAtiva,
                { borderBottomColor: c.eyebrow },
              ],
            ]}
            onPress={() => definirAba(i)}
          >
            <Text
              style={[
                estilo.abaTexto,
                { color: c.subTexto },
                abaAtiva === i && [estilo.abaTextoAtivo, { color: c.titulo }],
              ]}
              numberOfLines={1}
            >
              {aba}
            </Text>
          </Pressable>
        ))}
      </View>

      {abaAtiva === 0 && (
        <ScrollView
          style={{ flex: 1, minHeight: 0 }}
          contentContainerStyle={[
            estilo.abaConteudo,
            { paddingBottom: 28 + insets.bottom },
          ]}
        >
          <View
            style={[
              estilo.cardPontuacao,
              {
                backgroundColor: c.cardFundo,
                borderColor: c.bordaCard || c.bordaCabecalho,
              },
            ]}
          >
            <Text style={[estilo.cardEyebrow, { color: c.subTexto }]}>
              {JOGADOR_LOCAL.nome.toUpperCase()}
            </Text>
            <Text style={[estilo.cardPontos, { color: c.titulo }]}>
              {pontuacaoTotal.toLocaleString("pt-BR")}
            </Text>
            <Text style={[estilo.cardHint, { color: c.eyebrow }]}>
              Pontos de exploração no mapa
            </Text>
          </View>

          <View
            style={[
              estilo.badgePosicao,
              { borderColor: c.bordaCard || c.bordaCabecalho },
            ]}
          >
            <Text style={[estilo.badgePosicaoTexto, { color: c.eyebrow }]}>
              🏅 Posição #{posicaoMundial} no ranking mundial
            </Text>
          </View>

          <View
            style={[
              estilo.estatisticas,
              { borderColor: c.bordaCard || c.bordaCabecalho },
            ]}
          >
            <Text style={[estilo.secaoLabel, { color: c.subTexto }]}>
              EXPLORAÇÃO
            </Text>
            <View
              style={[
                estilo.linhaEstat,
                { borderBottomColor: c.bordaCabecalho },
              ]}
            >
              <Text style={{ fontSize: 20 }}>🗺️</Text>
              <Text style={[estilo.estatNome, { flex: 1, color: c.titulo }]}>
                Pontos no mapa
              </Text>
              <Text style={[estilo.estatValor, { color: c.eyebrow }]}>
                {pontosExploracao}
              </Text>
            </View>
          </View>
        </ScrollView>
      )}

      {abaAtiva === 1 && (
        <FlatList
          data={amigosOrdenados}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderAmigo}
          contentContainerStyle={estilo.abaConteudo}
          ListHeaderComponent={
            <View>
              <Text style={[estilo.secaoLabel, { color: c.subTexto }]}>
                MINHA PONTUAÇÃO
              </Text>
              <View
                style={[
                  estilo.linhaJogador,
                  estilo.linhaVoce,
                  { borderColor: c.bordaCard || c.bordaCabecalho },
                ]}
              >
                <Text style={[estilo.jogarPosicao, { color: c.subTexto }]}>
                  —
                </Text>
                <View style={estilo.jogadorAvatar}>
                  <Text style={{ fontSize: 18 }}>🙋</Text>
                </View>
                <View style={{ flex: 1, minHeight: 0 }}>
                  <Text style={[estilo.jogadorNome, { color: c.titulo }]}>
                    Você <Text style={estilo.voceBadge}>você</Text>
                  </Text>
                  <Text style={[estilo.jogadorSub, { color: c.subTexto }]}>
                    Jogador local
                  </Text>
                </View>
                <Text style={[estilo.jogadorPontuacao, { color: c.titulo }]}>
                  {pontuacaoTotal.toLocaleString("pt-BR")}
                </Text>
              </View>
              <Text
                style={[
                  estilo.secaoLabel,
                  { marginTop: 16, color: c.subTexto },
                ]}
              >
                AMIGOS
              </Text>
            </View>
          }
        />
      )}

      {abaAtiva === 2 && (
        <FlatList
          data={RANKING_MUNDIAL}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMundial}
          contentContainerStyle={estilo.abaConteudo}
        />
      )}
    </View>
  );
}

const estilo = StyleSheet.create({
  tela: { flex: 1, minHeight: 0, overflow: "hidden" },
  cabecalho: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
  },
  cabecalhoEyebrow: { fontSize: 8, letterSpacing: 3, marginBottom: 2 },
  cabecalhoSub: { fontSize: 11, marginTop: 2 },
  cabecalhoTitulo: { fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  botaoTema: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  abas: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  aba: {
    flex: 1,
    paddingVertical: 11,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  abaAtiva: {},
  abaTexto: { fontSize: 11, fontWeight: "500" },
  abaTextoAtivo: { fontWeight: "700" },
  abaConteudo: { padding: 16, paddingBottom: 32 },
  cardPontuacao: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    marginBottom: 12,
  },
  cardEyebrow: {
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 8,
  },
  cardPontos: {
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: -1,
  },
  cardHint: {
    fontSize: 12,
    marginTop: 8,
  },
  badgePosicao: {
    alignSelf: "center",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 20,
  },
  badgePosicaoTexto: { fontSize: 12 },
  estatisticas: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  secaoLabel: {
    fontSize: 9,
    letterSpacing: 2.5,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(220,240,195,0.10)",
  },
  linhaEstat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  estatNome: { fontSize: 13, fontWeight: "500" },
  estatValor: { fontSize: 16, fontWeight: "800" },
  linhaJogador: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  linhaVoce: {
    borderRadius: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
  },
  jogarPosicao: {
    width: 24,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
  },
  jogadorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(224,159,91,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  jogadorNome: { fontSize: 13, fontWeight: "600" },
  jogadorSub: { fontSize: 10, marginTop: 1 },
  jogadorPontuacao: { fontSize: 16, fontWeight: "800" },
  jogadorDiff: { fontSize: 10, fontWeight: "600" },
  voceBadge: {
    fontSize: 9,
    color: "#91AC8F",
    backgroundColor: "rgba(145,172,143,0.12)",
  },
});
