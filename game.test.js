const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const { GameEngine, intersects, attachPointerControl } = require("./game.js");

test("pointer controls handle simultaneous touches and cancellation", () => {
  const handlers = {};
  const captured = [];
  const button = {
    addEventListener(name, callback) { handlers[name] = callback; },
    setPointerCapture(id) { captured.push(id); }
  };
  const active = new Set();
  attachPointerControl(button, active);
  handlers.pointerdown({ pointerId: 1, preventDefault() {} });
  handlers.pointerdown({ pointerId: 2, preventDefault() {} });
  assert.deepEqual(captured, [1, 2]);
  handlers.pointerup({ pointerId: 1 });
  assert.equal(active.has(2), true);
  handlers.pointercancel({ pointerId: 2 });
  assert.equal(active.size, 0);
  attachPointerControl(null, active);
});

test("browser controls keep pause, keyboard and touch in sync", () => {
  const positions = [];
  const messages = [];
  const context = {
    clearRect() {}, fillRect() {}, beginPath() {}, closePath() {}, fill() {}, lineTo() {}, fillText(message) { messages.push(message); },
    moveTo(x) { positions.push(x); }
  };
  const buttons = {};
  for (const name of ["left", "right", "shoot", "pause", "restart"]) {
    buttons[`control-${name}`] = {
      handlers: {},
      attributes: {},
      addEventListener(event, callback) { this.handlers[event] = callback; },
      setAttribute(name, value) { this.attributes[name] = value; },
      setPointerCapture() {}
    };
  }
  const canvas = { width: 600, height: 400, getContext: () => context };
  let statusText = "";
  let announcements = 0;
  const status = {
    get textContent() { return statusText; },
    set textContent(value) { statusText = value; announcements++; }
  };
  const visibility = {};
  const document = {
    hidden: false,
    getElementById: id => id === "gameCanvas" ? canvas : id === "game-status" ? status : buttons[id],
    addEventListener(event, callback) { visibility[event] = callback; }
  };
  const frames = [];
  const handlers = {};
  const window = {
    addEventListener(name, callback) { handlers[name] = callback; },
    requestAnimationFrame: callback => frames.push(callback)
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "game.js"), "utf8"), { window, document });
  frames.shift()(1000);
  assert.equal(status.textContent, "Partida em andamento.");
  buttons["control-left"].handlers.pointerdown({ pointerId: 1, preventDefault() {} });
  frames.shift()(1050);
  assert.ok(positions[1] < positions[0]);
  buttons["control-left"].handlers.pointerup({ pointerId: 1 });
  frames.shift()(1100);
  assert.equal(positions[2], positions[1]);
  // Restart must discard inputs already held in the previous round.
  handlers.keydown({ key: "D" });
  buttons["control-right"].handlers.pointerdown({ pointerId: 9, preventDefault() {} });
  buttons["control-restart"].handlers.click();
  handlers.keydown({ key: "D", repeat: true });
  frames.shift()(1150);
  assert.equal(positions[3], positions[0]);

  handlers.keyup({ key: "D" });
  buttons["control-right"].handlers.pointerup({ pointerId: 9 });

  const pause = buttons["control-pause"];
  pause.handlers.click();
  frames.shift()(1200);
  assert.equal(pause.attributes["aria-pressed"], "true");
  assert.ok(messages.includes("PAUSADO"));
  assert.equal(status.textContent, "Partida pausada.");

  handlers.keydown({ key: "P", repeat: true });
  assert.equal(pause.attributes["aria-pressed"], "true");
  handlers.keydown({ key: "p", repeat: false });
  assert.equal(pause.attributes["aria-pressed"], "false");
  assert.equal(status.textContent, "Partida em andamento.");

  handlers.keydown({ key: "A" });
  frames.shift()(1250);
  assert.ok(positions[5] < positions[4]);
  handlers.keyup({ key: "a" });
  frames.shift()(1300);
  assert.equal(positions[6], positions[5]);

  let prevented = false;
  handlers.keydown({
    key: " ",
    target: { closest: () => pause },
    preventDefault() { prevented = true; },
  });
  assert.equal(prevented, false);

  pause.handlers.click();
  assert.equal(pause.attributes["aria-pressed"], "true");
  buttons["control-restart"].handlers.click();
  assert.equal(pause.attributes["aria-pressed"], "false");

  // Holding a direction across a tab change must not resume that movement.
  buttons["control-left"].handlers.pointerdown({ pointerId: 2, preventDefault() {} });
  handlers.keydown({ key: "A" });
  document.hidden = true;
  visibility.visibilitychange?.();
  assert.equal(pause.attributes["aria-pressed"], "true");
  frames.shift()(1350);
  document.hidden = false;
  visibility.visibilitychange?.();
  assert.equal(pause.attributes["aria-pressed"], "true");
  pause.handlers.click();
  frames.shift()(1400);
  assert.equal(positions.at(-1), positions[0]);
  const before = announcements;
  frames.shift()(1450);
  assert.equal(announcements, before);
  for (let timestamp = 1500; timestamp < 301500 && !pause.disabled; timestamp += 50) {
    frames.shift()(timestamp);
  }
  assert.equal(pause.disabled, true);
  assert.equal(status.textContent, "Fim da partida. Use Reiniciar para jogar novamente.");
  buttons["control-restart"].handlers.click();
  assert.equal(pause.disabled, false);
  assert.equal(status.textContent, "Partida em andamento.");
});

