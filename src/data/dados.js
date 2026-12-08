// ──────────────────────────────────────────────────────────────
//  dados.js — Locais REAIS de São Paulo (sem URLs de API)
//  Imagens: banco local em assets/locais/<id>.png (ver mapImages.js)
// ──────────────────────────────────────────────────────────────

export const JOGADOR_LOCAL = {
  nome: "Você",
  avatar: "🙋",
};

export const AMIGOS = [
  { id: 1, nome: "Ana Silva", avatar: "👩", pontuacao: 1842, nivel: 14 },
  { id: 2, nome: "Bruno Ramos", avatar: "👨", pontuacao: 1430, nivel: 12 },
  { id: 3, nome: "Carla Matos", avatar: "👩‍🦱", pontuacao: 980, nivel: 9 },
  { id: 4, nome: "Diego Costa", avatar: "🧔", pontuacao: 750, nivel: 7 },
  { id: 5, nome: "Elena Rocha", avatar: "👧", pontuacao: 310, nivel: 4 },
];

export const RANKING_MUNDIAL = [
  { id: 1, nome: "Takeshi K.", pais: "🇯🇵", pontuacao: 98450 },
  { id: 2, nome: "Maria Santos", pais: "🇧🇷", pontuacao: 87200 },
  { id: 3, nome: "Lars Nielsen", pais: "🇩🇰", pontuacao: 76800 },
  { id: 4, nome: "Priya Patel", pais: "🇮🇳", pontuacao: 65300 },
  { id: 5, nome: "Carlos Ruiz", pais: "🇲🇽", pontuacao: 59700 },
  { id: 6, nome: "Amara Diallo", pais: "🇸🇳", pontuacao: 52100 },
  { id: 7, nome: "Jake Morrison", pais: "🇺🇸", pontuacao: 44900 },
  { id: 8, nome: "Yuki Tanaka", pais: "🇯🇵", pontuacao: 38600 },
  { id: 9, nome: "Ivan Petrov", pais: "🇷🇺", pontuacao: 31200 },
  { id: 10, nome: "Sofia Lemos", pais: "🇵🇹", pontuacao: 24700 },
];

export const REGISTROS_INICIAIS = [
  {
    id: 1,
    nome: "Lucas",
    horario: "14:32",
    categoria: "Exploração",
    status: "conectado",
  },
  {
    id: 2,
    nome: "Marina",
    horario: "14:45",
    categoria: "Missão urbana",
    status: "conectado",
  },
  {
    id: 3,
    nome: "Rafael",
    horario: "15:10",
    categoria: "Ranking",
    status: "desconectado",
  },
  {
    id: 4,
    nome: "Camila",
    horario: "15:28",
    categoria: "Desafio",
    status: "aguardando",
  },
  {
    id: 5,
    nome: "Pedro",
    horario: "15:47",
    categoria: "Exploração",
    status: "conectado",
  },
];

