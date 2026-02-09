export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createRng(seed = 1) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

export function createInitialState({ gridSize = 20, rng = Math.random } = {}) {
  const mid = Math.floor(gridSize / 2);
  const snake = [
    { x: mid + 1, y: mid },
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
  ];
  return {
    gridSize,
    snake,
    dir: "right",
    nextDir: "right",
    food: placeFood(gridSize, snake, rng),
    score: 0,
    alive: true,
    paused: false,
  };
}

export function setDirection(state, dir) {
  if (!DIRS[dir]) return state;
  if (OPPOSITE[dir] === state.dir && state.snake.length > 1) return state;
  return { ...state, nextDir: dir };
}

export function togglePause(state) {
  return { ...state, paused: !state.paused };
}

export function step(state, rng = Math.random) {
  if (!state.alive || state.paused) return state;

  const dir = state.nextDir;
  const head = state.snake[0];
  const delta = DIRS[dir];
  const next = { x: head.x + delta.x, y: head.y + delta.y };

  if (!inBounds(next, state.gridSize)) {
    return { ...state, dir, alive: false };
  }

  const willGrow = next.x === state.food.x && next.y === state.food.y;
  const body = willGrow ? state.snake : state.snake.slice(0, -1);
  if (isOnSnake(next, body)) {
    return { ...state, dir, alive: false };
  }

  const newSnake = [next, ...state.snake];
  if (!willGrow) newSnake.pop();

  const food = willGrow
    ? placeFood(state.gridSize, newSnake, rng)
    : state.food;

  return {
    ...state,
    dir,
    snake: newSnake,
    food,
    score: state.score + (willGrow ? 1 : 0),
  };
}

export function placeFood(gridSize, snake, rng = Math.random) {
  const empty = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!isOnSnake({ x, y }, snake)) empty.push({ x, y });
    }
  }
  if (empty.length === 0) return { x: -1, y: -1 };
  const idx = Math.floor(rng() * empty.length);
  return empty[idx];
}

export function isOnSnake(cell, snake) {
  return snake.some((segment) => segment.x === cell.x && segment.y === cell.y);
}

export function inBounds(cell, gridSize) {
  return (
    cell.x >= 0 && cell.x < gridSize && cell.y >= 0 && cell.y < gridSize
  );
}
