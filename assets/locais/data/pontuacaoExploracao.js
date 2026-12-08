// Pontuação compartilhada entre Mapa e Placar (em memória durante a sessão).
let pontosExploracao = 0;
const locaisVisitados = new Set();
const listeners = new Set();

export function obterPontuacaoExploracao() {
  return pontosExploracao;
}

export function obterLocaisVisitados() {
  return [...locaisVisitados];
}

export function inscreverPontuacao(callback) {
  listeners.add(callback);
  callback({ pontos: pontosExploracao, locais: [...locaisVisitados] });
  return () => listeners.delete(callback);
}

export function registrarVisita(local, pontos) {
  const id = String(local);
  if (locaisVisitados.has(id)) return false;
  locaisVisitados.add(id);
  pontosExploracao += pontos;
  const estado = {
    pontos: pontosExploracao,
    locais: [...locaisVisitados],
    local: id,
    ganho: pontos,
  };
  listeners.forEach((callback) => callback(estado));
  return true;
}
