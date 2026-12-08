/**
 * Servidor de sessão em memória.
 * F5 no cliente NÃO apaga. Ctrl+C neste processo apaga.
 */
const http = require("http");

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

function estadoInicial() {
  return {
    pontosExploracao: 0,
    locaisVisitados: [],
    registros: REGISTROS_PADRAO.map((r) => ({ ...r })),
    eventos: [],
    iniciadaEm: new Date().toISOString(),
  };
}

let sessao = estadoInicial();

function snapshot() {
  return {
    pontosExploracao: sessao.pontosExploracao,
    locaisVisitados: [...sessao.locaisVisitados],
    registros: sessao.registros.map((r) => ({ ...r })),
    eventos: sessao.eventos.slice(-50),
    iniciadaEm: sessao.iniciadaEm,
  };
}

function pushEvento(tipo, detalhe) {
  sessao.eventos.push({ tipo, detalhe, em: new Date().toISOString() });
  if (sessao.eventos.length > 120) sessao.eventos = sessao.eventos.slice(-80);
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
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const path = url.pathname;
  const method = req.method || "GET";

  if (method === "OPTIONS") return send(res, 204, {});

  try {
    if (method === "GET" && path === "/health") {
      return send(res, 200, { ok: true, iniciadaEm: sessao.iniciadaEm });
    }

    if (method === "GET" && path === "/session") {
      return send(res, 200, snapshot());
    }

    if (method === "POST" && path === "/session/reset") {
      sessao = estadoInicial();
      pushEvento("sessao_reiniciada", "reset via API");
      return send(res, 200, snapshot());
    }

    if (method === "POST" && path === "/session/visita") {
      const body = await readBody(req);
      const id = String(body.localId || body.local || "");
      const pontos = Number(body.pontos) || 0;
      if (!id) return send(res, 400, { erro: "localId obrigatório" });
      if (sessao.locaisVisitados.includes(id)) {
        return send(res, 200, {
          ok: false,
          motivo: "ja_visitado",
          ...snapshot(),
        });
      }
      sessao.locaisVisitados.push(id);
      sessao.pontosExploracao += pontos;
      pushEvento("visita", { localId: id, pontos });
      return send(res, 200, { ok: true, ...snapshot() });
    }

    if (method === "POST" && path === "/session/registros") {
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
      sessao.registros.push(novo);
      pushEvento("registro_player", { id: novo.id, nome: novo.nome });
      return send(res, 201, { registro: novo, ...snapshot() });
    }

    if (method === "PATCH" && path.startsWith("/session/registros/")) {
      const idRaw = path.split("/").pop();
      const body = await readBody(req);
      let encontrado = null;
      sessao.registros = sessao.registros.map((r) => {
        if (String(r.id) !== String(idRaw)) return r;
        encontrado = { ...r, ...body, id: r.id };
        return encontrado;
      });
      if (!encontrado)
        return send(res, 404, { erro: "registro não encontrado" });
      pushEvento("registro_atualizado", { id: idRaw, patch: body });
      return send(res, 200, { registro: encontrado, ...snapshot() });
    }

    send(res, 404, { erro: "rota não encontrada" });
  } catch (e) {
    send(res, 500, { erro: String(e.message || e) });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[session-server] http://127.0.0.1:${PORT}`);
  console.log(
    `[session-server] F5 no cliente NÃO apaga. Ctrl+C neste processo SIM.`,
  );
});
