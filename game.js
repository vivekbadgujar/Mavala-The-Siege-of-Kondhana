"use strict";
const $ = (id) => document.getElementById(id);
if (!window.THREE)
  $("story").textContent =
    "Three.js could not load. Extract all files before opening index.html.";
const T = THREE,
  V = T.Vector3,
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(56, 1, 0.045, 520),
  canvas = $("view");
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true });
} catch (e) {
  $("story").textContent =
    "Enable hardware acceleration and WebGL in your browser to play.";
  throw e;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
let high = true;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(high ? Math.min(devicePixelRatio, 1.5) : 0.75);
  renderer.setSize(innerWidth, innerHeight);
}
window.onresize = resize;
resize();
$("quality").onclick = () => {
  high = !high;
  renderer.shadowMap.enabled = high;
  resize();
  $("quality").textContent = "Graphics · " + (high ? "High" : "Low");
};
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
let seed = 1670;
const rnd = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const { sin, cos, atan2, hypot, PI, abs, min, max } = Math,
  clamp = (v, a, b) => max(a, min(b, v));
const fillLight = place(
  scene,
  new T.DirectionalLight(0xffedd5, 0.76),
  -10,
  18,
  30,
);
const materials = new Map();
function mat(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: c }));
  return materials.get(c);
}
const unit = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 20, 14),
  rock = new T.DodecahedronGeometry(1),
  tube = new T.CylinderGeometry(1, 1, 1, 24);
function place(p, o, x, y, z) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, x = 0, y = 0, z = 0) {
  return place(p, new T.Group(), x, y, z);
}
function mesh(p, g, c, x, y, z, w = 1, h = 1, d = 1) {
  let o = place(p, new T.Mesh(g, mat(c)), x, y, z);
  o.scale.set(w, h, d);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const box = (p, ...a) => mesh(p, unit, ...a),
  oval = (p, ...a) => mesh(p, sphere, ...a),
  cyl = (p, ...a) => mesh(p, tube, ...a);
const brass = new T.MeshStandardMaterial({
    color: 0xd9a052,
    metalness: 0.45,
    roughness: 0.32,
  }),
  steel = new T.MeshStandardMaterial({ color: 0x94a3a6, metalness: 0.36 });
// Rough basalt and gravel. Each texture is tiled in world units.
function surface(wall = false) {
  let c = document.createElement("canvas");
  c.width = c.height = 512;
  let g = c.getContext("2d");
  g.fillStyle = wall ? "#242426" : "#987751";
  g.fillRect(0, 0, 512, 512);
  if (wall)
    for (let j = 0; j < 14; j++)
      for (let i = -1; i < 7; i++) {
        let x = ((i + (j % 2) * 0.5) * 512) / 7,
          y = (j * 512) / 14,
          k = 65 + rnd() * 44;
        g.fillStyle = "rgb(" + k + "," + k * 0.93 + "," + k * 0.85 + ")";
        g.fillRect(x, y, 71, 35);
        g.fillStyle = "#ffffff25";
        g.fillRect(x, y, 71, 2);
      }
  for (let i = 0; i < 85000; i++) {
    let r = 1 + rnd() ** 9 * 9;
    g.fillStyle = rnd() > 0.48 ? "#fff8d410" : "#1a120f20";
    g.fillRect(rnd() * 512, rnd() * 512, r, r * 0.65);
  }
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const blocks = surface(true);
function stone(w, h) {
  let map = blocks.clone();
  map.repeat.set(w / 6, h / 5);
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.16 });
}
scene.fog = new T.FogExp2(0xe4a478, 0.011);
const light = place(scene, new T.DirectionalLight(0xffcf89, 3), 48, 37, -55);
scene.add(light.target, new T.HemisphereLight(0xffecd0, 0xb2a5aa, 1.6));
light.castShadow = true;
Object.assign(light.shadow.camera, {
  left: -34,
  right: 34,
  top: 34,
  bottom: -34,
  near: 1,
  far: 170,
});
light.shadow.mapSize.set(2048, 2048);
light.shadow.normalBias = 0.026;
const sky = new T.Mesh(
  new T.SphereGeometry(430, 48, 24),
  new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(31.1,57.7)))*4345.23);}
