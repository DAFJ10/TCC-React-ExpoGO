/**
 * Fachada de pontuação — sessão no servidor (via sessionDb).
 */
import {
  inscreverSessao,
  obterLocaisVisitados as obterLocaisSessao,
  obterPontuacao,
  registrarVisita as registrarVisitaSessao,
} from "./sessionDb";

export function obterPontuacaoExploracao() {
  return obterPontuacao();
}

export function obterLocaisVisitados() {
  return obterLocaisSessao();
}

export function inscreverPontuacao(callback) {
  return inscreverSessao((snap) => {
    callback({
      pontos: snap.pontosExploracao,
      locais: snap.locaisVisitados,
    });
  });
}

/** Pode ser async; chamadores podem não await (fire-and-forget ok). */
export function registrarVisita(local, pontos) {
  return registrarVisitaSessao(local, pontos);
}
