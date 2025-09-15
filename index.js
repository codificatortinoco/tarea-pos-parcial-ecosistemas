const express = require("express");
const path = require("path");
const { Server } = require("socket.io");
const { createServer } = require("http");

const app = express();

const httpServer = createServer(app);

const io = new Server(httpServer, {
  path: "/real-time",
  cors: {
    origin: "*",
  },
});

app.use(express.json());
app.use("/app1", express.static(path.join(__dirname, "app1")));
app.use("/app2", express.static(path.join(__dirname, "app2")));


const freshGameState = () => ({
  players: {},
  choices: {},
  scores: { "1": 0, "2": 0 },
  round: 1,
  phase: "choosing", 
  lastResult: { winner: null, detail: "" },
});

let game = freshGameState();

function publicState() {
  return game;
}

function broadcastState() {
  io.emit("state", publicState());
}

function winnerFor(a, b) {
  if (a === b) return 0; 
  if (
    (a === "rock" && b === "scissors") ||
    (a === "paper" && b === "rock") ||
    (a === "scissors" && b === "paper")
  )
    return 1;
  return 2;
}

app.get("/health", (_req, res) => res.send({ ok: true }));



app.get("/state", (_req, res) => {
  res.send(publicState());
});

app.post("/join", (req, res) => {
  const name = (req.body?.name || "").toString().trim();
  if (!name) return res.status(400).send({ error: "name requerido" });

  const currentIds = Object.keys(game.players);
  if (currentIds.length >= 2) {
    return res.status(409).send({ error: "Juego lleno (2 jugadores)" });
  }

  const id = currentIds.includes("1") ? "2" : "1";
  game.players[id] = { id, name };

  if (game.scores[id] == null) game.scores[id] = 0;

  broadcastState();
  res.send({ id, name });
});

app.post("/choose", (req, res) => {
  const { playerId, choice } = req.body || {};
  if (!game.players[playerId])
    return res.status(400).send({ error: "Jugador inválido" });
  const normalized = (choice || "").toString().toLowerCase();
  if (!["rock", "paper", "scissors"].includes(normalized))
    return res.status(400).send({ error: "Elección inválida" });

  game.choices[playerId] = normalized;

  broadcastState();
  res.send(publicState());
});

app.post("/admin/finish-round", (_req, res) => {
  if (game.phase !== "choosing") {
    return res.status(400).send({ error: "La ronda ya fue finalizada" });
  }
  if (!game.choices["1"] || !game.choices["2"]) {
    game.lastResult = { winner: null, detail: "Faltan elecciones" };
  } else {
    const w = winnerFor(game.choices["1"], game.choices["2"]);
    if (w === 0) {
      game.lastResult = { winner: "tie", detail: "Empate" };
    } else if (w === 1) {
      game.scores["1"] += 1;
      game.lastResult = { winner: "1", detail: "Jugador 1 gana la ronda" };
    } else {
      game.scores["2"] += 1;
      game.lastResult = { winner: "2", detail: "Jugador 2 gana la ronda" };
    }
  }
  game.phase = "revealed";
  broadcastState();
  res.send(publicState());
});

app.post("/admin/next-round", (_req, res) => {
  game.choices = {};
  game.lastResult = { winner: null, detail: "" };
  game.phase = "choosing";
  game.round += 1;
  broadcastState();
  res.send(publicState());
});

app.post("/reset", (_req, res) => {
  game = freshGameState();
  broadcastState();
  res.send(publicState());
});

httpServer.listen(5050, () =>
  console.log(`Server running at http://localhost:${5050}`)
);