export const REGIAO_INICIAL = {
  latitude: -23.5505,
  longitude: -46.6333,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

/**
 * Locais reais do centro de SP.
 * A foto vem do banco local (assets/locais/<id>.png) via mapImages.js.
 */
export const LOCAIS_REAIS = [
  {
    id: "catedral-se",
    titulo: "Catedral da Sé",
    descricao: "Catedral Metropolitana · Centro histórico",
    tipo: "Patrimônio",
    cor: "#8E44AD",
    coordinate: { latitude: -23.5513, longitude: -46.6344 },
  },
  {
    id: "praca-se",
    titulo: "Praça da Sé",
    descricao: "Marco zero da cidade de São Paulo",
    tipo: "Lazer",
    cor: "#2ECC71",
    coordinate: { latitude: -23.5504, longitude: -46.633 },
  },
  {
    id: "mercado-municipal",
    titulo: "Mercado Municipal",
    descricao: "Mercadão · Gastronomia e comércio",
    tipo: "Comércio",
    cor: "#D35400",
    coordinate: { latitude: -23.5417, longitude: -46.6295 },
  },
  {
    id: "estacao-luz",
    titulo: "Estação da Luz",
    descricao: "Estação histórica · Trem e metrô",
    tipo: "Transporte",
    cor: "#2980B9",
    coordinate: { latitude: -23.5351, longitude: -46.6342 },
  },
  {
    id: "mosteiro-bento",
    titulo: "Mosteiro de São Bento",
    descricao: "Mosteiro beneditino · Missas e padaria",
    tipo: "Patrimônio",
    cor: "#7D3C98",
    coordinate: { latitude: -23.5436, longitude: -46.6342 },
  },
  {
    id: "copan",
    titulo: "Edifício Copan",
    descricao: "Ícone modernista de Oscar Niemeyer",
    tipo: "Patrimônio",
    cor: "#5D6D7E",
    coordinate: { latitude: -23.5465, longitude: -46.6516 },
  },
  {
    id: "anhangabau",
    titulo: "Vale do Anhangabaú",
    descricao: "Espaço público · Eventos e cultura",
    tipo: "Lazer",
    cor: "#27AE60",
    coordinate: { latitude: -23.5475, longitude: -46.637 },
  },
  {
    id: "teatro-municipal",
    titulo: "Teatro Municipal",
    descricao: "Ópera e espetáculos · Centro cultural",
    tipo: "Cultura",
    cor: "#C0392B",
    coordinate: { latitude: -23.5454, longitude: -46.6388 },
  },
  {
    id: "pinacoteca",
    titulo: "Pinacoteca",
    descricao: "Museu de arte · Exposições permanentes",
    tipo: "Cultura",
    cor: "#16A085",
    coordinate: { latitude: -23.5344, longitude: -46.6336 },
  },
  {
    id: "parque-luz",
    titulo: "Jardim da Luz",
    descricao: "Parque histórico · Esculturas e área verde",
    tipo: "Lazer",
    cor: "#1E8449",
    coordinate: { latitude: -23.5333, longitude: -46.634 },
  },
  {
    id: "patio-colegio",
    titulo: "Pátio do Colégio",
    descricao: "Marco da fundação de São Paulo · 1554",
    tipo: "Patrimônio",
    cor: "#AF601A",
    coordinate: { latitude: -23.5499, longitude: -46.6309 },
  },
  {
    id: "estacao-se",
    titulo: "Estação Sé (Metrô)",
    descricao: "Estação de integração · Linhas 1 e 3",
    tipo: "Transporte",
    cor: "#1A5276",
    coordinate: { latitude: -23.5507, longitude: -46.6333 },
  },
  {
    id: "biblioteca-mario",
    titulo: "Biblioteca Mário de Andrade",
    descricao: "Principal biblioteca pública de São Paulo",
    tipo: "Educação",
    cor: "#1ABC9C",
    coordinate: { latitude: -23.5476, longitude: -46.642 },
  },
  {
    id: "viaduto-cha",
    titulo: "Viaduto do Chá",
    descricao: "Viaduto histórico sobre o Anhangabaú",
    tipo: "Patrimônio",
    cor: "#B7950B",
    coordinate: { latitude: -23.546, longitude: -46.638 },
  },
];

function distanciaMetros(a, b) {
  const dLat = (a.latitude - b.latitude) * 111000;
  const dLon =
    (a.longitude - b.longitude) *
    111000 *
    Math.cos((a.latitude * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLon * dLon);
}

export function gerarPontosProximos(latitude, longitude, quantidade = 14) {
  const origem = { latitude, longitude };
  return [...LOCAIS_REAIS]
    .map((local) => ({
      ...local,
      _dist: distanciaMetros(origem, local.coordinate),
    }))
    .sort((a, b) => a._dist - b._dist)
    .slice(0, Math.min(quantidade, LOCAIS_REAIS.length))
    .map(({ _dist, ...local }) => ({ ...local }));
}

export const PONTOS_MAPA = gerarPontosProximos(
  REGIAO_INICIAL.latitude,
  REGIAO_INICIAL.longitude,
  LOCAIS_REAIS.length,
);