test("player stays within the canvas bounds", () => {
  const game = new GameEngine({ random: () => 0.5 });
  game.update(50, { left: true });
  game.player.x = 1;
  game.update(50, { left: true });
  assert.equal(game.player.x, 0);
  game.player.x = 599;
  game.update(50, { right: true });
  assert.equal(game.player.x, 560);
});

test("pause freezes simulation until resumed", () => {
  const game = new GameEngine({ random: () => 0.5 });
  const initialX = game.player.x;
  game.setPaused(true);
  game.update(1000, { right: true, shoot: true });
  assert.equal(game.player.x, initialX);
  assert.equal(game.bullets.length, 0);
  assert.equal(game.paused, true);

  game.togglePaused();
  game.update(16, { right: true });
  assert.ok(game.player.x > initialX);
  assert.equal(game.paused, false);
});

test("shooting creates a bullet and respects cooldown", () => {
  const game = new GameEngine({ random: () => 0.5 });
  game.update(16, { shoot: true });
  game.update(16, { shoot: true });
  assert.equal(game.bullets.length, 1);
  for (let i = 0; i < 5; i++) game.update(50, { shoot: true });
  assert.equal(game.bullets.length, 2);
});

test("enemy waves keep their cadence when frame times do not divide the interval", () => {
  function simulate(frameMs) {
    const game = new GameEngine({ height: 1200, random: () => 0 });
    for (let elapsed = 0; elapsed < 8513; elapsed += frameMs) {
      game.update(Math.min(frameMs, 8513 - elapsed));
    }
    return [game.enemies.length, game.spawnElapsed];
  }

  assert.deepEqual(simulate(16), [10, 13]);
  assert.deepEqual(simulate(50), [10, 13]);
});

test("bullet and enemy collision awards points", () => {
  const game = new GameEngine({ random: () => 0.5 });
  game.bullets.push({ x: 100, y: 100, width: 4, height: 12, speed: 0 });
  game.enemies.push({ x: 99, y: 99, width: 30, height: 22, speed: 0 });
  game.update(16);
  assert.equal(game.score, 10);
  assert.equal(game.enemies.length, 0);
  assert.equal(game.bullets.length, 0);
});

test("missing three enemies ends the game and reset restores state", () => {
  const game = new GameEngine({ random: () => 0.5 });
  game.enemies = [
    { x: 10, y: 401, width: 30, height: 22, speed: 0 },
    { x: 50, y: 401, width: 30, height: 22, speed: 0 },
    { x: 90, y: 401, width: 30, height: 22, speed: 0 }
  ];
  game.update(16);
  assert.equal(game.lives, 0);
  assert.equal(game.gameOver, true);
  game.reset();
  assert.equal(game.lives, 3);
  assert.equal(game.gameOver, false);
  assert.equal(game.score, 0);
});

test("rectangle collision helper detects overlap only", () => {
  assert.equal(intersects({ x: 0, y: 0, width: 10, height: 10 }, { x: 9, y: 9, width: 10, height: 10 }), true);
  assert.equal(intersects({ x: 0, y: 0, width: 10, height: 10 }, { x: 10, y: 10, width: 10, height: 10 }), false);
});

test("enemy collision with player removes enemy and costs one life only", () => {
  const game = new GameEngine({ random: () => 0.5 });
  game.enemies.push({
    x: game.player.x + 5,
    y: game.player.y + 5,
    width: 30,
    height: 22,
    speed: 0
  });

  game.update(16);
  assert.equal(game.lives, 2);
  assert.equal(game.enemies.length, 0);

  game.update(16);
  assert.equal(game.lives, 2);
});

test("player collision ends game at zero lives", () => {
  const game = new GameEngine({ random: () => 0.5 });
  game.lives = 1;
  game.enemies.push({
    x: game.player.x,
    y: game.player.y,
    width: 30,
    height: 22,
    speed: 0
  });

  game.update(16);
  assert.equal(game.lives, 0);
  assert.equal(game.gameOver, true);
  game.update(16);
  assert.equal(game.lives, 0);
});
