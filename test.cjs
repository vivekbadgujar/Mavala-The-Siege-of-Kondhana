// Node smoke test. Run node test.cjs from the project root.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const THREE = require("./three.min.js");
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
  const tick = (n) => {
    for (let i = 0; i < n; i++) update(1 / 60);
  };
  function approach(x, z, r = 1.9) {
    keys.add("KeyW");
    for (let n = 0; n < 1800 && distance(x, z) > r; n++) {
      yaw = atan2(x - p.x, p.z - z);
      tick(1);
    }
    keys.clear();
    tick(8);
    assert.ok(
      distance(x, z) <= r,
      "Blocked en route to " + [x, z] + " at " + p.toArray(),
    );
  }
  function fight() {
    let prev = stage;
    let deflections = 0,
      dodges = 0;
    for (let n = 0; n < 2500 && stage === prev && mode === "play"; n++) {
      let a = living()[0],
        d = distance(a.p.x, a.p.z);
      yaw = atan2(a.p.x - p.x, p.z - a.p.z);
      keys.clear();
      const threat = living().find((b) => b.windup > 0 && b.windup < 0.14);
      if (threat) {
        if (threat.sweep) {
          if (!evade) {
            dodge();
            dodges++;
          }
        } else {
          if (!block) {
            defendNow();
            deflections++;
          }
          block = true;
        }
      } else {
        block = false;
        if (d > 1.9) keys.add("KeyW");
        else if (a.stun > 0.22 || a.recovery > 0.25) strike();
      }
      tick(1);
    }
    block = false;
    assert.ok(deflections > 0);
    if (prev === 4) assert.ok(dodges > 0);
    console.log(prev, stage, mode, health, deflections, dodges);
    keys.clear();
    assert.equal(stage, prev + 1);
  }
  $("play").onclick();
  assert.equal(mode, "play");
  assert.equal(new Set([hero, scout, ...guards].map((a) => a.name)).size, 5);
  assert.equal(stage, -1);
  approach(0, 1);
  interact();
  assert.equal(stage, -2);
  start();
  approach(0, 22);
  interact();
  assert.equal(stage, 0);
  start();
  approach(-20, 29);
  interact();
  assert.equal(stage, 1);
  start();
  approach(-14, 2);
  interact();
  tick(272);
  assert.equal(stage, 2);
  fight();
  approach(0, -2);
  interact();
  assert.equal(stage, 4);
  start();
  fight();
  approach(0, -31);
  interact();
  assert.equal(stage, 6);
  assert.equal(mode, "end");
  assert.equal(readSave(), 6);
  checkpoint(6);
  start();
  assert.ok(free(0, 0));
  checkpoint(2);
  gateTime = 0.03;
  tick(3);
  assert.equal(mode, "lost");
  $("play").onclick();
  checkpoint(2);
  assert.ok(!free(0, 0));
  approach(-12, -9);
  tick(700);
  assert.equal(mode, "lost");
  $("play").onclick();
  assert.equal(stage, 2);
  assert.equal(health, 100);
  console.log("Story, navigation, combat, checkpoint and retry passed");
}
eval(fs.readFileSync("game.js", "utf8") + "\n;(" + run.toString() + ")()");
