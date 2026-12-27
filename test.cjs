// Node smoke test. Run node test.cjs from the project root.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const THREE = require("./three.min.js");
global.matchMedia = () => ({ matches: process.env.TOUCH === "1" });
const window = global,
  elements = {},
  document = {
    addEventListener() {},
    getElementById: (id) => (elements[id] ??= { style: {}, hidden: true }),
    createElement: () => ({ getContext: () => ({ fillRect() {} }) }),
  };
const innerWidth = 1280,
  innerHeight = 720,
  devicePixelRatio = 1,
  requestAnimationFrame = () => {};
let saved = 0;
const localStorage = {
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
    assert.equal(mode, "end");
    assert.equal(
      $("sub").textContent,
      hz === 120
        ? "A long silence"
        : hz === 60
          ? "The way home"
          : "The fourth bell",
    );
    $("play").onclick();
    assert.equal(reader.hidden, false);
    const route = new URL(reader.src, "https://example.test/");
    assert.equal(route.pathname, "/Kahani.html");
    assert.equal(route.searchParams.get("mercy"), String(Number(hz !== 60)));
    assert.equal(route.searchParams.get("ally"), String(Number(hz !== 120)));
    reader.hidden = true;
    console.log(hz, $("sub").textContent, "passed");
  }
}
eval(fs.readFileSync("game.js", "utf8") + "\n;(" + run.toString() + ")()");
