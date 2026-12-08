/**
 * Servidor de sessão MULTI-USUÁRIO (memória).
 *
 * Cada cliente (celular / PC) faz login e recebe um userId.
 * Pontuação e registros NÃO são compartilhados entre usuários.
 *
 * F5 no cliente: reenvia o mesmo userId → recupera a sessão daquele usuário.
 * Ctrl+C no servidor: apaga tudo; todos voltam do zero no próximo login.
 */

const http = require("http");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 8787;

const REGISTROS_PADRAO = [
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

/** @type {Map<string, object>} */
const usuarios = new Map();

function estadoInicialUsuario(nome) {
  return {
    userId: null,
    nome: nome || "Jogador",
    pontosExploracao: 0,
    locaisVisitados: [],
    registros: REGISTROS_PADRAO.map((r) => ({ ...r })),
    eventos: [],
    criadaEm: new Date().toISOString(),
  };
}

function snapshot(u) {
  return {
    userId: u.userId,
    nome: u.nome,
    pontosExploracao: u.pontosExploracao,
    locaisVisitados: [...u.locaisVisitados],
    registros: u.registros.map((r) => ({ ...r })),
    eventos: u.eventos.slice(-40),
    criadaEm: u.criadaEm,
  };
}

function pushEvento(u, tipo, detalhe) {
  u.eventos.push({ tipo, detalhe, em: new Date().toISOString() });
  if (u.eventos.length > 100) u.eventos = u.eventos.slice(-80);
}

function getUserId(req, url) {
  return (
    req.headers["x-user-id"] ||
    url.searchParams.get("userId") ||
    ""
  ).trim();
}

function requireUser(req, url, res) {
  const userId = getUserId(req, url);
  if (!userId || !usuarios.has(userId)) {
    send(res, 401, {
      erro: "login_obrigatorio",
      mensagem: "Faça login na tela de Atendimento (conta) antes de continuar.",
    });
    return null;
  }
  return usuarios.get(userId);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-User-Id",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.15.159:${PORT}`);
  const path = url.pathname;
  const method = req.method || "GET";

  if (method === "OPTIONS") return send(res, 204, {});

  try {
    if (method === "GET" && path === "/health") {
      return send(res, 200, {
        ok: true,
        usuariosAtivos: usuarios.size,
      });
    }

    /**
     * Login / criar conta de sessão
     * body: { nome, userId? }
     * - se userId existir no mapa → retoma sessão
     * - senão cria novo userId (mesmo nome em outro aparelho = outra conta)
     */
    if (method === "POST" && path === "/auth/login") {
      const body = await readBody(req);
      const nome = String(body.nome || "").trim();
      if (!nome) return send(res, 400, { erro: "nome obrigatório" });

      let userId = String(body.userId || "").trim();
      if (userId && usuarios.has(userId)) {
        const u = usuarios.get(userId);
        u.nome = nome;
        pushEvento(u, "login", { nome });
        return send(res, 200, { ...snapshot(u), retomou: true });
      }

      userId = `u_${crypto.randomBytes(8).toString("hex")}`;
      const u = estadoInicialUsuario(nome);
      u.userId = userId;
      usuarios.set(userId, u);
      pushEvento(u, "conta_criada", { nome });
      return send(res, 201, { ...snapshot(u), retomou: false });
    }

    if (method === "POST" && path === "/auth/logout") {
      // só o cliente esquece o id; servidor mantém a sessão até desligar
      return send(res, 200, { ok: true });
    }

    if (method === "GET" && path === "/session") {
      const u = requireUser(req, url, res);
      if (!u) return;
      return send(res, 200, snapshot(u));
    }

    if (method === "POST" && path === "/session/reset") {
      const u = requireUser(req, url, res);
      if (!u) return;
      const nome = u.nome;
      const userId = u.userId;
      const novo = estadoInicialUsuario(nome);
      novo.userId = userId;
      usuarios.set(userId, novo);
      pushEvento(novo, "sessao_reiniciada", "reset via API");
      return send(res, 200, snapshot(novo));
    }

    if (method === "POST" && path === "/session/visita") {
      const u = requireUser(req, url, res);
      if (!u) return;
      const body = await readBody(req);
      const id = String(body.localId || body.local || "");
      const pontos = Number(body.pontos) || 0;
      if (!id) return send(res, 400, { erro: "localId obrigatório" });
      if (u.locaisVisitados.includes(id)) {
        return send(res, 200, {
          ok: false,
          motivo: "ja_visitado",
          ...snapshot(u),
        });
      }
      u.locaisVisitados.push(id);
      u.pontosExploracao += pontos;
      pushEvento(u, "visita", { localId: id, pontos });
      return send(res, 200, { ok: true, ...snapshot(u) });
    }

    if (method === "POST" && path === "/session/registros") {
      const u = requireUser(req, url, res);
      if (!u) return;
      const body = await readBody(req);
      if (!body.nome || !String(body.nome).trim()) {
        return send(res, 400, { erro: "nome obrigatório" });
      }
      const novo = {
        id: body.id ?? Date.now(),
        nome: String(body.nome).trim(),
        horario:
          body.horario ||
          new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }),
        categoria: body.categoria || "Exploração",
        status: body.status || "aguardando",
      };
      u.registros.push(novo);
      pushEvento(u, "registro_player", { id: novo.id, nome: novo.nome });
      return send(res, 201, { registro: novo, ...snapshot(u) });
    }

    if (method === "PATCH" && path.startsWith("/session/registros/")) {
      const u = requireUser(req, url, res);
      if (!u) return;
      const idRaw = path.split("/").pop();
      const body = await readBody(req);
      let encontrado = null;
      u.registros = u.registros.map((r) => {
        if (String(r.id) !== String(idRaw)) return r;
        encontrado = { ...r, ...body, id: r.id };
        return encontrado;
      });
      if (!encontrado)
        return send(res, 404, { erro: "registro não encontrado" });
      pushEvento(u, "registro_atualizado", { id: idRaw, patch: body });
      return send(res, 200, { registro: encontrado, ...snapshot(u) });
    }

    send(res, 404, { erro: "rota não encontrada" });
  } catch (e) {
    send(res, 500, { erro: String(e.message || e) });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[session-server] http://127.0.0.1:${PORT}`);
  console.log(`[session-server] multi-usuário: cada login isola pontuação`);
  console.log(
    `[session-server] F5 no cliente mantém dados se enviar o mesmo userId`,
  );
});
