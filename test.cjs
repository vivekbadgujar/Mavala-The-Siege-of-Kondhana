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
      if (prev === 25 && !living().length) break;
      if (!living().length) {
        tick(1);
        continue;
      }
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
        if (d > 1.9 && prev !== 19) keys.add("KeyW");
        else if (a.stun > 0.22 || a.recovery > 0.25) strike();
      }
      tick(1);
    }
    block = false;
    if (prev !== 23) assert.ok(deflections > 0);
    if (prev === 4) assert.ok(dodges > 0);
    console.log(prev, stage, mode, health, deflections, dodges);
    keys.clear();
    if (prev === 22 || prev === 25) return;
    assert.equal(stage, prev === 20 ? 16 : prev === 9 ? 6 : prev + 1);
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
  assert.equal(stage, -3);
  const touch = (id, x = 0, y = 0) => ({
    pointerId: id,
    clientX: x,
    clientY: y,
    pointerType: "touch",
    preventDefault() {},
  });
  start();
  $("ride").onpointerdown(touch(4));
  $("ride").onpointerup(touch(4));
  assert.ok(mounted);
  $("stick").getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 100,
    height: 100,
  });
  $("stick").onpointerdown(touch(1, 50, 8));
  canvas.onpointerdown(touch(2, 100, 100));
  canvas.onpointermove(touch(2, 130, 104));
  tick(9);
  assert.ok(yaw > 0 && p.z < 56);
  $("stick").onpointercancel(touch(1));
  canvas.onpointerup(touch(2));
  assert.equal(stick.y, 0);
  rideTime = 0.02;
  tick(3);
  assert.equal(mode, "lost");
  $("play").onclick();
  assert.equal(post, 0);
  window.onkeydown({ code: "KeyH" });
  window.onkeyup({ code: "KeyH" });
  assert.ok(mounted);
  for (let i = 0; i < 4; i++) {
    const [x, z] = route[i];
    keys.add("KeyW");
    for (let k = 0; k < 300 && stage === -3 && post === i; k++) {
      yaw = atan2(x - p.x, p.z - z);
      tick(1);
    }
    keys.clear();
    assert.ok(post === i + 1 || stage === -4);
  }
  assert.equal(stage, -4);
  start();
  for (let i = 0; i < 95; i++) {
    p.copy(patrols[0].a.p);
    tick(1);
  }
  assert.equal(mode, "lost");
  $("play").onclick();
  approach(10, 11);
  approach(10, 29);
  approach(-9, 28);
  $("use").onpointerdown(touch(5));
  $("use").onpointerup(touch(5));
  assert.equal(stage, -5);
  start();
  tick(250);
  signalPress((signal[0] + 1) % 3);
  assert.ok(playback > 0);
  tick(250);
  for (const k of signal) $("lamp" + k).onclick();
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
  $("play").onclick();
  assert.equal(mode, "film");
  for (let i = 0; i < 3; i++) {
    filmFrame(5);
    assert.equal(shotIndex, i === 0 ? 1 : i === 1 ? 1 : 2);
  }
  filmFrame(1.1);
  assert.equal(mode, "story");
  start();
  p.set(12, height(12, 10), 10);
  tick(1100);
  assert.equal(mode, "lost");
  assert.equal(integrity, 0);
  $("play").onclick();
  assert.equal(integrity, 100);
  fight();
  assert.equal(readSave(), 9);
  assert.equal(mode, "story");
  start();
  fight();
  assert.equal(mode, "victory");
  assert.equal(readSave(), 6);
  $("defendStart").onclick();
  filmFrame(0.5);
  assert.equal(shotIndex, 0);
  $("skip").onclick();
  assert.equal(stage, 8);
  assert.equal(mode, "story");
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
  for (const fps of [24, 60, 120]) {
    for (const input of ["keyboard", "mouse", "touch"]) {
      for (const level of [2, 4]) {
        checkpoint(level);
        start();
        assert.equal(guards[2].root.visible, level === 4);
        const press = () =>
          input === "keyboard"
            ? window.onkeydown({ code: "KeyJ" })
            : input === "touch"
              ? $("slash").onpointerdown(touch(6))
              : canvas.onmousedown({ button: 0 });
        const release = () =>
          input === "keyboard"
            ? window.onkeyup({ code: "KeyJ" })
            : input === "touch"
              ? $("slash").onpointerup(touch(6))
              : window.onmouseup({ button: 0 });
        const movesSeen = new Set();
        let holding = false;
        for (
          let i = 0;
          i < fps * 38 && stage === level && mode === "play";
          i++
        ) {
          const a = living()[0];
          yaw = atan2(a.p.x - p.x, p.z - a.p.z);
          if (distance(a.p.x, a.p.z) > 1.88) {
            if (holding) {
              release();
              holding = false;
            }
            keys.add("KeyW");
          } else {
            keys.delete("KeyW");
            if (!holding) {
              press();
              holding = true;
            }
          }
          update(1 / fps);
          if (attack) movesSeen.add(combo);
        }
        release();
        keys.clear();
        console.log(
          fps,
          input,
          level,
          stage,
          mode,
          health,
          guards.map((a) => a.hp),
          movesSeen.size,
        );
        assert.equal(stage, level + 1);
        assert.equal(mode, "play");
        tick(90);
        for (const a of guards.filter((g) =>
          level === 4 ? g.id === 4 : g.id !== 4,
        )) {
          assert.equal(a.hp, 0);
          assert.equal(a.fall, 1);
          assert.ok(Math.abs(a.root.rotation.x) > 1.5);
        }
      }
    }
  }
  $("descentStart").onclick();
  assert.equal(mode, "orders");
  assert.equal(stage, 10);
  start();
  for (let i = 10; i <= 12; i++) {
    assert.equal(readSave(), i);
    assert.equal(living().length, 1);
    fight();
  }
  assert.equal(stage, 13);
  assert.ok(!free(8.5, 44));
  for (let i = 0; i < 3; i++) {
    checkpoint(13 + i);
    start();
    const a = localTarget();
    approach(a.p.x, a.p.z);
    $("use").onpointerdown(touch(8));
    $("use").onpointerup(touch(8));
    assert.equal(mode, "conversation");
    assert.equal(readSave(), 14 + i);
    start();
  }
  checkpoint(16);
  assert.ok(village.visible);
  assert.equal(living().length, 0);
  checkpoint(8);
  assert.ok(!village.visible);
  // Spin must be playable through both input paths, with one hit per swing.
  for (const input of ["keyboard", "touch"]) {
    checkpoint(2);
    start();
    const sentry = guards[0];
    sentry.wait = 2;
    p.set(sentry.p.x, 0, sentry.p.z + 1.75);
    if (input === "touch") {
      $("spin").onpointerdown(touch(21));
      $("spin").onpointerup(touch(21));
    } else {
      window.onkeydown({ code: "KeyX" });
      window.onkeyup({ code: "KeyX" });
    }
    assert.equal(combo, 4);
    assert.equal(energy, 68);
    tick(34);
    assert.equal(sentry.hp, 1);
    tick(12);
    assert.equal(sentry.hp, 1);
  }
  checkpoint(2);
  energy = 31;
  strike(true);
  assert.equal(attack, 0);
  checkpoint(0);
  keys.add("KeyD");
  dodge();
  tick(14);
  assert.ok(
    hero.rig.body.rotation.x ** 2 +
      hero.rig.body.rotation.z ** 2 +
      hero.rig.body.rotation.y ** 2 >
      1,
  );
  keys.clear();
  tick(24);
  assert.equal(evade, 0);
  assert.equal(hero.blade.rotation.y, 0);
  window.onkeydown({ code: "Space" });
  window.onkeyup({ code: "Space" });
  tick(16);
  assert.ok(airTime > 0.1);
  tick(31);
  assert.ok(landing > 0);
  tick(30);
  assert.equal(landing, 0);
  checkpoint(4);
  start();
  const leader = guards[2];
  leader.hp = 1;
  p.copy(leader.p);
  p.z += 1.55;
  strike();
  tick(14);
  assert.equal(leader.hp, 0);
  if (!reduceMotion) assert.ok(finishTime > 0);
  frame(0.025);
  checkpoint(4);
  assert.equal(finishTime, 0);
  // A miss must not damage the target, and a fresh guarded hit must cost HP.
  checkpoint(4);
  const captain = guards[2];
  window.onkeydown({ code: "KeyJ" });
  window.onkeyup({ code: "KeyJ" });
  tick(34);
  assert.equal(captain.hp, captain.maximum);
  checkpoint(4);
  p.set(captain.p.x, 0, captain.p.z + 1.6);
  canvas.onmousedown({ button: 0 });
  window.onmouseup({ button: 0 });
  tick(14);
  assert.equal(captain.hp, captain.maximum - 1);
  assert.match($("damage").textContent, /−1 HP/);
  tick(10);
  assert.equal(captain.hp, captain.maximum - 1);
  // Sample the actual weapon pose in each animation, including a thrust.
  checkpoint(2);
  const poses = new Set();
  moves.forEach((move, i) => {
    combo = i;
    attack = move.duration * (1 - move.hit);
    hero.pose(0, 0, 0, 0, false, false, true);
    const tip = hero.blade.localToWorld(new V(0, 0.22, -1.13));
    poses.add(
      tip
        .toArray()
        .map((x) => x.toFixed(2))
        .join(","),
    );
  });
  assert.equal(poses.size, 5);
  $("watchStart").onclick();
  frame(1 / 60);
  assert.equal(stage, 17);
  assert.ok(camera.position.toArray().every(Number.isFinite));
  assert.equal(band.filter((a) => a.root.visible).length, 4);
  start();
  tick(1100);
  assert.equal(mode, "lost");
  $("play").onclick();
  approach(...marks[0]);
  approach(...marks[1]);
  keys.add("KeyW");
  yaw = atan2(-p.x, p.z - 3);
  tick(200);
  keys.clear();
  assert.equal(stage, 18);
  start();
  frame(1 / 60);
  fight();
  start();
  frame(1 / 60);
  fight();
  start();
  frame(1 / 60);
  fight();
  frame(1 / 60);
  assert.equal(readSave(), 16);
  assert.equal(mode, "watch");
  console.log("Story, navigation, combat, checkpoint and retry passed");
  $("rainStart").onclick();
  frame(1 / 60);
  assert.equal(stage, 21);
  assert.equal(readSave(), 16);
  start();
  tick(1);
  const west = guards[0];
  p.copy(west.p).add(
    new V(1.5 * sin(west.root.rotation.y), 0, 1.5 * cos(west.root.rotation.y)),
  );
  assert.equal(raidAction(), "Silent strike");
  interact();
  tick(60);
  assert.equal(west.hp, 0);
  assert.ok(!sortie.alert);
  approach(-11, -15);
  interact();
  assert.ok(sortie.dark);
  approach(-4, -21);
  approach(6, -22);
  assert.ok(!sortie.alert);
  interact();
  assert.equal(stage, 22);
  start();
  lose("retry");
  $("play").onclick();
  assert.ok(sortie.dark && sortie.quiet);
  $("charge").onpointerdown(touch(11));
  $("charge").onpointerup(touch(11));
  tick(206);
  assert.ok(sortie.connected);
  fight();
  assert.equal(mode, "raidEnd");
  $("play").onclick();
  assert.equal(stage, 21);
  start();
  tick(1);
  p.copy(west.p).add(
    new V(-2 * sin(west.root.rotation.y), 0, -2 * cos(west.root.rotation.y)),
  );
  tick(60);
  assert.ok(sortie.alert);
  window.onkeydown({ code: "KeyF" });
  window.onkeyup({ code: "KeyF" });
  assert.ok(sortie.called);
  $("rainStart").onclick();
  start();
  keys.add("ShiftLeft");
  approach(11, -7);
  keys.add("ShiftLeft");
  approach(11, -22);
  approach(6, -22);
  assert.ok(!sortie.alert);
  interact();
  assert.equal(stage, 22);
  start();
  tick(245);
  assert.ok(volley.visible);
  const hp0 = guards[2].hp;
  const center = volley.position.clone();
  p.x += 3.5;
  guards[2].p.copy(center);
  guards[2].stun = 2;
  tick(94);
  assert.equal(guards[2].hp, hp0 - 4);
  assert.ok(guards[2].stun > 1);
  checkpoint(22);
  start();
  const enemy = guards[2];
  enemy.hp = 8;
  enemy.p.set(p.x, 0, p.z - 1.6);
  tick(60);
  assert.ok(shock.visible);
  window.onkeydown({ code: "Space" });
  window.onkeyup({ code: "Space" });
  tick(31);
  assert.equal(health, 100);
  assert.ok(enemy.recovery > 1);
  frame(1 / 60);
  assert.equal(readSave(), 16);
  checkpoint(16);
  assert.ok(!storm.visible);
  console.log(
    "Black Rain stealth, alarm, rescue, charge, captain, friendly fire and save isolation passed",
  );
  const campaign = readSave();
  $("crossStart").onclick();
  assert.equal(mode, "crossFilm");
  frame(0.03);
  assert.equal(voiceKey, "t0");
  $("skipCross").onclick();
  assert.equal(stage, 23);
  approach(-6, 24);
  approach(-6, 15);
  interact();
  assert.ok(chapter.drum && !chapter.alarm);
  fight();
  assert.equal(stage, 24);
  assert.ok(bridgeState.silent);
  approach(3, 11.3);
  $("use").onpointerdown(touch(17));
  $("use").onpointerup(touch(17));
  assert.ok(chapter.carry);
  approach(0, 5);
  tick(800);
  assert.equal(mode, "lost");
  $("play").onclick();
  assert.equal(stage, 24);
  assert.ok(!chapter.carry);
  approach(3, 11.3);
  interact();
  approach(0, 11, 0.48);
  keys.add("ShiftLeft");
  keys.add("KeyW");
  yaw = 0;
  for (let i = 0; i < 480 && stage === 24; i++) tick(1);
  keys.clear();
  assert.equal(stage, 25);
  assert.equal(guards[2].hp, 11);
  fight();
  for (const x of [-2.28, 2.28]) {
    approach(x, -9.5);
    interact();
    tick(54);
  }
  assert.equal(mode, "bridgeEnd");
  for (let i = 0; i < 290; i++) frame(0.05);
  assert.equal(mode, "crossWon");
  assert.equal(chapter.slices, 2);
  assert.ok(deck.every((g) => g.position.y < -6));
  assert.equal(readSave(), campaign);
  opening();
  beginBridge();
  p.set(0, 0, 16.5);
  tick(10);
  assert.ok(chapter.alarm);
  assert.equal(living().length, 2);
  fight();
  assert.equal(stage, 24);
  assert.ok(!bridgeState.silent);
  checkpoint(25);
  assert.equal(guards[2].hp, 15);
  checkpoint(0);
  assert.ok(!ravine.visible && kondhana.visible);
  console.log(
    "Crossing: both approaches, dialogue, rescue retry, duel, rope cuts, collapse and save isolation passed",
  );
}
eval(fs.readFileSync("game.js", "utf8") + "\n;(" + run.toString() + ")()");
