/**
 * Cliente de sessão multi-usuário.
 * Fonte da verdade: servidor em memória (server/session-server.js).
 * Login obrigatório → pontuação isolada por userId/aparelho.
 */

import { REGISTROS_INICIAIS } from "./dados";

const API_BASE =
  (typeof process !== "undefined" && process.env.EXPO_PUBLIC_SESSION_API) ||
  "http://127.0.0.1:8787";

const STORAGE_KEY = "tcc_usuario_sessao_v1";

function estadoLocalPadrao() {
  return {
    userId: null,
    nome: null,
    pontosExploracao: 0,
    locaisVisitados: [],
    registros: REGISTROS_INICIAIS.map((r) => ({ ...r })),
    eventos: [],
  };
}

let cache = estadoLocalPadrao();
let servidorOnline = false;
const listeners = new Set();

function storageGet() {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function storageSet(obj) {
  try {
    if (typeof localStorage === "undefined") return;
    if (obj) localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage indisponível */
  }
}

function emitir() {
  const snap = obterSessao();
  listeners.forEach((cb) => {
    try {
      cb(snap);
    } catch {
      /* listener isolado */
    }
  });
}

function aplicarSnapshot(data) {
  if (!data || typeof data !== "object") return;
  cache = {
    userId: data.userId ?? cache.userId,
    nome: data.nome ?? cache.nome,
    pontosExploracao: Number(data.pontosExploracao) || 0,
    locaisVisitados: Array.isArray(data.locaisVisitados)
      ? [...data.locaisVisitados]
      : [],
    registros: Array.isArray(data.registros)
      ? data.registros.map((r) => ({ ...r }))
      : [],
    eventos: Array.isArray(data.eventos)
      ? data.eventos.map((e) => ({ ...e }))
      : [],
  };
  if (cache.userId) {
    storageSet({ userId: cache.userId, nome: cache.nome });
  }
  servidorOnline = true;
  emitir();
}

async function request(path, options = {}) {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (cache.userId) headers["X-User-Id"] = String(cache.userId);

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let payload = {};
    try {
      payload = await res.json();
    } catch {
      /* corpo não-JSON */
    }
    const err = new Error(
      payload.mensagem || payload.erro || `HTTP ${res.status}`,
    );
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  if (res.status === 204) return {};
  return res.json();
}

export function obterSessao() {
  return {
    userId: cache.userId,
    nome: cache.nome,
    logado: !!cache.userId,
    pontosExploracao: cache.pontosExploracao,
    locaisVisitados: [...cache.locaisVisitados],
    registros: cache.registros.map((r) => ({ ...r })),
    eventos: cache.eventos.map((e) => ({ ...e })),
    servidorOnline,
    apiBase: API_BASE,
  };
}

export function estaLogado() {
  return !!cache.userId;
}

export function obterUsuario() {
  return cache.userId ? { userId: cache.userId, nome: cache.nome } : null;
}

export function servidorEstaOnline() {
  return servidorOnline;
}

/** Login: retoma userId salvo neste aparelho ou cria conta nova no servidor. */
export async function login(nome) {
  const nomeLimpo = String(nome || "").trim();
  if (!nomeLimpo) throw new Error("Informe um nome de jogador.");

  const salvo = storageGet();
  const body = { nome: nomeLimpo };
  const idExistente = cache.userId || salvo?.userId;
  if (idExistente) body.userId = idExistente;

  try {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
    aplicarSnapshot(data);
    return obterSessao();
  } catch {
    const userId =
      idExistente ||
      `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    cache = { ...estadoLocalPadrao(), userId, nome: nomeLimpo };
    storageSet({ userId, nome: nomeLimpo });
    servidorOnline = false;
    emitir();
    return obterSessao();
  }
}

export async function logout() {
  storageSet(null);
  cache = estadoLocalPadrao();
  servidorOnline = false;
  emitir();
}

export async function sincronizarSessao() {
  if (!cache.userId) {
    const salvo = storageGet();
    if (salvo?.userId) {
      cache.userId = salvo.userId;
      cache.nome = salvo.nome || null;
    }
  }
  if (!cache.userId) {
    emitir();
    return obterSessao();
  }
  try {
    const data = await request("/session");
    aplicarSnapshot(data);
    return obterSessao();
  } catch (e) {
    if (e.status === 401) {
      storageSet(null);
      cache = estadoLocalPadrao();
    }
    servidorOnline = false;
    emitir();
    return obterSessao();
  }
}

export async function reiniciarSessao() {
  if (!cache.userId) return obterSessao();
  try {
    const data = await request("/session/reset", {
      method: "POST",
      body: "{}",
    });
    aplicarSnapshot(data);
  } catch {
    const { userId, nome } = cache;
    cache = { ...estadoLocalPadrao(), userId, nome };
    emitir();
  }
  return obterSessao();
}

export function obterPontuacao() {
  return cache.pontosExploracao;
}

export function obterLocaisVisitados() {
  return [...cache.locaisVisitados];
}

export async function registrarVisita(localId, pontos) {
  if (!cache.userId) return false;
  const id = String(localId);
  if (cache.locaisVisitados.includes(id)) return false;

  try {
    const data = await request("/session/visita", {
      method: "POST",
      body: JSON.stringify({ localId: id, pontos: Number(pontos) || 0 }),
    });
    aplicarSnapshot(data);
    return !!data.ok;
  } catch {
    if (cache.locaisVisitados.includes(id)) return false;
    cache.locaisVisitados.push(id);
    cache.pontosExploracao += Number(pontos) || 0;
    emitir();
    return true;
  }
}

export function obterRegistros() {
  return cache.registros.map((r) => ({ ...r }));
}

export async function adicionarRegistro(registro) {
  if (!cache.userId) throw new Error("Faça login primeiro.");
  try {
    const data = await request("/session/registros", {
      method: "POST",
      body: JSON.stringify(registro),
    });
    aplicarSnapshot(data);
    return data.registro;
  } catch {
    const novo = {
      id: registro.id ?? Date.now(),
      nome: registro.nome,
      horario: registro.horario,
      categoria: registro.categoria || "Exploração",
      status: registro.status || "aguardando",
    };
    cache.registros = [...cache.registros, novo];
    emitir();
    return novo;
  }
}

export async function atualizarRegistro(id, patch) {
  if (!cache.userId) return null;
  try {
    const data = await request(`/session/registros/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    aplicarSnapshot(data);
    return data.registro;
  } catch {
    let atualizado = null;
    cache.registros = cache.registros.map((r) => {
      if (String(r.id) !== String(id)) return r;
      atualizado = { ...r, ...patch };
      return atualizado;
    });
    emitir();
    return atualizado;
  }
}

export function inscreverSessao(callback) {
  listeners.add(callback);
  callback(obterSessao());
  sincronizarSessao().catch(() => {});
  return () => listeners.delete(callback);
}

const salvoInicial = storageGet();
if (salvoInicial?.userId) {
  cache.userId = salvoInicial.userId;
  cache.nome = salvoInicial.nome || null;
  sincronizarSessao().catch(() => {});
}
