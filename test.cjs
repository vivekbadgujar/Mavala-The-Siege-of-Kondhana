// Node smoke test. Run node test.cjs from the project root.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const THREE = require("./three.min.js");
global.matchMedia = () => ({ matches: process.env.TOUCH === "1" });
const window = global,
  elements = {},
  listeners = {},
  document = {
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    getElementById: (id) =>
      (elements[id] ??= {
        style: {},
        hidden: true,
        classList: { toggle() {}, remove() {} },
      }),
    createElement: () => ({ getContext: () => ({ fillRect() {} }) }),
  };
const innerWidth = 1280,
  innerHeight = 720,
  devicePixelRatio = 1,
  requestAnimationFrame = () => {};
let saved = 0;
const localStorage = {
  removeItem() {
    saved = 0;
  },
  getItem() {
    return saved;
  },
  setItem(k, v) {
    saved = v;
  },
};
THREE.WebGLRenderer = class {
  shadowMap = {};
  setPixelRatio() {}
  setSize() {}
  render() {}
};
THREE.TextureLoader.prototype.load = () => new THREE.Texture();
function run() {
  start();
  skip();
  document.pointerLockElement = canvas;
  listeners.pointerlockchange();
  listeners.mousemove({
    movementX: -450,
    movementY: -340,
    clientX: 450,
    clientY: 340,
  });
  assert.equal(mouse.yaw, 0);
  listeners.mousemove({ movementX: 64, movementY: 20 });
  assert.ok(mouse.yaw > 0 && mouse.pitch > 0);
  keys.add("KeyW");
  walk(0.05);
  assert.ok(p.x > 0);
  press("KeyR");
  assert.equal(mouse.yaw, 0);
  fight(watch, 2);
  const down = (button) => canvas.onmousedown({ button, preventDefault() {} });
  down(2);
  assert.ok(guarding() && guard > 0);
  listeners.mouseup({ button: 2, buttons: 0 });
  assert.ok(!guarding());
  down(0);
  combat(0.016);
  assert.ok(attack > 0 && mouse.left);
  document.pointerLockElement = null;
  listeners.pointerlockchange();
  assert.ok(!mouse.left && !mouse.right);
  console.log("Mouse orbit, movement, guard, strike and unlock passed");
  for (const hz of [30, 60, 120]) {
    const tick = (n = 1) => {
      for (let i = 0; i < n; i++) frame(1 / hz);
    };
    function go(x, z) {
      for (let i = 0; i < hz * 15 && hypot(x - p.x, z - p.z) > 0.45; i++) {
        stick.set(x - p.x, 0, z - p.z).normalize();
        tick();
      }
      clear();
      assert.ok(
        hypot(x - p.x, z - p.z) < 0.55,
        JSON.stringify([x, z, p, phase]),
      );
    }
    function duel(next) {
      for (let i = 0; i < hz * 40 && fighting() && mode === "story"; i++) {
        const d = foe.p.distanceTo(p);
        if (foe.wind > 0 && foe.wind < 0.16) {
          if (foe === captain && foe.n % 3 === 2) press("KeyQ");
          else press("KeyK");
        } else if (d > 2.2) stick.copy(foe.p).sub(p).normalize();
        else {
          stick.set(0, 0, 0);
          if (foe.stun > 0.1 || foe.recover > 0.12) press("KeyJ");
        }
        tick();
      }
      assert.equal(
        phase,
        next,
        JSON.stringify({ mode, phase, health, hp: foe.hp, z: p.z }),
      );
      assert.equal(foe.hp, 0);
    }
    start();
    tick(16 * hz);
    assert.equal(phase, 1);
    keys.add("KeyW");
    while (phase === 1) tick();
    clear();
    tick(12 * hz);
    assert.equal(mode, "lost");
    $("play").onclick();
    assert.equal(health, 100);
    pause();
    tick(10);
    assert.equal(mode, "pause");
    pause();
    duel(3);
    tick(2 * hz);
    act(hz === 60);
    assert.equal(mercy, hz !== 60);
    go(-2.78, 3.3);
    tick(hz * 6);
    act();
    tick(6 * hz);
    assert.equal(phase, 6);
    assert.equal(foe.max, mercy ? 10 : 14);
    duel(7);
    go(0, -30);
    go(2, -33);
    act();
    tick(hz * 6);
    assert.equal(phase, 9);
    go(0, -41);
    tick(hz * 2);
    act(hz === 120);
    tick(hz * 17);
    assert.equal(phase, 12);
    assert.equal(stored().n, 12);
    const use = (alt = false) => {
      assert.ok(
        prompt()[+alt],
        JSON.stringify([phase, mode, p, journey.motion, health]),
      );
      act(alt);
    };
    const forward = (n) => {
      stick.z = -1;
      for (let i = 0; i < hz * 10 && phase === n; i++) tick();
      clear();
      assert.notEqual(phase, n);
    };
    go(-3, 20);
    use();
    go(-5, 6);
    use();
    if (hz === 30) {
      stick.z = -1;
      for (let i = 0; i < hz * 5 && phase === 13; i++) {
        stick.set(refugee.p.x - p.x, 0, refugee.p.z - p.z).normalize();
        tick();
      }
      clear();
      assert.equal(phase, 14);
      duel(13);
    } else {
      go(-6.6, 4);
      go(-6.6, -10);
    }
    go(5, -13);
    use();
    go(0, -25.5);
    use(hz === 30);
    assert.equal(phase, 16);
    assert.equal(stored().n, 16);
    for (const t of traps) {
      go(0, t.z + 2);
      for (let i = 0; i < 5 * hz; i++) {
        if (
          t.bar.position.y > 2.6 &&
          Math.cos(journey.t * 2 + traps.indexOf(t) * 1.9) > 0.15
        )
          break;
        tick();
      }
      go(0, t.z - 2);
    }
    forward(16);
    assert.equal(phase, 17);
    go(4, -4.4);
    use();
    assert.equal(journey.code, 0);
    for (const x of [0, -4, 4]) {
      go(x, -4.4);
      tick(hz);
      use();
    }
    assert.equal(phase, 18);
    duel(19);
    go(0, -31);
    use(hz === 60);
    assert.equal(phase, 20);
    if (hz === 30) {
      journey.deadline = 0.01;
      tick();
      assert.equal(mode, "lost");
      retry();
      assert.equal(phase, 20);
    }
    for (let pair of refuges) {
      go(...pair);
      use();
    }
    go(1, 1);
    use();
    assert.equal(phase, 22);
    go(0, -25.6);
    use();
    assert.equal(phase, 23);
    forward(23);
    duel(25);
    go(hz === 30 ? -6 : 6, -16);
    use();
    assert.equal(phase, 28);
    for (let i = 0; i < 6; i++) {
      tick(hz);
      use(i % 2 === 1);
    }
    assert.equal(phase, 29);
    go(hz === 120 ? 3 : -3, -17.5);
    use();
    assert.equal(phase, 30);
    go(0, -2);
    use();
    go(0, -41);
    use();
    tick(hz * 7);
    assert.equal(mode, "end");
    assert.equal(stored(), null);
    console.log(hz, $("sub").textContent, "passed");
  }
  $("campaign").onclick();
  assert.equal(phase, 12);
  assert.equal(area, 1);
  checkpointAt(20);
  journey.deadline = 1;
  resumeGame();
  assert.equal(phase, 20);
  assert.ok(journey.deadline >= 60);
  assert.ok(!fs.readFileSync("index.html", "utf8").includes("iframe"));
  start();
  assert.equal(area, 0);
  assert.equal(phase, 0);
}
eval(fs.readFileSync("game.js", "utf8") + "\n;(" + run.toString() + ")()");
