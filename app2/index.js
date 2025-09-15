const socket = io("/", { path: "/real-time" });

const api = (path, options = {}) =>
  fetch(`http://localhost:5050${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  }).then((r) => r.json());

const p1Name = document.getElementById("p1-name");
const p2Name = document.getElementById("p2-name");
const p1Score = document.getElementById("p1-score");
const p2Score = document.getElementById("p2-score");
const p1Choice = document.getElementById("p1-choice");
const p2Choice = document.getElementById("p2-choice");
const roundP = document.getElementById("round");
const resultP = document.getElementById("result");
const nextBtn = document.getElementById("next-round");
const finishBtn = document.getElementById("finish-round");
const resetBtn = document.getElementById("reset");

const emoji = {
  rock: "🪨",
  paper: "📄",
  scissors: "✂️",
};

function render(state) {
  p1Name.textContent = state.players["1"]?.name || "Jugador 1";
  p2Name.textContent = state.players["2"]?.name || "Jugador 2";
  p1Score.textContent = state.scores["1"] || 0;
  p2Score.textContent = state.scores["2"] || 0;
  p1Choice.textContent = emoji[state.choices["1"]] || "❔";
  p2Choice.textContent = emoji[state.choices["2"]] || "❔";
  roundP.textContent = `Ronda ${state.round}`;
  resultP.textContent = state.lastResult.detail || "";
}

socket.on("state", render);

finishBtn.onclick = async () => {
  await api(`/admin/finish-round`, { method: "POST" });
};
nextBtn.onclick = async () => {
  await api(`/admin/next-round`, { method: "POST" });
};
resetBtn.onclick = async () => {
  await api(`/reset`, { method: "POST" });
};


api(`/state`).then(render);
