const socket = io("/", { path: "/real-time" });

const api = (path, options = {}) =>
  fetch(`http://localhost:5050${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  }).then((r) => r.json());

const name1 = document.getElementById("name-1");
const name2 = document.getElementById("name-2");
const join1 = document.getElementById("join-1");
const join2 = document.getElementById("join-2");
const statusP = document.getElementById("status");


const buttons = Array.from(document.querySelectorAll("button[data-choice]"));

join1.onclick = async () => {
  const res = await api(`/join`, {
    method: "POST",
    body: JSON.stringify({ name: name1.value || "Jugador 1" }),
  });
  if (res.error) statusP.textContent = res.error;
};

join2.onclick = async () => {
  const res = await api(`/join`, {
    method: "POST",
    body: JSON.stringify({ name: name2.value || "Jugador 2" }),
  });
  if (res.error) statusP.textContent = res.error;
};

buttons.forEach((b) =>
  b.addEventListener("click", async (e) => {
    const playerId = e.currentTarget.getAttribute("data-player");
    const choice = e.currentTarget.getAttribute("data-choice");
    const res = await api(`/choose`, {
      method: "POST",
      body: JSON.stringify({ playerId, choice }),
    });
    if (res.error) statusP.textContent = res.error;
  })
);


function render(state) {
  const p1Joined = Boolean(state.players["1"]);
  const p2Joined = Boolean(state.players["2"]);
  join1.disabled = p1Joined;
  join2.disabled = p2Joined;

  buttons.forEach((b) => {
    const pid = b.getAttribute("data-player");
    const joined = pid === "1" ? p1Joined : p2Joined;
    const alreadyChose = Boolean(state.choices[pid]);
    b.disabled = !joined || alreadyChose;
  });

  const choice1 = state.phase === "revealed" ? (state.choices["1"] || "?") : (state.choices["1"] ? "✅" : "?");
  const choice2 = state.phase === "revealed" ? (state.choices["2"] || "?") : (state.choices["2"] ? "✅" : "?");
  statusP.textContent = `Ronda ${state.round} (${state.phase}) | Elecciones: J1=${choice1} / J2=${choice2} | Marcador J1 ${state.scores["1"]} - J2 ${state.scores["2"]} ${state.lastResult.detail ? `| ${state.lastResult.detail}` : ""}`;
}

socket.on("state", render);

api(`/state`).then(render);