float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);float a=distance(d,normalize(vec3(.225,.365,-1.)));
vec3 col=mix(vec3(1.,.65,.38),vec3(.13,.27,.4),smoothstep(.03,.59,h));
vec2 p=d.xz/(h+.04)*vec2(1.8,4.);
float n=noise(p)*.57+noise(p*2.5)*.27+noise(p*6.)*.12+noise(p*15.)*.04;
col=mix(col,vec3(.99,.72,.56),smoothstep(.48,.79,n)*smoothstep(.01,.18,h)*.72);
col+=vec3(1.,.67,.27)*(.42*exp(-a*4.)+.7*exp(-a*15.)+1.6*(1.-smoothstep(.04,.043,a)));
gl_FragColor=vec4(col,1.);}`,
  }),
);
scene.add(sky);
const height = (x, z) =>
  -max(0, z) * 0.125 +
  (sin(x * 0.23 + z * 0.12) * 0.65 +
    cos(z * 0.28) * 0.48 +
    sin(x * 0.43) * 0.28) *
    clamp((z - 4) / 20, 0, 1);
function ground(size, n, h, material) {
  let g = new T.PlaneGeometry(size, size, n, n);
  g.rotateX(-PI / 2);
  let a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setY(i, h(a.getX(i), a.getZ(i)));
  g.computeVertexNormals();
  let o = mesh(scene, g, material, 0, 0, 0);
  o.castShadow = false;
  return o;
}
let dirt = surface();
dirt.repeat.set(29, 29);
ground(
  164,
  220,
  height,
  new T.MeshStandardMaterial({ map: dirt, bumpMap: dirt, bumpScale: 0.09 }),
);
for (let j = 0; j < 4; j++)
  ground(
    620,
    150,
    (x, z) => {
      let r = hypot(x, z),
        v =
          sin(x * 0.051 + j) * 6 +
          cos(z * 0.08) * 5 +
          sin(x * 0.13 + z * 0.12) * 2 +
          rnd() * 3;
      return -32 + max(0, 1 - abs(r - 108 - j * 44) / 41) * (42 + 9 * j + v);
    },
    new T.MeshLambertMaterial({
      color: [0x363743, 0x514659, 0x714a4a, 0x453943][j],
      flatShading: true,
    }),
  );
// Batch vegetation and scree into instanced draws.
function batch(g, color, rows, shadow = false) {
  let o = new T.InstancedMesh(
      g,
      new T.MeshLambertMaterial({
        color,
        side: T.DoubleSide,
        flatShading: true,
      }),
      rows.length,
    ),
    dummy = new T.Object3D();
  rows.forEach(([x, y, z, w, h, d, a, tint], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.y = a;
    dummy.updateMatrix();
    o.setMatrixAt(i, dummy.matrix);
    o.setColorAt(i, new T.Color(tint));
  });
  o.castShadow = shadow;
  o.receiveShadow = true;
  scene.add(o);
  return o;
}
const blades = [],
  stones = [],
  leaves = [],
  logs = [],
  obstacles = [];
function solid(x, z, w, d) {
  obstacles.push([x, z, w / 2 + 0.32, d / 2 + 0.32]);
}
for (let i = 0; i < 72000; i++) {
  let x = rnd() * 138 - 69,
    z = rnd() * 127 - 60,
    y = height(x, z),
    trail = abs(x - 3 * sin(z * 0.12));
  if (
    (z < 2 && abs(x) < 33 && z > -44) ||
    trail < 2.3 ||
    hypot(x + 14, z - 5) < 3
  )
    continue;
  let h = (0.14 + rnd() * 0.45) * min(1, (trail - 2) / 3);
  blades.push([
    x,
    y - 0.075,
    z,
    0.04 + rnd() * 0.065,
    h,
    0.12,
    rnd() * 6,
    [0xb09242, 0xc3924d, 0x837638, 0x666532][i % 4],
  ]);
  if (i % 31 === 0) {
    let r = rnd() ** 4 * 0.85 + 0.07;
    stones.push([x, y - 0.03, z, r, r * 0.69, r * 0.9, rnd() * 6, 0x655950]);
    if (r > 0.6) solid(x, z, r, r);
  }
  if (
    i % 294 === 0 &&
    abs(x) > 13 &&
    hypot(x + 14, z - 6) > 8 &&
    hypot(x + 20, z - 29) > 4
  ) {
    let h = 2 + rnd() * 5;
    solid(x, z, 0.45, 0.45);
    logs.push([x, y + h * 0.44, z, 0.29, h, 0.29, 0, 0x47362c]);
    for (let k = 0; k < 9; k++)
      leaves.push([
        x + sin(k * 5) * h * 0.32,
        y + h * (0.83 + rnd() * 0.42),
        z + cos(k * 5) * h * 0.33,
        h * 0.38,
        h * 0.23,
        h * 0.39,
        rnd() * 6,
        [0x565827, 0x394626, 0x737037][k % 3],
      ]);
  }
}
const blade = new T.BufferGeometry();
blade.setAttribute(
  "position",
  new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.8, 1, 1], 3),
);
blade.computeVertexNormals();
const grass = batch(blade, 0xffffff, blades);
grass.material.onBeforeCompile = (s) => {
  s.uniforms.breeze = wind;
  s.vertexShader =
    "uniform float breeze;\n" +
    s.vertexShader.replace(
      "#include <begin_vertex>",
      "vec3 transformed=position;transformed.x+=position.y*sin(breeze*2.+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.85;",
    );
};
const wind = { value: 0 };
batch(rock, 0xffffff, stones, true);
batch(rock, 0xffffff, leaves, true);
batch(new T.CylinderGeometry(0.48, 1, 1, 7), 0xffffff, logs, true);
// Enclosure, gatehouse, and round flanking bastions.
const flags = [],
  fire = [],
  wood = 0x482719,
  cap = stone(1, 1);
function flag(x, y, z, orange = false) {
  cyl(scene, wood, x, y + 2.6, z, 0.055, 5.3, 0.055);
  oval(scene, brass, x, y + 5.3, z, 0.105, 0.19, 0.105);
  let g = new T.PlaneGeometry(3.6, 1.7, 22, 5);
  g.translate(1.8, 0, 0);
  const o = mesh(
    scene,
    g,
    new T.MeshStandardMaterial({
      color: orange ? 0xff5606 : 0x293339,
      side: T.DoubleSide,
    }),
    x,
    y + 4.24,
    z,
  );
  flags.push(o);
  return o;
}
function wall(x, z, w, h, angle = 0) {
  let p = group(scene, x, 0, z);
  p.rotation.y = angle;
  solid(x, z, angle ? 1.8 : w, angle ? w : 1.8);
  mesh(p, unit, stone(w, h), 0, h / 2 - 0.6, 0, w, h + 1.2, 1.8);
  for (let y of [h - 0.4, h - 1.6]) box(p, 0x534639, 0, y, 0, w, 0.18, 2.12);
  for (let i = 0.55; i < w; i += 1.55) {
    if (x < 0 && z === 0 && abs(i - w / 2 + x + 14) < 1.3) continue;
    box(p, cap, i - w / 2, h + 0.45, 0, 1.06, 1, 0.92);
    oval(p, cap, i - w / 2, h + 0.9, 0, 0.53, 0.42, 0.47);
  }
}
for (let s of [-1, 1]) {
  wall(s * 16.5, 0, 27, 7);
  wall(s * 30, -20, 40, 7, PI / 2);
  for (let [x, z, r, h] of [
    [s * 6, 0, 3.25, 10],
    [s * 30, 0, 4.2, 9],
    [s * 30, -40, 4, 10],
  ]) {
    cyl(scene, stone(r * 6, h), x, h / 2 - 0.6, z, r, h + 1.2, r);
    solid(x, z, r * 1.78, r * 1.78);
    for (let y of [h - 0.3, h - 1, h - 2.6])
      cyl(scene, 0x413939, x, y, z, r + 0.18, 0.19, r + 0.18);
    for (let i = 0; i < 16; i++) {
      let a = (i * PI) / 8,
        X = x + sin(a) * (r - 0.31),
        Z = z + cos(a) * (r - 0.31);
      box(scene, cap, X, h + 0.49, Z, 1, 1, 0.82).rotation.y = a;
      oval(scene, cap, X, h + 0.91, Z, 0.5, 0.42, 0.48);
      if (i % 2 === 0)
        box(
          scene,
          0x171617,
          x + sin(a) * r,
          h - 1.86,
          z + cos(a) * r,
          0.18,
          0.8,
          0.13,
        ).rotation.y = a;
    }
    flag(x, h, z);
  }
}
wall(0, -40, 60, 8);
const gate = group(scene);
for (let i = -5; i <= 5; i++)
  box(gate, i % 2 ? 0x49271b : 0x532f1f, i * 0.48, 2.6, 0, 0.47, 5.5, 0.3);
for (let y = 1; y < 5; y += 1.24) {
  box(gate, 0x241d1c, 0, y, 0, 5.4, 0.16, 0.4);
  for (let i = -5; i <= 5; i++)
    oval(gate, brass, i * 0.48, y, 0.21, 0.058, 0.058, 0.09);
}
box(scene, stone(6, 4), 0, 7, 0, 6, 4.2, 2.8);
for (let i = -6; i <= 6; i++) {
  let a = i * 0.24;
  box(
    scene,
    cap,
    2.48 * sin(a),
    3.25 + 2.48 * cos(a),
    1.25,
    0.59,
    0.7,
    0.68,
  ).rotation.z = -a;
}
for (let i = -2; i <= 2; i++) box(scene, cap, i * 1.15, 9.5, 0, 0.87, 1, 1);
function torch(x, z, h = 1.65) {
  let y = height(x, z) + h;
  cyl(scene, wood, x, y - h / 2, z, 0.075, h, 0.075);
  cyl(scene, 0x302327, x, y, z, 0.21, 0.2, 0.21);
  let f = oval(
    scene,
    new T.MeshBasicMaterial({ color: 0xffbf47 }),
    x,
    y + 0.3,
    z,
    0.15,
    0.35,
    0.15,
  );
  fire.push(f);
  place(scene, new T.PointLight(0xff8529, 12, 5), x, y + 0.46, z);
}
torch(-2.15, 1.6);
torch(2.15, 1.6);
torch(-12.3, 2);
torch(0, -31);
for (let x of [-14.36, -13.64])
  cyl(scene, 0xba9359, x, 3.5, 1.16, 0.044, 7.5, 0.044);
for (let y = 0.2; y < 7.3; y += 0.39)
  box(scene, wood, -14, y, 1.16, 0.87, 0.079, 0.1);
function lodge(x, z, w, d, h) {
  solid(x, z, w, d);
  box(scene, stone(w, h), x, h / 2, z, w, h, d);
  for (let s of [-1, 1]) {
    let roof = box(
      scene,
      0x723e29,
      x,
      h + 0.68,
      z + s * d * 0.26,
      w + 1.2,
      0.26,
      d * 0.65,
    );
    roof.rotation.x = s * 0.46;
    for (let i = -w / 2; i <= w / 2; i += 2)
      box(scene, wood, x + i, h / 2, z + s * (d / 2 + 0.08), 0.14, h, 0.2);
  }
  box(scene, wood, x, h * 0.38, z + d / 2 + 0.09, 1.6, h * 0.76, 0.16);
}
lodge(-20, -25, 10, 7, 4);
lodge(19, -16, 11, 8, 4);
lodge(16, -32, 10, 6, 3);
const banner = flag(0, 0, -31, true);
banner.visible = false;
const saffron = 0xe85413,
  ink = 0x201716,
  skin = 0x995733,
  cream = 0xe5c59a;
let shield = new T.TextureLoader().load("dhal.jpg");
shield.colorSpace = T.SRGBColorSpace;
// Local forward is -Z. Hips, knees, shoulders and elbows articulate independently.
function actor(x, z, enemy = false) {
  let root = group(scene, x, height(x, z), z),
    body = group(root, 0, 0.96, 0),
    arms = [],
    legs = [];
  const cloth = enemy ? 0x244052 : cream,
    belt = enemy ? 0x662a24 : saffron;
  const taper = (p, c, y, top, base, h, d) =>
    mesh(p, new T.CylinderGeometry(top, base, h, 24), c, 0, y, 0, 1, 1, d);
  taper(body, cloth, 0.27, 0.285, 0.2, 0.54, 0.7);
  taper(body, cloth, -0.096, 0.207, 0.322, 0.35, 0.78);
  taper(body, belt, 0.044, 0.218, 0.239, 0.14, 0.79);
  taper(body, brass, 0.107, 0.23, 0.23, 0.02, 0.76);
  oval(body, cloth, 0, 0.49, 0, 0.315, 0.117, 0.184);
  taper(body, brass, -0.257, 0.318, 0.322, 0.018, 0.79);
  taper(body, wood, -0.23, 0.31, 0.312, 0.014, 0.79);
  for (let i = 0; i < 5; i++)
    taper(
      body,
      i % 2 ? belt : wood,
      0.07 - i * 0.023,
      0.225 + i * 0.004,
      0.229 + i * 0.004,
      0.018,
      0.8,
    );
  for (let i = 0; i < 6; i++)
    oval(body, brass, 0.074, 0.16 + i * 0.055, -0.158, 0.017, 0.017, 0.016);
  box(body, wood, 0, 0.3, -0.16, 0.085, 0.65, 0.041).rotation.z = 0.72;
  cyl(body, skin, 0, 0.6, 0, 0.096, 0.2, 0.1);
  let head = group(body, 0, 0.758, 0);
  oval(head, ink, 0, 0.002, 0.064, 0.152, 0.18, 0.124);
  oval(head, skin, 0, 0, 0, 0.147, 0.197, 0.155);
  oval(head, ink, 0, -0.081, -0.014, 0.152, 0.157, 0.154);
  oval(head, skin, 0, -0.013, -0.058, 0.139, 0.125, 0.113);
  oval(head, skin, 0, -0.024, -0.17, 0.027, 0.052, 0.028);
  for (let s of [-1, 1]) {
    oval(head, ink, s * 0.059, 0.019, -0.16, 0.024, 0.009, 0.009);
    oval(head, ink, s * 0.059, 0.044, -0.157, 0.045, 0.009, 0.01).rotation.z =
      s * 0.13;
    oval(head, ink, s * 0.052, -0.071, -0.164, 0.064, 0.015, 0.019).rotation.z =
      s * 0.14;
    oval(head, skin, s * 0.145, -0.02, 0, 0.028, 0.053, 0.031);
    oval(head, brass, s * 0.155, -0.074, 0, 0.014, 0.023, 0.011);
  }
  if (!enemy) {
    box(head, saffron, 0.146, -0.084, 0.183, 0.098, 0.35, 0.041).rotation.z =
      0.19;
    box(body, saffron, -0.21, 0.3, 0.131, 0.127, 0.56, 0.084).rotation.z =
      -0.32;
  }
  if (enemy) {
    oval(head, steel, 0, 0.122, 0, 0.18, 0.167, 0.188);
    cyl(head, brass, 0, 0.285, 0, 0.028, 0.1, 0.028);
  } else {
    oval(head, saffron, 0, 0.147, 0, 0.192, 0.131, 0.198);
    for (let i = 0; i < 6; i++) {
      let fold = mesh(
        head,
        new T.TorusGeometry(0.171, 0.038, 9, 36),
        i % 2 ? 0xda4510 : 0xec5c17,
        0,
        0.081 + i * 0.024,
        0,
        1,
        1,
        0.88,
      );
      fold.rotation.set(PI / 2 + 0.065, i % 2 ? 0.23 : -0.25, 0.04);
    }
    oval(head, brass, 0, 0.141, -0.205, 0.037, 0.068, 0.02);
    oval(head, saffron, 0.14, 0.071, 0.134, 0.087, 0.065, 0.072);
  }
  let scarf = box(body, belt, 0.214, -0.18, 0.181, 0.109, 0.56, 0.045);
  for (let s of [-1, 1]) {
    let hip = group(body, s * 0.124, -0.068, 0),
      knee = group(hip, 0, -0.422, 0);
    oval(hip, cloth, 0, -0.19, 0, 0.123, 0.286, 0.141);
    taper(knee, wood, -0.21, 0.088, 0.066, 0.361, 1);
    oval(knee, wood, 0, -0.382, -0.038, 0.087, 0.067, 0.158);
    legs.push([hip, knee]);
    let shoulder = group(body, s * 0.285, 0.457, 0),
      elbow = group(shoulder, 0, -0.33, 0);
    oval(shoulder, cloth, 0, -0.123, 0, 0.106, 0.231, 0.119);
    taper(elbow, wood, -0.146, 0.087, 0.058, 0.29, 1);
    for (let y of [-0.03, -0.252])
      taper(elbow, brass, y, 0.085, 0.085, 0.027, 1);
    oval(elbow, skin, 0, -0.31, 0, 0.076, 0.101, 0.082);
    arms.push([shoulder, elbow]);
  }
  let blade = group(arms[1][1], 0, -0.31, 0);
  blade.rotation.x = -0.42;
  cyl(blade, brass, 0, 0, 0, 0.035, 0.31, 0.035).rotation.x = PI / 2;
  oval(blade, brass, 0, 0, -0.113, 0.092, 0.096, 0.024);
  for (let i = 0; i < 9; i++) {
    let u = i / 9;
    box(
      blade,
      steel,
      0,
      0.156 * u * u,
      -0.17 - i * 0.111,
      0.025,
      0.068 - 0.032 * u,
      0.13,
    ).rotation.x = 0.31 * u;
  }
  let dhal = group(body, 0, 0.287, 0.208);
  cyl(dhal, wood, 0, 0, 0, 0.345, 0.064, 0.345).rotation.x = PI / 2;
  mesh(
    dhal,
    new T.CircleGeometry(0.343, 64),
    new T.MeshStandardMaterial({ map: shield }),
    0,
    0,
    0.034,
  );
  let contact = mesh(
    root,
    new T.PlaneGeometry(1.24, 0.94),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v;void main(){gl_FragColor=vec4(.08,.034,.012,.68*(1.-smoothstep(.0,.49,distance(v,vec2(.5)))));}",
    }),
    0,
    0.026,
    0,
  );
  contact.rotation.x = -PI / 2;
  contact.castShadow = false;
  function pose(t, stride, speed, strike, defend, climb) {
    contact.visible =
      !climb &&
      root.position.y - height(root.position.x, root.position.z) < 0.15;
    contact.position.y =
      0.027 + height(root.position.x, root.position.z) - root.position.y;
    let cycle = sin(stride) * speed;
    body.position.y = 0.97 + abs(cycle) * 0.055 + 0.006 * sin(3 * t);
    body.rotation.x = -speed * 0.14;
    body.rotation.y = cycle * 0.087 + strike * 0.85;
    scarf.rotation.x = -0.19 - speed * (0.53 + sin(t * 13) * 0.18);
    legs.forEach(([hip, knee], i) => {
      let s = i ? 1 : -1,
        step = cycle * s;
      hip.rotation.x = step * 0.67 + (climb ? 0.6 : 0.04);
      knee.rotation.x =
        -0.1 - max(0, cos(stride) * speed * s) * 0.94 - (climb ? 0.7 : 0);
      let [a, b] = arms[i];
      a.rotation.x = climb
        ? 2.4 + step * 0.61
        : defend
          ? 1.24
          : i
            ? 0.18 - step * 0.26 + strike * 1.74
            : -step * 0.63;
      a.rotation.z = s * (0.15 + (i ? strike * 0.4 : 0));
      b.rotation.x = climb ? 0.33 : i ? 0.53 : 0.31;
    });
    if (defend && dhal.parent !== arms[0][1]) {
      arms[0][1].add(dhal);
      dhal.position.set(0.13, -0.28, -0.11);
      dhal.rotation.x = 1.55;
    }
    if (!defend && dhal.parent !== body) {
      body.add(dhal);
      dhal.position.set(0, 0.287, 0.208);
      dhal.rotation.x = 0;
    }
  }
  return { root, pose, p: root.position, hp: 3, wait: 0.7, phase: 0 };
}
const hero = actor(0, 46),
  scout = actor(-20, 29),
  guards = [actor(-12, -9, true), actor(1, -7, true), actor(4, -23, true)];
scout.root.rotation.y = PI;
// Finely broken silhouettes along the tree canopy.
let leafGeo = new T.IcosahedronGeometry(1, 0),
  twigs = [];
for (let [x, y, z, w, h, d, a, tint] of leaves)
  for (let i = 0; i < 19; i++) {
    let u = rnd() * 6.28,
      v = rnd() * 2 - 1,
      f = Math.sqrt(1 - v * v);
    twigs.push([
      x + w * cos(u) * f,
      y + h * v,
      z + d * sin(u) * f,
      w * 0.25,
      h * 0.31,
      d * 0.26,
      u,
      tint,
    ]);
  }
batch(leafGeo, 0xffffff, twigs);
const dustGeo = new T.BufferGeometry(),
  motes = [];
for (let i = 0; i < 1200; i++)
  motes.push(rnd() * 90 - 45, rnd() * 16 - 6, rnd() * 100 - 45);
dustGeo.setAttribute("position", new T.Float32BufferAttribute(motes, 3));
const dust = new T.Points(
  dustGeo,
  new T.PointsMaterial({
    color: 0xffdf9a,
    size: 0.039,
    transparent: true,
    opacity: 0.73,
  }),
);
scene.add(dust);
const marker = mesh(
  scene,
  new T.OctahedronGeometry(0.24),
  new T.MeshBasicMaterial({
    color: 0xffce61,
    depthTest: false,
    transparent: true,
  }),
  0,
  0,
  0,
);
marker.renderOrder = 99;
marker.castShadow = false;
const p = hero.p,
  keys = new Set(),
  vel = new V();
let mode = "title",
  stage = 0,
  health = 100,
  energy = 100,
  clock = 0,
  yaw = 0,
  pitch = 0.18,
  vertical = 0,
  stride = 0,
  attack = 0,
  block = false,
  climb = 0,
  hit = 0,
  drag = false,
  sound;
const missions = [
  "Meet the scout by the western grove",
  "Scale the west wall",
  "Break the gate watch",
  "Lift the gate",
  "Secure the signal post",
  "Raise the saffron standard",
  "Explore Kondhana",
];
const points = [
  [-20, 29],
  [-14, 2],
  [0, -7],
  [0, -2],
  [4, -23],
  [0, -31],
];
const saveKey = "mavala.chapter1.v1";
function readSave() {
  try {
    let n = Number(localStorage.getItem(saveKey));
    return [1, 2, 3, 4, 5, 6].includes(n) ? n : 0;
  } catch {
    return 0;
  }
}
function progress(n) {
  stage = n;
  try {
    localStorage.setItem(saveKey, String(n));
  } catch {}
}
function checkpoint(n) {
  progress(n);
  let [x, z] = [
    [0, 46],
    [-20, 30],
    [-14, -6],
    [0, -4],
    [0, -5],
    [0, -26],
    [0, -28],
  ][stage];
  p.set(x, height(x, z), z);
  hero.root.rotation.set(0, 0, 0);
  vel.set(0, 0, 0);
  yaw = vertical = attack = hit = stride = climb = 0;
  pitch = 0.18;
  health = energy = 100;
  guards.forEach((a, i) => {
    let [x, z] = [
      [-12, -9],
      [1, -7],
      [4, -23],
    ][i];
    a.p.set(x, 0, z);
    a.hp = stage >= (i === 2 ? 5 : 3) ? 0 : 3;
    a.root.visible = a.hp > 0;
    a.root.rotation.set(0, PI, 0);
    a.wait = 1;
    a.phase = 0;
    a.fall = 0;
  });
  gate.position.y = stage >= 4 ? 5 : 0;
  banner.visible = stage === 6;
}
function effect(duration, freq, gain = 0.18) {
  if (!sound) return;
  const n = Math.floor(sound.sampleRate * duration),
    b = sound.createBuffer(1, n, sound.sampleRate),
    data = b.getChannelData(0);
  for (let i = 0; i < n; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  let s = sound.createBufferSource(),
    f = sound.createBiquadFilter(),
    g = sound.createGain();
  s.buffer = b;
  f.type = "bandpass";
  f.frequency.value = freq;
  g.gain.value = gain;
  s.connect(f).connect(g).connect(sound.destination);
  s.start();
}
function stopKeys() {
  keys.clear();
  block = drag = false;
}
function panel(type, label, title, sub, story, action) {
  mode = type;
  stopKeys();
  document.exitPointerLock?.();
  $("hud").hidden = true;
  $("menu").hidden = false;
  $("map").hidden = true;
  $("label").textContent = label;
  $("title").textContent = title;
  $("sub").textContent = sub;
  $("story").textContent = story;
  $("play").textContent = action;
  $("reset").hidden = false;
}
function start() {
  mode = "play";
  $("menu").hidden = true;
  $("hud").hidden = false;
  if (window.AudioContext) {
    sound ??= new AudioContext();
    sound.resume();
  }
  canvas.requestPointerLock?.()?.catch?.(() => {});
}
function title() {
  mode = "title";
  hero.root.rotation.y = 0.46;
  $("story").textContent =
    "Chhatrapati Shivaji Maharaj has entrusted Tanaji Malusare with reclaiming Kondhana. You are Keshav, a Mavala carrying the rope that will get his men inside.";
  $("play").disabled = false;
  $("play").textContent = readSave() ? "Continue story" : "Begin story";
  $("reset").hidden = !readSave();
}
$("play").onclick = () => {
  if (mode === "title") checkpoint(readSave());
  if (mode === "lost") checkpoint(stage);
  start();
};
$("reset").onclick = () => {
  checkpoint(0);
  start();
};
function pause() {
  if (mode === "play")
    panel(
      "pause",
      "Kondhana  /  1670",
      "PAUSED",
      missions[stage],
      "Move with WASD. Turn with the mouse or arrow keys. Strike with J or left click. Hold K or right click to guard. Press M for your field map.",
      "Resume",
    );
}
window.onblur = pause;
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && mode === "play") pause();
});
function distance(x, z) {
  return hypot(x - p.x, z - p.z);
}
function living() {
  return guards
    .filter(
      (a, i) => a.hp > 0 && (stage === 2 ? i < 2 : stage === 4 && i === 2),
    )
    .sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p));
}
function target() {
  let a = living()[0];
  return a ? [a.p.x, a.p.z] : points[stage];
}
function interact() {
  let t = target();
  if (!t || distance(...t) > 3.2 || climb || p.y > height(p.x, p.z) + 0.2)
    return;
  if (stage === 0) {
    progress(1);
    panel(
      "story",
      "I   /   The western grove",
      "THE ROPE",
      "Bhiku  •  Advance scout",
      "“I tied a knot for every man who went up. Count them when we come down, Keshav.” Bhiku presses the rope into your hand. “Follow the lone torch west of the gate. I’ll bring the others around.”",
      "Take the rope",
    );
  } else if (stage === 1) {
    climb = 0.001;
    vel.set(0, 0, 0);
    vertical = 0;
    yaw = 0;
  } else if (stage === 3) {
    progress(4);
    effect(0.8, 140, 0.8);
    panel(
      "story",
      "II   /   Inside the walls",
      "THE GATE",
      "A voice in the passage",
      "The beam slides free. Men stream through the passage. One catches your sleeve. “Tanaji has fallen.” The messenger is gone before you can ask where. Across the yard, the signal pole stands bare.",
      "Carry the standard",
    );
  } else if (stage === 5) {
    progress(6);
    banner.visible = true;
    panel(
      "end",
      "III   /   Kondhana  •  1670",
      "SWARAJYA",
      "The fort is taken",
      "Bhiku counts the knots in silence. One length of rope stays curled in his palm. The Marathas recaptured Kondhana, but Tanaji Malusare died in the battle. Keshav, Bhiku and their story are fictional.",
      "Explore the fort",
    );
  }
}
function strike() {
  if (attack > 0 || climb || block || energy < 13) return;
  energy -= 13;
  attack = 0.52;
  effect(0.23, 850);
  let foe = living()[0];
  if (!foe || foe.p.distanceTo(p) > 2.48) return;
  hero.root.rotation.y = atan2(p.x - foe.p.x, p.z - foe.p.z);
  foe.hp--;
  effect(0.29, 3200, 0.7);
  if (!foe.hp) {
    foe.fall = 0.001;
    if (!living().length) progress(stage + 1);
  }
}
window.onkeydown = (e) => {
  if (e.code === "Escape") {
    if (mode === "play") pause();
    else if (mode === "pause") start();
    return;
  }
  if (mode !== "play") {
    if (e.code === "Enter" && !e.repeat) $("play").click();
    return;
  }
  if (e.code === "KeyM" && !e.repeat && !climb) {
    $("map").hidden = !$("map").hidden;
    stopKeys();
    if (!$("map").hidden) drawMap();
    return;
  }
  if (!$("map").hidden) return;
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === "KeyE") interact();
  if (e.code === "KeyJ") strike();
  if (
    e.code === "Space" &&
    !climb &&
    p.y <= height(p.x, p.z) + 0.01 &&
    energy > 14
  ) {
    vertical = 6.3;
    energy -= 14;
  }
};
window.onkeyup = (e) => keys.delete(e.code);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onmousedown = (e) => {
  if (mode !== "play" || !$("map").hidden) return;
  if (e.button === 2) block = true;
  else {
    drag = true;
    strike();
  }
};
window.onmouseup = (e) => {
  if (e.button === 2) block = false;
  drag = false;
};
window.onmousemove = (e) => {
  if (
    mode === "play" &&
    !climb &&
    $("map").hidden &&
    (document.pointerLockElement === canvas || drag)
  ) {
    yaw += e.movementX * 0.003;
    pitch = clamp(pitch + e.movementY * 0.002, -0.27, 0.78);
  }
};
function free(x, z) {
  if (abs(x) > 63 || z > 64 || z < -56) return false;
  if (abs(z) < 1.3 && abs(x) < 3 && gate.position.y < 3.2) return false;
  return !obstacles.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d);
}
function drawMap() {
  const g = $("map").getContext("2d");
  g.fillStyle = "#151e20";
  g.fillRect(0, 0, 520, 560);
  g.fillStyle = "#f5dab2";
  g.font = "19px Georgia";
  g.fillText("KONDHANA     /     FIELD MAP", 28, 36);
  g.save();
  g.translate(260, 263);
  g.scale(3.5, 3.5);
  g.fillStyle = "#776347";
  for (let [x, z, w, d] of obstacles) g.fillRect(x - w, z - d, 2 * w, 2 * d);
  function dot(x, z, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, z, 1.9, 0, PI * 2);
    g.fill();
  }
  if (target()) dot(...target(), "#ffb441");
  dot(p.x, p.z, "white");
  g.restore();
  g.font = "14px Arial";
  g.fillStyle = "white";
  g.fillText(
    "White • You       Gold • Objective                  M   Close map",
    28,
    531,
  );
}
function enemies(dt, guard) {
  for (let a of guards) {
    if (!a.hp) {
      if (a.fall) {
        a.fall = min(1, a.fall + dt * 1.8);
        a.root.rotation.x = -a.fall * a.fall * 1.54;
        a.p.y = a.fall * 0.23;
      }
      continue;
    }
    let d = distance(a.p.x, a.p.z),
      active = living().includes(a) && d < 14 && p.z < -0.75;
    let run = 0,
      swing = 0;
    if (active) {
      let angle = atan2(p.x - a.p.x, p.z - a.p.z);
      a.root.rotation.y = angle + PI;
      if (d > 1.48) {
        let x = a.p.x + sin(angle) * dt * 2.25,
          z = a.p.z + cos(angle) * dt * 2.25;
        if (free(x, a.p.z)) a.p.x = x;
        if (free(a.p.x, z)) a.p.z = z;
        run = 0.85;
        a.phase += dt * 10;
      } else {
        a.wait -= dt;
        swing = clamp(1 - a.wait / 0.52, 0, 1);
        if (a.wait <= 0) {
          a.wait = 1.65;
          effect(0.28, guard ? 3800 : 180, 0.57);
          if (guard && energy >= 9) energy -= 9;
          else {
            health -= 22;
            hit = 0.64;
            if (health <= 0) {
              panel(
                "lost",
                "Kondhana  /  1670",
                "FALLEN",
                "The watch holds",
                "Guard as the sentry raises his sword, then strike while he recovers.",
                "Retry checkpoint",
              );
              return;
            }
          }
        }
      }
    }
    a.pose(clock, a.phase, run, swing, false, false);
  }
}
function update(dt) {
  if (mode !== "play" || !$("map").hidden) return;
  gate.position.y = min(stage >= 4 ? 5 : 0, gate.position.y + dt * 3);
  const key = (k) => Number(keys.has(k));
  yaw += (key("ArrowRight") - key("ArrowLeft")) * dt * 2;
  pitch = clamp(pitch + (key("ArrowDown") - key("ArrowUp")) * dt, -0.27, 0.78);
  let guard = (block || keys.has("KeyK")) && energy > 2 && !climb;
  if (climb) {
    climb += dt;
    let u = min(climb / 3, 1),
      v = clamp((climb - 3) / 1.42, 0, 1);
    p.set(-14, u * 7.2 * (1 - v ** 3), 1.55 - 7.55 * v);
    hero.root.rotation.y = 0;
    hero.pose(clock, climb * 8, 1, 0, false, true);
    if (v === 1) {
      climb = 0;
      progress(2);
    }
  } else {
    let f = key("KeyW") - key("KeyS"),
      r = key("KeyD") - key("KeyA"),
      moving = f || r;
    let sprint = moving && keys.has("ShiftLeft") && !guard && energy > 1;
    let speed = guard ? 1.95 : sprint ? 7.5 : 4.1;
    energy = clamp(
      energy + dt * (sprint ? -14 : guard ? 2 : attack > 0 ? 0 : 21),
      0,
      100,
    );
    let dir = new V(
      sin(yaw) * f + cos(yaw) * r,
      0,
      -cos(yaw) * f + sin(yaw) * r,
    ).normalize();
    vel.lerp(dir.multiplyScalar(speed), 1 - Math.exp(-13 * dt));
    let x = p.x + vel.x * dt,
      z = p.z + vel.z * dt;
    if (
      free(x, p.z) &&
      !living().some((a) => hypot(x - a.p.x, p.z - a.p.z) < 0.83)
    )
      p.x = x;
    if (
      free(p.x, z) &&
      !living().some((a) => hypot(p.x - a.p.x, z - a.p.z) < 0.83)
    )
      p.z = z;
    vertical -= dt * 17;
    p.y += vertical * dt;
    let floor = height(p.x, p.z);
    if (p.y <= floor) {
      vertical = 0;
      p.y = floor;
    }
    if (vel.length() > 0.1 && attack <= 0) {
      let turn = atan2(-vel.x, -vel.z) - hero.root.rotation.y;
      hero.root.rotation.y +=
        atan2(sin(turn), cos(turn)) * (1 - Math.exp(-17 * dt));
    }
    if (guard) hero.root.rotation.y = -yaw;
    let old = stride;
    stride += vel.length() * dt * 2.14;
    if (!vertical && Math.floor(old / PI) !== Math.floor(stride / PI))
      effect(0.12, 230, 0.37);
    attack = max(0, attack - dt);
    hero.pose(
      clock,
      vertical ? 1.15 : stride,
      min(1, vel.length() / 5),
      sin((PI * attack) / 0.52),
      guard,
      false,
    );
    enemies(dt, guard);
  }
  hit = max(0, hit - dt * 1.6);
  $("hit").style.opacity = hit;
  $("hp").style.width = max(health, 0) + "%";
  $("stamina").style.width = energy + "%";
  let t = target(),
    d = t ? distance(...t) : 0;
  $("chapter").textContent =
    stage < 2
      ? "I   /   The ascent"
      : stage < 4
        ? "II   /   Gate watch"
        : stage < 6
          ? "III   /   The signal"
          : "Free roam";
  $("task").textContent = missions[stage];
  marker.visible = !!t && !climb;
  if (t) {
    let a = atan2(t[0] - p.x, p.z - t[1]) - yaw;
    marker.position.set(
      t[0],
      height(...t) + 2.55 + 0.15 * sin(clock * 3),
      t[1],
    );
    marker.rotation.y = clock * 2;
    $("tracker").textContent =
      ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
        ((Math.round((a * 4) / PI) % 8) + 8) % 8
      ] +
      "   " +
      Math.ceil(d) +
      " m";
  } else $("tracker").textContent = "";
  $("prompt").textContent = climb
    ? "Climbing"
    : living().length && d < 8
      ? "J   Strike    •    K   Guard    /    " + living()[0].hp + " hits left"
      : t && d <= 3.2
        ? "E   " + ["Talk", "Climb", "", "Open gate", "", "Raise flag"][stage]
        : "";
}
function frame(dt) {
  clock += dt;
  wind.value = clock;
  update(dt);
  hero.root.visible = true;
  if (mode === "title") {
    hero.pose(clock, 0, 0, 0, false, false);
    camera.position.set(-0.45 + 0.075 * sin(clock * 0.27), p.y + 1.28, 48.65);
    camera.lookAt(-1.37, p.y + 1.62, 46);
  } else if (climb) {
    let u = clamp((climb - 2.6) / 1.5, 0, 1);
    camera.position.set(-11 - 2 * u, p.y + 1.75 + 4 * u, 6 - 7.65 * u);
    camera.lookAt(p.x, p.y + 1, p.z);
  } else {
    let focus = p.clone().add(new V(0, 1.37, 0)),
      back = new V(-sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
    let length = 4.35;
    for (let l = 0.25; l < 4.4; l += 0.13) {
      let x = p.x + back.x * l,
        z = p.z + back.z * l;
      if (!free(x, z) && abs(x) < 35 && z < 4 && z > -45) {
        length = max(0.55, l - 0.12);
        break;
      }
    }
    if (length < 2.9) back.y += (2.9 - length) * 0.6;
    hero.root.visible = length > 0.84;
    camera.position.copy(focus).addScaledVector(back, length);
    camera.position.y = max(
      camera.position.y,
      height(camera.position.x, camera.position.z) + 0.32,
    );
    camera.lookAt(focus);
  }
  if (mode !== "play") marker.visible = false;
  scout.pose(clock, 0, 0, 0, false, false);
  sky.position.copy(camera.position);
  dust.position.set(sin(clock * 0.24) * 4, sin(clock * 0.33), 0);
  light.position.copy(p).add(new V(38, 53, -48));
  light.target.position.copy(p);
  for (let f of flags) {
    let a = f.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      let x = a.getX(i);
      a.setZ(
        i,
        x * 0.14 * sin(4 * x - clock * 5) + x * 0.065 * cos(clock * 2 - x),
      );
    }
    a.needsUpdate = true;
    f.geometry.computeVertexNormals();
  }
  fire.forEach((f, i) => (f.scale.y = 0.36 + sin(i + clock * 21) * 0.09));
  renderer.render(scene, camera);
}
let last = performance.now();
function animate(now) {
  frame(clamp((now - last) * 0.001, 0, 0.06));
  last = now;
  requestAnimationFrame(animate);
}
title();
requestAnimationFrame(animate);
