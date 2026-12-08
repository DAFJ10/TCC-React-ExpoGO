/**
 * Banco local de imagens dos pontos de interesse.
 * SEM API (Wikipedia, Wikimedia, Unsplash, proxy, etc.).
 *
 * Coloque os JPGs em: assets/locais/<id>.jpg
 * Ex.: assets/locais/catedral-se.jpg
 *
 * Troque os arquivos gerados pelos oficiais quando tiver fotos reais.
 */

// require() precisa de caminho estático — um por arquivo
const IMAGENS_POR_ID = {
  "catedral-se": require("../../assets/locais/catedral-se.jpg"),
  "praca-se": require("../../assets/locais/praca-se.jpg"),
  "mercado-municipal": require("../../assets/locais/mercado-municipal.jpg"),
  "estacao-luz": require("../../assets/locais/estacao-luz.jpg"),
  "mosteiro-bento": require("../../assets/locais/mosteiro-bento.jpg"),
  copan: require("../../assets/locais/copan.jpg"),
  anhangabau: require("../../assets/locais/anhangabau.jpg"),
  "teatro-municipal": require("../../assets/locais/teatro-municipal.jpg"),
  pinacoteca: require("../../assets/locais/pinacoteca.jpg"),
  "parque-luz": require("../../assets/locais/parque-luz.jpg"),
  "patio-colegio": require("../../assets/locais/patio-colegio.jpg"),
  "estacao-se": require("../../assets/locais/estacao-se.jpg"),
  "biblioteca-mario": require("../../assets/locais/biblioteca-mario.jpg"),
  "viaduto-cha": require("../../assets/locais/viaduto-cha.jpg"),
};

const IMAGEM_PADRAO = require("../../assets/locais/default.png");

/**
 * Retorna o source local para <Image source={...} />.
 * @param {string} id - id do ponto em dados.js
 */
export function obterImagemLocal(id) {
  if (id && IMAGENS_POR_ID[id]) return IMAGENS_POR_ID[id];
  return IMAGEM_PADRAO;
}

/**
 * Anexa source local a cada ponto (síncrono, sem rede).
 */
export function anexarImagensLocais(pontos) {
  if (!Array.isArray(pontos)) return [];
  return pontos.map((ponto) => ({
    ...ponto,
    imagemLocal: obterImagemLocal(ponto.id),
  }));
}

// Compatibilidade com imports antigos da tela (não usam mais API)
export function enriquecerPontosComImagens(pontos) {
  return Promise.resolve(anexarImagensLocais(pontos));
}

export function montarUrlsImagem() {
  return { imagem: null, imagemAlt: null, imagemFallback: null };
}

export function urlImagemSegura() {
  return null;
}

export function urlImagemDoLocal() {
  return null;
}

export const FALLBACK_GLOBAL = null;
