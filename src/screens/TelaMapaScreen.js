// screens/TelaMapaScreen.js
// Mapa com react-native-maps + expo-location
// Centro: São Paulo · pontos aleatórios · movimento virtual nos quatro lados

import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  gerarPontosProximos,
  PONTOS_MAPA,
  REGIAO_INICIAL,
} from "../data/dados";
import { anexarImagensLocais, obterImagemLocal } from "../data/mapImages";
import { registrarVisita } from "../data/pontuacaoExploracao";
import { estaLogado } from "../data/sessionDb";
import { useTheme } from "../theme";

let MapView, Marker, Callout, Polyline;
if (Platform.OS !== "web") {
  const RNMaps = require("react-native-maps");
  MapView = RNMaps.default;
  Marker = RNMaps.Marker;
  Callout = RNMaps.Callout;
  Polyline = RNMaps.Polyline;
} else {
  try {
    const WebFallback = require("../components/MapViewWeb");
    MapView = WebFallback.MapViewFallback || View;
    Marker = WebFallback.MarkerFallback || View;
    Callout = WebFallback.CalloutFallback || View;
    Polyline = WebFallback.PolylineFallback || View;
  } catch {
    MapView = View;
    Marker = View;
    Callout = View;
    Polyline = View;
  }
}

/**
 * Foto local: mesma proporção em todos os lugares.
 * resizeMode="contain" — a imagem inteira aparece, sem corte.
 */
