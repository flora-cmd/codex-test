import assert from "node:assert/strict";
import {
  createInitialState,
  createRng,
  inBounds,
  isOnSnake,
  placeFood,
  setDirection,
  step,
} from "../src/game.js";

function clone(state) {
  return JSON.parse(JSON.stringify(state));
}

(function testMovement() {
  const rng = createRng(1);
  let state = createInitialState({ gridSize: 10, rng });
  const before = clone(state);
  state = step(state, rng);
  assert.equal(state.snake[0].x, before.snake[0].x + 1);
  assert.equal(state.snake[0].y, before.snake[0].y);
})();

(function testNoReverse() {
  const rng = createRng(1);
  let state = createInitialState({ gridSize: 10, rng });
  state = setDirection(state, "left");
  state = step(state, rng);
  assert.equal(state.dir, "right");
})();

(function testFoodGrowth() {
  const rng = createRng(1);
  let state = createInitialState({ gridSize: 6, rng });
  const head = state.snake[0];
  state = { ...state, food: { x: head.x + 1, y: head.y } };
  state = step(state, rng);
  assert.equal(state.score, 1);
  assert.equal(state.snake.length, 4);
})();

(function testCollision() {
  const rng = createRng(1);
  let state = createInitialState({ gridSize: 4, rng });
  state = { ...state, snake: [{ x: 0, y: 0 }] };
  state = setDirection(state, "left");
  state = step(state, rng);
  assert.equal(state.alive, false);
})();

(function testFoodPlacement() {
  const rng = createRng(123);
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];
  const food = placeFood(3, snake, rng);
  assert.ok(inBounds(food, 3));
  assert.equal(isOnSnake(food, snake), false);
})();

console.log("All snake tests passed.");
