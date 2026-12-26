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
    for (let n = 0; n < 1300 && stage === prev; n++) {
      let [x, z] = target();
      yaw = atan2(x - p.x, p.z - z);
      if (distance(x, z) > 1.85) keys.add("KeyW");
      else {
        keys.clear();
        strike();
      }
      tick(1);
    }
    keys.clear();
    assert.equal(stage, prev + 1);
  }
  $("play").onclick();
  assert.equal(mode, "play");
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