function FotoPonto({ source, style }) {
  const caixa = [
    style,
    {
      backgroundColor: "#1A1F18",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
  ];

  if (!source) {
    return (
      <View style={caixa}>
        <Text style={{ color: "#9AB091", fontSize: 11 }}>Sem foto</Text>
      </View>
    );
  }

  return (
    <View style={caixa}>
      <Image
        source={source}
        style={{ width: "100%", height: "100%" }}
        resizeMode="contain"
      />
    </View>
  );
}

/** Marcador estável: pin nativo + callout com foto (fora do bitmap quebrado do marker). */
function MarcadorPonto({ ponto, onPress, calloutCores }) {
  return (
    <Marker
      coordinate={ponto.coordinate}
      onPress={onPress}
      pinColor={ponto.cor || "#E09F5B"}
      title={ponto.titulo}
      description={ponto.tipo}
    >
      <Callout tooltip onPress={onPress}>
        <View
          style={[
            estilo.callout,
            {
              backgroundColor: calloutCores.painelFundo,
              borderColor: calloutCores.painelBrd,
            },
          ]}
        >
          <FotoPonto
            source={ponto.imagemLocal || obterImagemLocal(ponto.id)}
            style={estilo.calloutImagem}
          />
          <Text style={[estilo.calloutTitulo, { color: calloutCores.titulo }]}>
            {ponto.titulo}
          </Text>
          <Text style={[estilo.calloutDesc, { color: calloutCores.subTexto }]}>
            {ponto.descricao}
          </Text>
          <Text style={[estilo.calloutTipo, { color: calloutCores.eyebrow }]}>
            {ponto.tipo}
          </Text>
        </View>
      </Callout>
    </Marker>
  );
}

/** Distância aproximada em metros entre duas coordenadas. */
function distanciaMetros(a, b) {
  const dLat = (a.latitude - b.latitude) * 111000;
  const dLon =
    (a.longitude - b.longitude) *
    111000 *
    Math.cos((a.latitude * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLon * dLon);
}

/**
 * Distância do ponto P ao segmento AB (metros) e posição t em [0,1] ao longo do trecho.
 */
function distanciaAoSegmento(p, a, b) {
  const ax = a.longitude;
  const ay = a.latitude;
  const bx = b.longitude;
  const by = b.latitude;
  const px = p.longitude;
  const py = p.latitude;
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = 0;
  if (len2 > 0) {
    t = ((px - ax) * dx + (py - ay) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
  }
  const proj = {
    latitude: ay + t * dy,
    longitude: ax + t * dx,
  };
  return { metros: distanciaMetros(p, proj), t };
}

/**
 * Seleciona paradas turísticas próximas ao corredor origem→destino
 * (para o modo "apreciar a viagem").
 */
function escolherParadasCenicas(origem, destino, pontos) {
  const CORREDOR_M = 450;
  const candidatos = pontos
    .filter((p) => p.coordinate && p.id !== destino.id)
    .map((p) => {
      const { metros, t } = distanciaAoSegmento(
        p.coordinate,
        origem,
        destino.coordinate,
      );
      return { ponto: p, metros, t };
    })
    .filter((c) => c.metros <= CORREDOR_M && c.t > 0.08 && c.t < 0.92)
    .sort((a, b) => a.t - b.t);

  const escolhidos = [];
  let ultimoT = -1;
  for (const c of candidatos) {
    if (c.t - ultimoT < 0.12) continue;
    escolhidos.push(c.ponto);
    ultimoT = c.t;
    if (escolhidos.length >= 4) break;
  }
  return escolhidos;
}

/**
 * Fallback offline: caminho em "degraus" (tipo quarteirão), não só reta.
 * Intercala longitude e latitude em vários segmentos.
 */
function rotaEmDegraus(a, b, segmentos = 6) {
  const coords = [{ ...a }];
  for (let i = 1; i <= segmentos; i++) {
    const t = i / segmentos;
    // primeiro avança mais em longitude, depois latitude (efeito rua)
    const tLon = Math.min(1, t * 1.15);
    const tLat = Math.max(0, (t - 0.15) / 0.85);
    coords.push({
      latitude: a.latitude + (b.latitude - a.latitude) * Math.min(1, tLat),
      longitude: a.longitude + (b.longitude - a.longitude) * Math.min(1, tLon),
    });
  }
  // garante destino final exato
  coords.push({ ...b });
  return coords;
}

/**
 * OSRM público (OpenStreetMap) — rota a pé seguindo ruas de verdade.
 * https://router.project-osrm.org — sem chave de API.
 * Coordenadas OSRM: lon,lat
 */
async function buscarRotaOSRM(waypoints) {
  if (!waypoints || waypoints.length < 2) return null;

  const path = waypoints.map((w) => `${w.longitude},${w.latitude}`).join(";");

  const url =
    `https://router.project-osrm.org/route/v1/foot/${path}` +
    `?overview=full&geometries=geojson&steps=false`;

  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.code !== "Ok" || !data.routes?.[0]) return null;

  const route = data.routes[0];
  const coordenadas = (route.geometry?.coordinates || []).map(([lon, lat]) => ({
    latitude: lat,
    longitude: lon,
  }));
  if (coordenadas.length < 2) return null;

  return {
    coordenadas,
    distanciaMetros: Math.round(route.distance || 0),
  };
}

/**
 * Monta a rota completa:
 * - rápido: OSRM foot origem→destino (ruas)
 * - apreciar: OSRM passando por pontos turísticos no caminho
 * Fallback: degraus geométricos se a rede/OSRM falhar.
 */
async function montarRota(origem, destino, pontos, modo) {
  const paradas =
    modo === "apreciar" ? escolherParadasCenicas(origem, destino, pontos) : [];

  const waypoints = [
    origem,
    ...paradas.map((p) => p.coordinate),
    destino.coordinate,
  ];

  try {
    const osrm = await buscarRotaOSRM(waypoints);
    if (osrm?.coordenadas?.length >= 2) {
      return {
        coordenadas: osrm.coordenadas,
        paradas,
        distanciaMetros: osrm.distanciaMetros,
        modo,
        destino,
        fonte: "osrm",
      };
    }
  } catch {
    // cai no fallback
  }

  // Fallback offline: degraus entre cada trecho
  let coords = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const trecho = rotaEmDegraus(waypoints[i], waypoints[i + 1], 5);
    if (i > 0) trecho.shift(); // evita duplicar nó
    coords = coords.concat(trecho);
  }
  const totalM = coords.reduce((acc, cur, i) => {
    if (i === 0) return 0;
    return acc + distanciaMetros(coords[i - 1], cur);
  }, 0);

  return {
    coordenadas: coords,
    paradas,
    distanciaMetros: Math.round(totalM),
    modo,
    destino,
    fonte: "fallback",
  };
}

export default function TelaMapaScreen() {
  const { darkMode, toggleTheme, c } = useTheme();
  const insets = useSafeAreaInsets();
  const [localizacao, definirLocalizacao] = useState(null);
  const [erroPermissao, definirErro] = useState(false);
  const [pontoSelecionado, definirPontoSelecionado] = useState(null);
  const [modoExploracao, definirModoExploracao] = useState(false);
  const [modoVirtual, definirModoVirtual] = useState(true);
  const [posicaoVirtual, definirPosicaoVirtual] = useState({
    latitude: REGIAO_INICIAL.latitude,
    longitude: REGIAO_INICIAL.longitude,
  });
  const [pontosMapa, definirPontosMapa] = useState(() =>
    anexarImagensLocais(PONTOS_MAPA),
  );
  const [pontosGanhos, definirPontosGanhos] = useState(0);
  const [avisoPontos, definirAvisoPontos] = useState("");
  const locaisVisitadosRef = useRef(new Set());
  const mapRef = useRef(null);

  // Navegação estilo GPS entre pontos
  const [modalRotaVisivel, definirModalRotaVisivel] = useState(false);
  const [destinoRota, definirDestinoRota] = useState(null);
  const [rotaAtiva, definirRotaAtiva] = useState(null); // { coordenadas, paradas, modo, destino, distanciaMetros }
  const [navegando, definirNavegando] = useState(false);
  const [indiceTrecho, definirIndiceTrecho] = useState(0);
  const [calculandoRota, definirCalculandoRota] = useState(false);

  // Imagens locais — sem fetch/API
  useEffect(() => {
    definirPontosMapa(anexarImagensLocais(PONTOS_MAPA));
  }, []);

  // Aviso some sozinho (feedback limpo)
  useEffect(() => {
    if (!avisoPontos) return undefined;
    const id = setTimeout(() => definirAvisoPontos(""), 4500);
    return () => clearTimeout(id);
  }, [avisoPontos]);

  useEffect(() => {
    if (modoVirtual) return;
    let ativo = true;
    async function obterLocalizacao() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          if (ativo) definirErro(true);
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        if (ativo) definirLocalizacao(loc);
      } catch {
        if (ativo) definirErro(true);
      }
    }
    obterLocalizacao();
    return () => {
      ativo = false;
    };
  }, [modoVirtual]);

  function selecionarPonto(ponto) {
    definirPontoSelecionado(ponto);
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: ponto.coordinate.latitude,
          longitude: ponto.coordinate.longitude,
          latitudeDelta: 0.004,
          longitudeDelta: 0.004,
        },
        600,
      );
    }
  }

  function irParaMinhaLocalizacao() {
    if (localizacao && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: localizacao.coords.latitude,
          longitude: localizacao.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        600,
      );
    }
  }

  function verTodos() {
    if (mapRef.current) {
      mapRef.current.animateToRegion(REGIAO_INICIAL, 600);
    }
    definirPontoSelecionado(null);
  }

  function valorDoPonto(ponto) {
    const texto =
      `${ponto.titulo || ""} ${ponto.tipo || ""} ${ponto.descricao || ""}`.toLowerCase();
    if (
      /museu|hist[oó]ric|monumento|memorial|marco|ponto de refer[eê]ncia|patrim[oô]nio/.test(
        texto,
      )
    )
      return 30;
    if (
      /hospital|shopping|centro cultural|universidade|teatro|est[aá]dio|aeroporto/.test(
        texto,
      )
    )
      return 15;
    return 10;
  }

  function moverVirtual(dLat, dLon) {
    const atual = posicaoVirtual || {
      latitude: REGIAO_INICIAL.latitude,
      longitude: REGIAO_INICIAL.longitude,
    };
    const nova = {
      latitude: atual.latitude + dLat,
      longitude: atual.longitude + dLon,
    };
    definirModoVirtual(true);
    definirPosicaoVirtual(nova);
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        { ...nova, latitudeDelta: 0.008, longitudeDelta: 0.008 },
        250,
      );
    }

    const proximos = pontosMapa.filter((ponto) => {
      const dLatitude = (ponto.coordinate.latitude - nova.latitude) * 111000;
      const dLongitude =
        (ponto.coordinate.longitude - nova.longitude) *
        111000 *
        Math.cos((nova.latitude * Math.PI) / 180);
      return Math.sqrt(dLatitude * dLatitude + dLongitude * dLongitude) <= 85;
    });

    proximos.forEach((ponto) => {
      const id = String(ponto.id);
      if (locaisVisitadosRef.current.has(id)) return;
      locaisVisitadosRef.current.add(id);
      const ganho = valorDoPonto(ponto);
      if (!estaLogado()) {
        definirAvisoPontos("Faça login em Atendimento para salvar pontos");
        return;
      }
      registrarVisita(id, ganho);
      definirPontosGanhos((total) => total + ganho);
      definirAvisoPontos(`+${ganho} pontos: ${ponto.titulo}`);
    });
  }

  function origemAtual() {
    if (modoVirtual && posicaoVirtual) return posicaoVirtual;
    if (localizacao?.coords) {
      return {
        latitude: localizacao.coords.latitude,
        longitude: localizacao.coords.longitude,
      };
    }
    return {
      latitude: REGIAO_INICIAL.latitude,
      longitude: REGIAO_INICIAL.longitude,
    };
  }

  function abrirEscolhaRota(destino) {
    if (!destino?.coordinate) return;
    definirDestinoRota(destino);
    definirModalRotaVisivel(true);
  }

  async function iniciarRota(modo) {
    if (!destinoRota || calculandoRota) return;
    const origem = origemAtual();
    definirModalRotaVisivel(false);
    definirCalculandoRota(true);
    definirAvisoPontos("Calculando rota pelas ruas…");

    let rota;
    try {
      rota = await montarRota(origem, destinoRota, pontosMapa, modo);
    } catch {
      definirCalculandoRota(false);
      definirAvisoPontos("Não foi possível calcular a rota. Tente de novo.");
      return;
    }
    definirCalculandoRota(false);
    definirRotaAtiva(rota);
    definirNavegando(true);
    definirIndiceTrecho(0);
    definirModoVirtual(true);
    definirPontoSelecionado(destinoRota);
    definirPosicaoVirtual({ ...origem });
    definirAvisoPontos(
      rota.fonte === "osrm"
        ? `Rota pelas ruas · ~${rota.distanciaMetros} m`
        : `Rota aproximada (offline) · ~${rota.distanciaMetros} m`,
    );

    if (mapRef.current && rota.coordenadas.length >= 2) {
      try {
        mapRef.current.fitToCoordinates(rota.coordenadas, {
          edgePadding: { top: 80, right: 40, bottom: 200, left: 40 },
          animated: true,
        });
      } catch {
        mapRef.current.animateToRegion(
          {
            latitude: destinoRota.coordinate.latitude,
            longitude: destinoRota.coordinate.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          },
          600,
        );
      }
    }
  }

  function cancelarRota() {
    definirRotaAtiva(null);
    definirNavegando(false);
    definirIndiceTrecho(0);
    definirDestinoRota(null);
    definirModalRotaVisivel(false);
  }

  /** Avança o jogador virtual ao longo da rota (~80 m por toque). */
  function avancarNaRota() {
    if (!rotaAtiva?.coordenadas?.length) return;
    const coords = rotaAtiva.coordenadas;
    const PASSO_M = 80;
    let prox = indiceTrecho;
    let acc = 0;
    while (prox < coords.length - 1 && acc < PASSO_M) {
      acc += distanciaMetros(coords[prox], coords[prox + 1]);
      prox += 1;
    }
    if (prox <= indiceTrecho) {
      prox = Math.min(indiceTrecho + 1, coords.length - 1);
    }
    const alvo = coords[prox];
    definirPosicaoVirtual({ ...alvo });
    definirIndiceTrecho(prox);
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: alvo.latitude,
          longitude: alvo.longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        500,
      );
    }
    // visita / pontos se for um POI no caminho
    const parada = rotaAtiva.paradas?.find(
      (p) =>
        Math.abs(p.coordinate.latitude - alvo.latitude) < 0.00001 &&
        Math.abs(p.coordinate.longitude - alvo.longitude) < 0.00001,
    );
    if (parada) {
      const id = String(parada.id);
      if (!locaisVisitadosRef.current.has(id)) {
        locaisVisitadosRef.current.add(id);
        const ganho = valorDoPonto(parada);
        if (!estaLogado()) {
          definirAvisoPontos("Faça login em Atendimento para salvar pontos");
        } else {
          registrarVisita(id, ganho);
          definirPontosGanhos((t) => t + ganho);
          definirAvisoPontos(`Parada: ${parada.titulo} · +${ganho} pts`);
        }
      }
    }
    if (prox >= coords.length - 1) {
      definirAvisoPontos(`Chegou: ${rotaAtiva.destino.titulo}`);
      definirNavegando(false);
    }
  }

  function regenerarPontosPertoDoJogador() {
    const base = posicaoVirtual || {
      latitude: REGIAO_INICIAL.latitude,
      longitude: REGIAO_INICIAL.longitude,
    };
    const gerados = anexarImagensLocais(
      gerarPontosProximos(base.latitude, base.longitude, 14),
    );
    definirPontosMapa(gerados);
    locaisVisitadosRef.current = new Set();
    definirPontoSelecionado(null);
    definirAvisoPontos("");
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
            MODO EXPLORAÇÃO
          </Text>
          <Text style={[estilo.cabecalhoTitulo, { color: c.titulo }]}>
            Mapa Interativo
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Pressable
            style={[
              estilo.botaoTema,
              { backgroundColor: c.botaoFundo, borderColor: c.bordaCabecalho },
            ]}
            onPress={toggleTheme}
          >
            <Text style={{ fontSize: 14 }}>{darkMode ? "☀️" : "🌙"}</Text>
          </Pressable>
          <Text
            style={[
              estilo.coordenadas,
              {
                backgroundColor: c.coordenadasBg,
                borderColor: c.coordenadasBrd,
                color: c.coordenadasTxt,
              },
            ]}
          >
            23°33′S 46°38′W
          </Text>
        </View>
      </View>

      <View style={estilo.mapaContainer}>
        <MapView
          ref={mapRef}
          style={estilo.mapa}
          initialRegion={
            localizacao
              ? {
                  latitude: localizacao.coords.latitude,
                  longitude: localizacao.coords.longitude,
                  latitudeDelta: 0.012,
                  longitudeDelta: 0.012,
                }
              : REGIAO_INICIAL
          }
          showsUserLocation={!modoVirtual && !erroPermissao}
          showsMyLocationButton={false}
          showsCompass
          showsScale
        >
          {modoVirtual && (
            <Marker coordinate={posicaoVirtual} anchor={{ x: 0.5, y: 0.5 }}>
              <View style={estilo.marcadorJogador}>
                <Text style={{ fontSize: 20 }}>🧭</Text>
              </View>
            </Marker>
          )}
          {pontosMapa.map((ponto) => (
            <MarcadorPonto
              key={ponto.id}
              ponto={ponto}
              onPress={() => selecionarPonto(ponto)}
              calloutCores={{
                painelFundo: c.painelFundo,
                painelBrd: c.painelBrd,
                titulo: c.titulo,
                subTexto: c.subTexto,
                eyebrow: c.eyebrow,
              }}
            />
          ))}
          {rotaAtiva?.coordenadas?.length >= 2 && Polyline && (
            <Polyline
              coordinates={rotaAtiva.coordenadas}
              strokeColor={rotaAtiva.modo === "rapido" ? "#4A90D9" : "#E09F5B"}
              strokeWidth={4}
              lineDashPattern={
                rotaAtiva.modo === "apreciar" ? [12, 8] : undefined
              }
            />
          )}
        </MapView>

        {/* Controles de movimento — cada direção no respectivo lado */}
        {modoVirtual && (
          <>
            <Pressable
              accessibilityLabel="Mover para cima"
              style={[
                estilo.setaLado,
                estilo.setaTopo,
                { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
              ]}
              onPress={() => moverVirtual(0.00045, 0)}
            >
              <Text style={[estilo.textoSeta, { color: c.titulo }]}>▲</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Mover para baixo"
              style={[
                estilo.setaLado,
                estilo.setaBaixo,
                { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
              ]}
              onPress={() => moverVirtual(-0.00045, 0)}
            >
              <Text style={[estilo.textoSeta, { color: c.titulo }]}>▼</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Mover para esquerda"
              style={[
                estilo.setaLado,
                estilo.setaEsq,
                { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
              ]}
              onPress={() => moverVirtual(0, -0.00045)}
            >
              <Text style={[estilo.textoSeta, { color: c.titulo }]}>◀</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Mover para direita"
              style={[
                estilo.setaLado,
                estilo.setaDir,
                { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
              ]}
              onPress={() => moverVirtual(0, 0.00045)}
            >
              <Text style={[estilo.textoSeta, { color: c.titulo }]}>▶</Text>
            </Pressable>
          </>
        )}

        <View style={estilo.botoesMapaDir}>
          {localizacao && (
            <Pressable
              style={[
                estilo.botaoMapa,
                { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
              ]}
              onPress={irParaMinhaLocalizacao}
            >
              <Text style={estilo.botaoMapaIcone}>📍</Text>
            </Pressable>
          )}
          <Pressable
            style={[
              estilo.botaoMapa,
              { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
            ]}
            onPress={verTodos}
          >
            <Text style={estilo.botaoMapaIcone}>🗺️</Text>
          </Pressable>
          <Pressable
            style={[
              estilo.botaoMapa,
              { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
              modoExploracao && estilo.botaoMapaAtivo,
            ]}
            onPress={() => definirModoExploracao(!modoExploracao)}
          >
            <Text style={estilo.botaoMapaIcone}>🔍</Text>
          </Pressable>
          <Pressable
            style={[
              estilo.botaoMapa,
              { backgroundColor: c.botaoFundo, borderColor: c.botaoBrd },
            ]}
            onPress={regenerarPontosPertoDoJogador}
          >
            <Text style={estilo.botaoMapaIcone}>🎲</Text>
          </Pressable>
        </View>
      </View>

      {modoVirtual && (
        <View
          style={[
            estilo.avisoVirtual,
            {
              backgroundColor: c.fundoCabecalho,
              borderColor: c.bordaCabecalho,
            },
          ]}
        >
          <Text style={[estilo.avisoVirtualTexto, { color: c.titulo }]}>
            🎮 Exploração virtual · {pontosGanhos} pontos nesta sessão
          </Text>
          {avisoPontos ? (
            <Text style={[estilo.avisoVirtualTexto, { color: c.eyebrow }]}>
              {avisoPontos}
            </Text>
          ) : null}
          <Pressable
            onPress={() => {
              definirModoVirtual(false);
              definirAvisoPontos("");
            }}
          >
            <Text style={[estilo.linkModo, { color: c.eyebrow }]}>
              Usar GPS real
            </Text>
          </Pressable>
        </View>
      )}
      {!modoVirtual && (
        <Pressable
          style={[estilo.voltarVirtual, { backgroundColor: c.fundoCabecalho }]}
          onPress={() => {
            definirModoVirtual(true);
            definirErro(false);
          }}
        >
          <Text style={{ color: c.titulo, fontSize: 12 }}>
            🎮 Voltar ao movimento virtual
          </Text>
        </Pressable>
      )}

      {erroPermissao && (
        <View style={estilo.avisoPermissao}>
          <Text style={estilo.avisoPermissaoTexto}>
            ⚠️ Permissão de localização negada. O mapa usa coordenadas de
            exemplo.
          </Text>
        </View>
      )}

      {localizacao && (
        <View
          style={[
            estilo.dadosLocalizacao,
            {
              backgroundColor: c.fundoCabecalho,
              borderTopColor: c.bordaCabecalho,
            },
          ]}
        >
          <Text style={[estilo.dadoTexto, { color: c.eyebrow }]}>
            Lat {localizacao.coords.latitude.toFixed(5)}
          </Text>
          <Text style={[estilo.dadoSep, { color: c.subTexto }]}>·</Text>
          <Text style={[estilo.dadoTexto, { color: c.eyebrow }]}>
            Lon {localizacao.coords.longitude.toFixed(5)}
          </Text>
        </View>
      )}

      {pontoSelecionado && (
        <View
          style={[
            estilo.painel,
            {
              backgroundColor: c.painelFundo,
              borderTopColor: c.painelBrd,
            },
          ]}
        >
          <FotoPonto
            source={
              pontoSelecionado.imagemLocal ||
              obterImagemLocal(pontoSelecionado.id)
            }
            style={estilo.painelImagem}
          />
          <View style={estilo.painelCabecalho}>
            <View style={{ flex: 1 }}>
              <Text style={[estilo.painelTitulo, { color: c.titulo }]}>
                {pontoSelecionado.titulo}
              </Text>
              <Text style={[estilo.painelTipo, { color: c.eyebrow }]}>
                {pontoSelecionado.tipo}
              </Text>
            </View>
            <Pressable
              style={estilo.painelFechar}
              onPress={() => definirPontoSelecionado(null)}
            >
              <Text style={estilo.painelFecharTexto}>✕</Text>
            </Pressable>
          </View>
          <Text style={[estilo.painelDesc, { color: c.subTexto }]}>
            {pontoSelecionado.descricao}
          </Text>
          <View style={estilo.painelAcoes}>
            <Pressable
              style={[estilo.botaoRota, { backgroundColor: "#E09F5B" }]}
              onPress={() => abrirEscolhaRota(pontoSelecionado)}
              android_ripple={{ color: "rgba(0,0,0,0.15)" }}
            >
              <Text style={estilo.botaoRotaTexto}>🧭 Como chegar</Text>
            </Pressable>
            {rotaAtiva?.destino?.id === pontoSelecionado.id && (
              <Pressable
                style={[estilo.botaoRota, { backgroundColor: "#5C4033" }]}
                onPress={cancelarRota}
              >
                <Text style={estilo.botaoRotaTexto}>Cancelar rota</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {modoExploracao && (
        <View
          style={[
            estilo.modoExploracao,
            {
              backgroundColor: c.fundoCabecalho,
              borderTopColor: c.bordaCabecalho,
            },
          ]}
        >
          <Text style={[estilo.modoExploracaoTitulo, { color: c.subTexto }]}>
            🔍 Pontos de Interesse
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {pontosMapa.map((ponto) => (
              <Pressable
                key={ponto.id}
                style={[
                  estilo.cartaoPonto,
                  {
                    backgroundColor: c.painelFundo,
                    borderColor: c.painelBrd,
                  },
                  pontoSelecionado?.id === ponto.id &&
                    estilo.cartaoPontoSelecionado,
                ]}
                onPress={() => selecionarPonto(ponto)}
              >
                <FotoPonto
                  source={ponto.imagemLocal || obterImagemLocal(ponto.id)}
                  style={estilo.cartaoPontoImagem}
                />
                <Text style={[estilo.cartaoPontoNome, { color: c.titulo }]}>
                  {ponto.titulo}
                </Text>
                <Text style={[estilo.cartaoPontoDesc, { color: c.subTexto }]}>
                  {ponto.tipo}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {calculandoRota && (
        <View
          style={[
            estilo.barraNavegacao,
            {
              backgroundColor: c.painelFundo,
              borderTopColor: c.painelBrd,
              justifyContent: "center",
              gap: 10,
            },
          ]}
        >
          <ActivityIndicator color="#E09F5B" />
          <Text style={[estilo.navSub, { color: c.subTexto }]}>
            Montando caminho pelas ruas…
          </Text>
        </View>
      )}

      {rotaAtiva && !calculandoRota && (
        <View
          style={[
            estilo.barraNavegacao,
            {
              backgroundColor: c.painelFundo,
              borderTopColor: c.painelBrd,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[estilo.navTitulo, { color: c.titulo }]}>
              {rotaAtiva.modo === "rapido"
                ? "⚡ Rota rápida"
                : "🚶 Apreciando a viagem"}
              {" → "}
              {rotaAtiva.destino?.titulo}
            </Text>
            <Text style={[estilo.navSub, { color: c.subTexto }]}>
              ~{rotaAtiva.distanciaMetros} m
              {rotaAtiva.paradas?.length
                ? ` · ${rotaAtiva.paradas.length} parada(s) no caminho`
                : " · caminho direto"}
              {navegando
                ? ` · trecho ${indiceTrecho + 1}/${rotaAtiva.coordenadas.length}`
                : ""}
            </Text>
          </View>
          {navegando ? (
            <Pressable
              style={[estilo.botaoNav, { backgroundColor: "#E09F5B" }]}
              onPress={avancarNaRota}
            >
              <Text style={estilo.botaoNavTexto}>Avançar</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[estilo.botaoNav, { backgroundColor: "#4A90D9" }]}
              onPress={() => {
                definirNavegando(true);
                definirIndiceTrecho(0);
              }}
            >
              <Text style={estilo.botaoNavTexto}>Retomar</Text>
            </Pressable>
          )}
          <Pressable
            style={[estilo.botaoNav, { backgroundColor: "#5C4033" }]}
            onPress={cancelarRota}
          >
            <Text style={estilo.botaoNavTexto}>Sair</Text>
          </Pressable>
        </View>
      )}

      <Modal
        visible={modalRotaVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => definirModalRotaVisivel(false)}
      >
        <View style={estilo.modalFundo}>
          <View
            style={[
              estilo.modalCaixa,
              {
                backgroundColor: c.painelFundo,
                borderColor: c.painelBrd,
              },
            ]}
          >
            <Text style={[estilo.modalTitulo, { color: c.titulo }]}>
              Como prefere ir?
            </Text>
            <Text style={[estilo.modalSub, { color: c.subTexto }]}>
              Destino: {destinoRota?.titulo || "—"}
            </Text>

            <Pressable
              style={[
                estilo.modalOpcao,
                { borderColor: "#4A90D9", opacity: calculandoRota ? 0.5 : 1 },
              ]}
              disabled={calculandoRota}
              onPress={() => iniciarRota("rapido")}
            >
              <Text style={[estilo.modalOpcaoTitulo, { color: c.titulo }]}>
                ⚡ Ir mais rápido
              </Text>
              <Text style={[estilo.modalOpcaoDesc, { color: c.subTexto }]}>
                Caminho mais curto até o destino, sem desvios.
              </Text>
            </Pressable>

            <Pressable
              style={[
                estilo.modalOpcao,
                { borderColor: "#E09F5B", opacity: calculandoRota ? 0.5 : 1 },
              ]}
              disabled={calculandoRota}
              onPress={() => iniciarRota("apreciar")}
            >
              <Text style={[estilo.modalOpcaoTitulo, { color: c.titulo }]}>
                🚶 Apreciando a viagem
              </Text>
              <Text style={[estilo.modalOpcaoDesc, { color: c.subTexto }]}>
                Passa por pontos turísticos próximos, sem se afastar muito do
                percurso normal.
              </Text>
            </Pressable>

            <Pressable
              style={estilo.modalCancelar}
              onPress={() => definirModalRotaVisivel(false)}
            >
              <Text style={[estilo.modalCancelarTexto, { color: c.subTexto }]}>
                Cancelar
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilo = StyleSheet.create({
  painelAcoes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  botaoRota: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  botaoRotaTexto: {
    color: "#1A1F18",
    fontWeight: "700",
    fontSize: 13,
  },
  barraNavegacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  navTitulo: { fontSize: 13, fontWeight: "700" },
  navSub: { fontSize: 11, marginTop: 2 },
  botaoNav: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  botaoNavTexto: { color: "#FFF", fontWeight: "700", fontSize: 12 },
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    padding: 24,
  },
  modalCaixa: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  modalTitulo: { fontSize: 18, fontWeight: "800" },
  modalSub: { fontSize: 13, marginBottom: 4 },
  modalOpcao: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  modalOpcaoTitulo: { fontSize: 15, fontWeight: "700" },
  modalOpcaoDesc: { fontSize: 12, lineHeight: 17 },
  modalCancelar: { alignItems: "center", paddingVertical: 8 },
  modalCancelarTexto: { fontSize: 13 },

  tela: { flex: 1, minHeight: 0, overflow: "hidden" },
  cabecalho: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
  },
  cabecalhoEyebrow: { fontSize: 8, letterSpacing: 2.5 },
  cabecalhoTitulo: { fontSize: 18, fontWeight: "700" },
  botaoTema: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  coordenadas: {
    fontSize: 9,
    letterSpacing: 0.8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  mapaContainer: { flex: 1, minHeight: 0, position: "relative" },
  mapa: { flex: 1, width: "100%", minHeight: 0 },
  botoesMapaDir: { position: "absolute", right: 12, top: 56, gap: 8 },
  botaoMapa: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  botaoMapaAtivo: { borderColor: "#DD9E59" },
  botaoMapaIcone: { fontSize: 18 },
  setaLado: {
    position: "absolute",
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  setaTopo: { top: 12, alignSelf: "center", left: "50%", marginLeft: -21 },
  setaBaixo: { bottom: 12, alignSelf: "center", left: "50%", marginLeft: -21 },
  setaEsq: { left: 12, top: "50%", marginTop: -21 },
  setaDir: { right: 12, top: "50%", marginTop: -21 },
  textoSeta: { fontSize: 17, fontWeight: "800" },
  marcadorJogador: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#DD9E59",
    borderWidth: 3,
    borderColor: "#DCF0C3",
    alignItems: "center",
    justifyContent: "center",
  },
  avisoVirtual: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 3,
  },
  avisoVirtualTexto: { fontSize: 11, fontWeight: "600" },
  linkModo: { fontSize: 10, textDecorationLine: "underline", marginTop: 2 },
  voltarVirtual: { padding: 8, alignItems: "center" },
  marcador: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2.5,
    overflow: "hidden",
    backgroundColor: "#1E241B",
  },
  marcadorImagem: {
    width: "100%",
    height: "100%",
  },
  callout: {
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    minWidth: 180,
    maxWidth: 220,
    overflow: "hidden",
  },
  calloutImagem: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  calloutTitulo: { fontSize: 13, fontWeight: "700", marginBottom: 3 },
  calloutDesc: { fontSize: 11, marginBottom: 4 },
  calloutTipo: { fontSize: 10, letterSpacing: 0.5 },
  dadosLocalizacao: {
    borderTopWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dadoTexto: { fontSize: 11, fontWeight: "500" },
  dadoSep: { fontSize: 11 },
  avisoPermissao: { paddingVertical: 7, paddingHorizontal: 16 },
  avisoPermissaoTexto: { fontSize: 11, textAlign: "center" },
  painel: { borderTopWidth: 1, padding: 14 },
  painelImagem: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: "#1A1F18",
  },
  painelCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  painelTitulo: { fontSize: 15, fontWeight: "700" },
  painelTipo: { fontSize: 10, letterSpacing: 1, marginTop: 1 },
  painelFechar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#91AC8F",
    alignItems: "center",
    justifyContent: "center",
  },
  painelFecharTexto: { color: "#F0D8A1", fontSize: 12 },
  painelDesc: { fontSize: 12, lineHeight: 18, marginBottom: 6 },
  modoExploracao: { borderTopWidth: 1, paddingTop: 10, paddingBottom: 12 },
  modoExploracaoTitulo: {
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  cartaoPonto: {
    marginLeft: 12,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    width: 130,
  },
  cartaoPontoSelecionado: { borderColor: "#DD9E59" },
  cartaoPontoImagem: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: "#1A1F18",
  },
  cartaoPontoNome: { fontSize: 12, fontWeight: "600", marginBottom: 2 },
  cartaoPontoDesc: { fontSize: 10 },
});
