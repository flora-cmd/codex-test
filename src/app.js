import {
  createInitialState,
  createRng,
  setDirection,
  step,
  togglePause,
} from "./game.js";

const board = document.getElementById("board");
const overlay = document.getElementById("overlay");
const scoreEl = document.getElementById("score");
const btnPause = document.getElementById("btn-pause");
const btnRestart = document.getElementById("btn-restart");

const GRID = 20;
const TICK_MS = 140;

let rng = createRng(42);
let state = createInitialState({ gridSize: GRID, rng });

const cells = [];
for (let i = 0; i < GRID * GRID; i += 1) {
  const cell = document.createElement("div");
  cell.className = "cell";
  board.appendChild(cell);
  cells.push(cell);
}

function indexOf({ x, y }) {
  return y * GRID + x;
}

function render() {
  cells.forEach((cell) => {
    cell.classList.remove("snake", "food");
  });

  state.snake.forEach((segment) => {
    const idx = indexOf(segment);
    if (cells[idx]) cells[idx].classList.add("snake");
  });

  if (state.food.x >= 0) {
    const foodIdx = indexOf(state.food);
    if (cells[foodIdx]) cells[foodIdx].classList.add("food");
  }

  scoreEl.textContent = String(state.score);

  if (!state.alive) {
    overlay.textContent = "Game over";
    overlay.classList.add("show");
  } else if (state.paused) {
    overlay.textContent = "Paused";
    overlay.classList.add("show");
  } else {
    overlay.classList.remove("show");
  }

  btnPause.textContent = state.paused ? "Resume" : "Pause";
}

function reset() {
  rng = createRng(42);
  state = createInitialState({ gridSize: GRID, rng });
  render();
}

function handleDirection(dir) {
  state = setDirection(state, dir);
}

const keyMap = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};

window.addEventListener("keydown", (event) => {
  const dir = keyMap[event.key];
  if (dir) {
    event.preventDefault();
    handleDirection(dir);
  } else if (event.key === " ") {
    event.preventDefault();
    state = togglePause(state);
  } else if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    reset();
  }
});

function bindButton(id, dir) {
  const btn = document.getElementById(id);
  btn.addEventListener("click", () => handleDirection(dir));
  btn.addEventListener("touchstart", (event) => {
    event.preventDefault();
    handleDirection(dir);
  });
}

bindButton("btn-up", "up");
bindButton("btn-down", "down");
bindButton("btn-left", "left");
bindButton("btn-right", "right");

btnPause.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

btnRestart.addEventListener("click", () => {
  reset();
});

setInterval(() => {
  state = step(state, rng);
  render();
}, TICK_MS);

render();
