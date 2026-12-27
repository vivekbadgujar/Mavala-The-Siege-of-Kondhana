"use strict";
const mobile = !!window.matchMedia?.(
  "(pointer:coarse),(any-pointer:coarse),(max-width:800px)",
).matches;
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
  renderer = new T.WebGLRenderer({ canvas, antialias: !mobile });
} catch (e) {
  $("story").textContent =
    "Enable hardware acceleration and WebGL in your browser to play.";
  throw e;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
let high = !mobile;
renderer.shadowMap.enabled = high;
$("quality").textContent = high ? "Graphics · High" : "Graphics · Low";
function resize() {
  camera.fov = innerWidth < innerHeight ? 72 : 56;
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
  new T.DirectionalLight(0xffbe85, 0.42),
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
  sphere = new T.SphereGeometry(1, mobile ? 12 : 20, mobile ? 8 : 14),
  rock = new T.DodecahedronGeometry(1),
  tube = new T.CylinderGeometry(1, 1, 1, mobile ? 12 : 24);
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
  if (wall) {
    for (let j = 0; j < 14; j++)
      for (let i = 0; i < 7; i++) {
        const x = ((i + (j % 2) * 0.5) * 512) / 7,
          y = (j * 512) / 14;
        for (let n = 0; n < 25; n++) {
          g.fillStyle = n % 2 ? "#171a20a0" : "#a4a09936";
          g.fillRect(
            x + ((n * 11 + j) % 69),
            y + ((n * 7 + i) % 4),
            3 + (n % 8),
            1 + (n % 3),
          );
        }
        g.fillStyle = "#17151b55";
        g.fillRect(x, y + 30, 72, 6);
      }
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
scene.fog = new T.FogExp2(0x967887, 0.011);
const light = place(scene, new T.DirectionalLight(0xffb364, 3.4), 48, 37, -55);
scene.add(light.target, new T.HemisphereLight(0xb5d9ff, 0x776680, 1.32));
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
    uniforms: { stormMix: { value: 0 }, time: { value: 0 } },
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(31.1,57.7)))*4345.23);}
float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
uniform float stormMix; uniform float time;
float skyLayer(vec2 x){
 float a=0.,w=.51;
 for(int i=0;i<5;i++){a+=w*noise(x);x=mat2(1.82,.85,-.85,1.82)*x+17.1;w*=.5;}
 return a;
}
void main(){
 vec3 d=normalize(v);
 float h=max(d.y,0.);
 vec3 sun=normalize(vec3(.42,.255,-1.));
 float r=distance(d,sun);
 vec3 col=mix(vec3(1.,.48,.24),vec3(.21,.21,.37),smoothstep(-.03,.38,h));
 col=mix(col,vec3(.024,.064,.14),smoothstep(.26,.76,h));
 vec2 p=d.xz/(h+.13)*vec2(1.3,3.4)+vec2(time*.017,0.);
 float n=skyLayer(p+skyLayer(p*1.4)*.53);
 float mask=smoothstep(.43,.57,n)*smoothstep(.02,.16,h);
 vec3 storm=mix(vec3(.92,.43,.21),vec3(.10,.119,.203),smoothstep(.43,.68,n+h*.22));
 col=mix(col,storm,mask*.93);
 col+=vec3(1.,.48,.17)*(.56*exp(-3.6*r)+.5*exp(-13.*r));
 col+=vec3(1.,.88,.59)*(1.-smoothstep(.054,.056,r))*(1.-mask*.69);
 col=mix(col,vec3(.077,.11,.17)+n*.16,stormMix); gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),1.);
}
`,
  }),
);
scene.add(sky);
let prologue = false,
  flatPass = false;
const height = (x, z) =>
  flatPass || prologue
    ? 0
    : -max(0, z) * 0.125 +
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
  new T.MeshStandardMaterial({
    map: dirt,
    color: 0x938e88,
    bumpMap: dirt,
    bumpScale: 0.14,
  }),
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
    [0xcc8837, 0xdab36b, 0x886634, 0x67482f][i % 4],
  ]);
  if (i % 31 === 0) {
    let r = rnd() ** 4 * 0.85 + 0.07;
    stones.push([x, y - 0.03, z, r, r * 0.69, r * 0.9, rnd() * 6, 0x655950]);
    if (abs(x) < 13 && z > 7) stones[stones.length - 1][4] *= 0.13;
    else if (r > 0.6) solid(x, z, r, r);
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
        [0x83311e, 0x293736, 0xba5623][k % 3],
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
if (mobile) grass.count = Math.ceil(grass.count * 0.46);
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
// Pune Darwaza, an offset northern passage in this compressed layout.
wall(-9, -40, 42, 8);
wall(23, -40, 14, 8);
box(scene, stone(6, 4), 14, 6, -40, 5, 4.25, 2.8);
for (let x of [10, 18]) {
  cyl(scene, stone(13, 9), x, 4, -40, 2.14, 10, 2.14);
  solid(x, -40, 3.8, 3.8);
  for (let i = 0; i < 10; i++)
    box(
      scene,
      cap,
      x + 1.84 * sin(0.628 * i),
      9.4,
      -40 + 1.84 * cos(0.628 * i),
      0.82,
      0.89,
      0.76,
    );
}
for (let j = -5; j <= 5; j++)
  box(
    scene,
    cap,
    14 + 1.98 * sin(j * 0.28),
    2.48 + 1.96 * cos(j * 0.28),
    -38.64,
    0.56,
    0.7,
    0.75,
  ).rotation.z = -j * 0.28;
const northGate = box(scene, wood, 14, 2, -40, 4, 4, 0.34);
const gateSpikes = group(scene);
for (let i = -4; i <= 4; i++)
  for (let j = 0; j < 4; j++)
    mesh(
      gateSpikes,
      new T.ConeGeometry(0.072, 0.36, 8),
      brass,
      i * 0.53,
      0.73 + j * 1.03,
      0.39,
    ).rotation.x = PI / 2;

const gate = group(scene);
gate.add(gateSpikes);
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
    0.086,
    0.22,
    0.086,
  );
  f.geometry = new T.SphereGeometry(1, 12, 12);
  let tip = f.geometry.attributes.position;
  for (let i = 0; i < tip.count; i++) {
    const h = tip.getY(i),
      k = 1 - 0.74 * h;
    tip.setXYZ(i, tip.getX(i) * k + 0.34 * h * h, h, tip.getZ(i) * k);
  }
  fire.push(f);
  const halo = mesh(
    scene,
    new T.PlaneGeometry(3.5, 3.5),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        "varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*3.5,0.,0.));}",
      fragmentShader:
        "varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(1.,.39,.064,pow(max(0.,1.-2.*r),3.)*.59);}",
    }),
    x,
    y + 0.31,
    z,
  );
  halo.castShadow = false;
  place(scene, new T.PointLight(0xff903b, 30, 10), x, y + 0.46, z);
}
torch(-2.15, 1.6);
torch(2.15, 1.6);
torch(-12.3, 2);
torch(0, -31);
torch(-10, -7);
torch(7.6, -19);
torch(12, -38.2);
torch(-22.6, 28);
torch(5, 1.8, 10.5);
torch(-6, 1.8, 10.5);
const rim = place(scene, new T.PointLight(0xffc287, 2.9, 4), 0, 0, 0);
// Dev Take water cistern with a low basalt rim.
solid(-10, -30, 6, 7);
for (let sign of [-1, 1]) {
  box(scene, stone(6, 1), -10, 0.32, -30 + sign * 3.5, 6.45, 0.67, 0.43);
  box(scene, stone(7, 1), -10 + sign * 3, 0.32, -30, 0.44, 0.67, 7);
}
const water = mesh(
  scene,
  new T.PlaneGeometry(5.86, 6.85, 32, 32),
  new T.MeshStandardMaterial({
    color: 0x194758,
    metalness: 0.36,
    roughness: 0.26,
  }),
  -10,
  0.4,
  -30,
);
water.rotation.x = -PI / 2;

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
let basalt = [];
for (let i = 0; i < 160; i++) {
  const x = -32 + Math.sin(i * 37) * 11,
    z = 2 + Math.sin(i * 13) * 3.5;
  let size = 1.1 + Math.cos(i * 53) * 0.63;
  basalt.push([
    x,
    height(x, z) + 0.31,
    z,
    size * 1.9,
    size * 2.3,
    size * 1.3,
    i,
    0x46434a,
  ]);
}
batch(rock, 0xffffff, basalt, true);
solid(-32, 2, 25, 9);
const banner = flag(0, 0, -31, true);
banner.visible = false;
const saffron = 0xe85413,
  ink = 0x201716,
  skin = 0x995733,
  cream = 0xe5c59a;
let shield = new T.TextureLoader().load("dhal.jpg");
shield.colorSpace = T.SRGBColorSpace;
// Local forward is -Z. Hips, knees, shoulders and elbows articulate independently.
// Contoured cross sections allow different jaws, cheekbones and textile pleats.
function profile(parent, color, rows, waves = 0, detail = 48) {
  const vertices = [],
    uv = [],
    indices = [];
  rows.forEach(([y, w, d, z = 0, amplitude = 0], j) => {
    for (let i = 0; i <= detail; i++) {
      let u = i / detail,
        a = 2 * PI * u,
        fold =
          1 +
          amplitude *
            (sin(waves * a + y * 3) + 0.33 * sin(waves * a * 2 - y * 4));
      vertices.push(w * sin(a) * fold, y, z + d * cos(a) * fold);
      uv.push(u, j / (rows.length - 1));
      if (i && j) {
        let k = j * (detail + 1) + i;
        indices.push(
          k - detail - 2,
          k - detail - 1,
          k,
          k - detail - 2,
          k,
          k - 1,
        );
      }
    }
  });
  let geo = new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return mesh(parent, geo, color, 0, 0, 0);
}
function cord(p, c, pts, r) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new V(...v))),
      14,
      r,
      7,
      false,
    ),
    c,
    0,
    0,
    0,
  );
}
const cast = [
  // name, skin, hair, coat, sash, jaw, brow slope, nose, beard, scale
  [
    "Keshav",
    0xb66d43,
    0x241814,
    0x374657,
    0xbe3417,
    0.082,
    0.013,
    0.041,
    0.032,
    1,
  ],
  [
    "Bhiku",
    0x965735,
    0x807265,
    0x76503a,
    0xd79442,
    0.067,
    0.002,
    0.049,
    0.079,
    0.93,
  ],
  [
    "Rafiq",
    0x965031,
    0x1f1613,
    0x25434a,
    0xa16a33,
    0.086,
    0.016,
    0.033,
    0,
    1.02,
  ],
  [
    "Hamid",
    0xba784f,
    0x36211d,
    0x4e3540,
    0x24424d,
    0.066,
    0.007,
    0.042,
    0.061,
    0.97,
  ],
  [
    "Watch captain",
    0x965837,
    0x42322b,
    0x263340,
    0x9d2620,
    0.098,
    0.019,
    0.045,
    0.048,
    1.11,
  ],
];
function sculpt(body, id) {
  let [, skin, hair, cloth, belt, jaw, brow, nose, beard] = cast[id];
  const h = group(body, 0, 0.746, 0);
  h.scale.set(0.775, 0.817, 0.785);
  profile(h, skin, [
    [-0.159, 0.032, 0.048, -0.05],
    [-0.141, jaw * 0.86, 0.088, -0.029],
    [-0.103, jaw * 1.12, 0.108, -0.015],
    [-0.064, 0.108, 0.115, -0.008],
    [-0.019, 0.119, 0.123, -0.001],
    [0.018, 0.117, 0.121, 0],
    [0.047, 0.122, 0.132, 0],
    [0.096, 0.12, 0.133, 0.008],
    [0.14, 0.107, 0.118, 0.01],
    [0.172, 0.065, 0.081, 0.015],
    [0.18, 0.001, 0.001],
  ]);
  oval(h, hair, 0, 0.034, 0.064, 0.124, 0.151, 0.108);
  profile(h, skin, [
    [-0.048, 0.012, 0.009, -0.132],
    [-0.038, 0.023, 0.025, -0.123 - nose * 0.53],
    [-0.023, 0.018, 0.023, -0.12 - nose * 0.52],
    [0.021, 0.012, 0.017, -0.12],
    [0.053, 0.016, 0.008, -0.124],
  ]);
  oval(h, 0x693626, 0, -0.083, -0.126, 0.034, 0.008, 0.006);
  oval(h, 0x492321, 0, -0.081, -0.132, 0.032, 0.0017, 0.003);
  if (beard)
    profile(
      h,
      hair,
      [
        [-0.16 - beard, 0.01, 0.019, -0.079],
        [-0.142 - beard * 0.6, jaw * 0.79, 0.063, -0.061],
        [-0.134, jaw, 0.087, -0.048],
        [-0.095, jaw * 1.1, 0.091, -0.039],
        [-0.074, jaw, 0.053, -0.02],
      ],
      18,
      64,
    );
  for (let s of [-1, 1]) {
    let X = s * (id === 1 ? 0.049 : 0.045);
    oval(h, skin, s * 0.119, -0.016, 0, 0.022, 0.044, 0.021);
    oval(h, 0x713c2a, s * 0.127, -0.015, -0.013, 0.011, 0.026, 0.01);
    if (id < 2 || id >= 5 || id === 4)
      mesh(
        h,
        new T.TorusGeometry(0.015, 0.003, 8, 18),
        brass,
        s * 0.13,
        -0.06,
        0,
      );
    oval(h, 0x623521, X, 0.009, -0.113, 0.032, 0.014, 0.009);
    oval(h, 0xf1dfce, X, 0.008, -0.117, 0.025, 0.0065, 0.008);
    oval(h, 0x241813, X, 0.008, -0.124, 0.008, 0.0067, 0.004);
    oval(h, 0xffe2bd, X + 0.003, 0.011, -0.128, 0.002, 0.002, 0.001);
    cord(
      h,
      hair,
      [
        [s * 0.015, 0.021, -0.132],
        [X, 0.033 + brow, -0.128],
        [s * 0.084, 0.03 + brow * 0.7, -0.104],
      ],
      id === 4 ? 0.009 : 0.006,
    );
    cord(
      h,
      skin,
      [
        [s * 0.019, 0.007, -0.127],
        [X, 0.019, -0.125],
        [s * 0.073, 0.013, -0.104],
      ],
      0.0035,
    );
    oval(h, skin, s * 0.017, -0.037, -0.137, 0.012, 0.012, 0.014);
    oval(h, 0x532619, s * 0.014, -0.043, -0.149, 0.006, 0.003, 0.004);
    if (beard)
      cord(
        h,
        hair,
        [
          [s * 0.108, 0.023, -0.054],
          [s * 0.105, -0.058, -0.06],
          [s * jaw * 0.8, -0.106, -0.097],
          [s * 0.02, -0.124, -0.113],
        ],
        0.016,
      );
    const tip = [
      -0.048, -0.101, -0.036, -0.091, -0.054, -0.072, -0.048, -0.094,
    ][id];
    if (id !== 8)
      cord(
        h,
        hair,
        [
          [s * 0.004, -0.06, -0.136],
          [s * 0.033, -0.067, -0.133],
          [s * 0.062, -0.07, -0.119],
          [s * 0.081, tip, -0.11],
        ],
        id === 2 ? 0.006 : 0.011,
      );
  }
  if (id < 2 || id >= 5) {
    oval(h, 0xb63712, 0, 0.069, -0.134, 0.005, 0.019, 0.002);
    oval(h, belt, 0, 0.142, 0, 0.159, 0.102, 0.176);
    for (let i = 0; i < 7; i++) {
      let fold = mesh(
        h,
        new T.TorusGeometry(0.138, 0.023, 10, 54),
        i % 2 ? belt : new T.Color(belt).multiplyScalar(0.77).getHex(),
        0,
        0.085 + i * 0.016,
        0,
        1,
        1.09,
        0.68,
      );
      fold.rotation.set(PI / 2 + 0.12, i % 2 ? 0.21 : -0.24, 0.1);
    }
    oval(h, brass, 0, 0.13, -0.174, 0.023, 0.043, 0.012);
    oval(h, 0x822b1f, 0, 0.13, -0.187, 0.012, 0.024, 0.005);
    cord(
      h,
      belt,
      [
        [0.094, 0.11, 0.127],
        [0.125, 0.058, 0.16],
        [0.099, -0.082, 0.178],
        [0.14, -0.198, 0.212],
      ],
      0.032,
    );
  } else {
    let helm = id === 3 ? belt : id === 4 ? 0x414047 : steel;
    profile(
      h,
      helm,
      [
        [0.051, 0.143, 0.164],
        [0.069, 0.149, 0.169],
        [0.083, 0.144, 0.16],
        [0.16, 0.122, 0.13],
        [0.208, 0.073, 0.073],
        [0.239, 0.017, 0.017],
        [0.244, 0.001, 0.001],
      ],
      id === 4 ? 12 : 0,
    );
    for (let y of [0.059, 0.085]) oval(h, brass, 0, y, 0, 0.147, 0.006, 0.168);
    if (id !== 3)
      profile(h, brass, [
        [0.23, 0.023, 0.023],
        [0.251, 0.016, 0.016],
        [0.31, 0.001, 0.001],
      ]);
    for (let s of [-1, 1])
      oval(h, helm, s * 0.131, -0.016, 0.018, 0.012, 0.103, 0.067);
    if (id === 4) {
      cord(
        h,
        brass,
        [
          [0, 0.209, -0.073],
          [0, 0.092, -0.16],
          [0, 0.003, -0.167],
        ],
        0.01,
      );
      cord(
        h,
        belt,
        [
          [0, 0.285, 0],
          [0, 0.354, 0.061],
          [0, 0.318, 0.169],
        ],
        0.025,
      );
    }
  }
  return h;
}

function actor(x, z, id = 0) {
  const root = group(scene, x, height(x, z), z),
    body = group(root, 0, 0.96, 0),
    arms = [],
    legs = [];
  const [name, skin, hair, cloth, belt] = cast[id],
    enemy = id >= 2 && id < 5;
  root.scale.setScalar(cast[id][9]);

  const taper = (p, c, y, top, base, h, d) =>
    mesh(p, new T.CylinderGeometry(top, base, h, 24), c, 0, y, 0, 1, 1, d);

  const weave = new T.MeshStandardMaterial({ color: cloth, roughness: 0.92 });
  weave.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 vec2 st=vWeave*vec2(920.,520.);
 float detail=1.-smoothstep(.42,1.,length(fwidth(st))*.12);
 diffuseColor.rgb*=.94+detail*.06*sin(st.y)*sin(st.x)+.045*sin(109.*vWeave.x+sin(vWeave.y*22.));`,
    );
    s.vertexShader =
      "varying vec2 vWeave;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vWeave=uv;",
      );
    s.fragmentShader = "varying vec2 vWeave;\n" + s.fragmentShader;
  };
  profile(
    body,
    weave,
    [
      [-0.28, 0.289, 0.205, 0, 0.052],
      [-0.259, 0.285, 0.201, 0, 0.053],
      [-0.18, 0.26, 0.19, 0, 0.05],
      [-0.035, 0.215, 0.145, 0, 0.018],
      [0.09, 0.182, 0.133, 0, 0.012],
      [0.17, 0.184, 0.134, 0, 0.032],
      [0.29, 0.209, 0.148, 0, 0.022],
      [0.409, 0.246, 0.16, -0.007, 0.012],
      [0.48, 0.253, 0.136, 0, 0.012],
      [0.536, 0.179, 0.098, 0, 0.018],
      [0.562, 0.085, 0.086],
    ],
    18,
    96,
  );

  taper(body, belt, 0.044, 0.218, 0.239, 0.14, 0.79);
  taper(body, brass, 0.107, 0.23, 0.23, 0.02, 0.76);

  profile(
    body,
    brass,
    [
      [-0.278, 0.293, 0.209, 0, 0.052],
      [-0.263, 0.291, 0.207, 0, 0.052],
    ],
    18,
    96,
  );
  profile(
    body,
    belt,
    [
      [-0.25, 0.289, 0.204, 0, 0.05],
      [-0.234, 0.286, 0.201, 0, 0.05],
    ],
    18,
    96,
  );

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
  cyl(body, skin, 0, 0.6, 0, 0.078, 0.2, 0.079);

  let head = sculpt(body, id);
  cord(
    body,
    belt,
    [
      [-0.17, 0.464, 0.117],
      [0, 0.55, 0.097],
      [0.161, 0.462, 0.124],
    ],
    0.038,
  );
  for (let s of [-1, 1]) {
    cord(
      body,
      brass,
      [
        [s * 0.096, 0.548, -0.079],
        [s * 0.112, 0.455, -0.145],
        [s * 0.056, 0.344, -0.161],
        [0, 0.32, -0.164],
      ],
      0.006,
    );
    if (enemy || id <= 1)
      for (let k = 0; k < (id === 4 ? 4 : 2); k++)
        oval(
          body,
          k % 2 ? brass : wood,
          s * (0.252 + 0.007 * k),
          0.475 - 0.043 * k,
          0,
          0.116,
          0.069,
          0.143,
        );
  }

  let scarf = box(body, belt, 0.214, -0.18, 0.181, 0.109, 0.56, 0.045);
  for (let s of [-1, 1]) {
    let hip = group(body, s * 0.124, -0.068, 0),
      knee = group(hip, 0, -0.422, 0);
    oval(hip, cloth, 0, -0.19, 0, 0.108, 0.255, 0.123);
    taper(knee, wood, -0.21, 0.088, 0.066, 0.361, 1);
    oval(knee, wood, 0, -0.382, -0.038, 0.087, 0.067, 0.158);
    legs.push([hip, knee]);
    let shoulder = group(body, s * 0.263, 0.457, 0),
      elbow = group(shoulder, 0, -0.33, 0);

    profile(
      shoulder,
      weave,
      [
        [-0.342, 0.072, 0.077],
        [-0.297, 0.095, 0.096, 0, 0.05],
        [-0.207, 0.083, 0.09, 0, 0.04],
        [-0.112, 0.092, 0.107, 0, 0.04],
        [0.009, 0.087, 0.096],
        [0.054, 0.012, 0.017],
      ],
      9,
    );

    taper(elbow, wood, -0.146, 0.087, 0.058, 0.29, 1);
    for (let y of [-0.03, -0.252])
      taper(elbow, brass, y, 0.085, 0.085, 0.027, 1);
    oval(elbow, skin, 0, -0.31, 0, 0.076, 0.101, 0.082);
    for (let i = 0; i < 4; i++)
      oval(elbow, skin, 0.041, -0.282 - i * 0.019, -0.039, 0.042, 0.012, 0.029);
    for (let y of [-0.08, -0.15, -0.22, -0.29])
      taper(knee, 0x39241b, y, 0.092 + y * 0.07, 0.092 + y * 0.07, 0.022, 1);
    arms.push([shoulder, elbow]);
  }
  let blade = group(arms[1][1], 0, -0.31, 0);
  blade.rotation.x = -0.42;
  cyl(blade, brass, 0, 0, 0, 0.035, 0.31, 0.035).rotation.x = PI / 2;
  oval(blade, brass, 0, 0, -0.113, 0.092, 0.096, 0.024);

  const edge = new T.Shape();
  edge.moveTo(-0.119, -0.031);
  edge.lineTo(-0.119, 0.03);
  edge.quadraticCurveTo(-0.838, 0.023, -1.15, 0.233);
  edge.quadraticCurveTo(-0.953, -0.037, -0.119, -0.031);
  mesh(
    blade,
    new T.ExtrudeGeometry(edge, {
      depth: 0.008,
      bevelThickness: 0.003,
      bevelSize: 0.004,
      bevelSegments: 2,
    }),
    steel,
    0,
    0,
    0,
  ).rotation.y = -PI / 2;
  cord(
    blade,
    brass,
    [
      [0, 0.103, -0.119],
      [0, 0.099, 0.06],
      [0, 0, 0.11],
    ],
    0.012,
  );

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
  function pose(
    t,
    stride,
    speed,
    strike,
    defend,
    climb,
    ready = false,
    sweep = false,
    follow = 0,
  ) {
    contact.visible =
      !climb &&
      root.position.y - height(root.position.x, root.position.z) < 0.15;
    contact.position.y =
      0.027 + height(root.position.x, root.position.z) - root.position.y;
    let cycle = sin(stride) * speed;
    body.position.z = 0;
    body.rotation.z = 0;
    head.rotation.x = 0;
    const load = speed * cos(2 * stride - 0.34);
    body.position.x = 0.032 * cycle;
    body.rotation.z = -0.042 * cycle;
    head.rotation.z = 0.032 * cycle;
    body.position.y =
      0.991 - 0.033 * load - 0.021 * (1 - speed) + 0.007 * sin(3 * t);
    head.rotation.x = speed * 0.088 + 0.016 * load;
    body.rotation.x = -speed * 0.14;
    body.rotation.y =
      cycle * 0.106 + strike * (id === 0 && combo === 1 ? -0.95 : 0.91);
    blade.rotation.y = 0;
    blade.rotation.z = strike * (id === 0 && combo === 1 ? -0.89 : 0.84);
    blade.rotation.x = -0.38 - strike * 0.93;
    arms[1][0].rotation.y = strike * (id === 0 && combo === 1 ? -1.3 : 1.2);
    scarf.rotation.x = -0.19 - speed * (0.53 + sin(t * 13) * 0.18);
    legs.forEach(([hip, knee], i) => {
      let s = i ? 1 : -1,
        step = cycle * s;
      hip.rotation.x = step * (0.54 + 0.19 * speed) + (climb ? 0.6 : 0.04);
      knee.rotation.x =
        -0.1 -
        max(0, cos(stride - 0.21) * speed * s) * (0.67 + 0.43 * speed) -
        (climb ? 0.7 : 0);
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
    if (speed > 0 && !climb && !strike && !defend) {
      for (let i = 0; i < 2; i++) {
        const phase = (stride / (2 * PI) + i * 0.5 + 1) % 1;
        legs[i][1].rotation.x -=
          0.29 * speed * sample(baked.stride.knee, phase);
        arms[i][0].rotation.x += 0.35 * speed * sample(baked.stride.arm, phase);
        arms[i][1].rotation.x += 0.29 * speed;
      }
    }
    // A planted forward foot and a bent back knee keep the blade clear of the guard.
    if (ready && !climb) {
      let stance = 1 - speed * 0.69;
      body.position.y -= 0.062 * stance;
      body.rotation.x -= 0.087 * stance;
      body.rotation.y += 0.24 * stance;
      legs[0][0].rotation.x += 0.51 * stance;
      legs[0][1].rotation.x -= 0.43 * stance;
      legs[1][0].rotation.x -= 0.18 * stance;
      legs[1][1].rotation.x -= 0.2 * stance;
      arms[0][0].rotation.x += defend ? 0 : 0.54 * stance;
      arms[0][1].rotation.x += 0.23 * stance;
      arms[1][0].rotation.x += 0.35 * stance;
      head.rotation.y = -body.rotation.y * 0.61;
      if (sweep) {
        body.position.y -= strike * 0.12;
        body.rotation.y = -1.13 * strike + 1.04 * follow;
        arms[1][0].rotation.x = 0.76;
        arms[1][0].rotation.z = 0.75;
        arms[1][0].rotation.y = -strike * 0.93 + follow * 0.79;
        blade.rotation.x = -1.17;
        blade.rotation.z = -0.35;
      } else if (id >= 2) {
        body.rotation.y -= strike * 1.32 - follow * 0.73;
        arms[1][0].rotation.y = 0.23 * strike + 0.58 * follow;
        arms[1][0].rotation.x = 0.49 + 1.52 * strike + 0.64 * follow;
        blade.rotation.x = -0.54 - strike * 0.76 - follow * 0.96;
      }
    } else head.rotation.y = 0;
    if (id === 0 && attack > 0 && !climb) {
      const move = moves[combo],
        u = 1 - attack / move.duration;
      const arm = arms[1][0],
        forearm = arms[1][1];
      const rest = [body.rotation.y, arm.rotation.x, 0, 0.19, 0.47, -0.63, 0];
      const frames = [
        [0, rest],
        [0.24, move.wind],
        [move.hit, move.contact],
        [0.73, move.finish],
        [1, rest],
      ];
      const k = frames.findIndex(([t]) => t > u);
      const [start, left] = frames[Math.max(0, k - 1)],
        [end, right] = frames[k < 1 ? 1 : k];
      const t = clamp((u - start) / (end - start), 0, 1),
        blend = t * t * (3 - 2 * t);
      const q = left.map((v, i) => v + (right[i] - v) * blend);
      body.rotation.y = q[0];
      arm.rotation.set(q[1], q[2], q[3]);
      forearm.rotation.x = q[4];
      blade.rotation.set(q[5], 0, 0);
      body.rotation.x -= q[6];
      head.rotation.y = -q[0] * 0.68;
      body.position.z = -move.lunge * sin(PI * u);
      legs[0][0].rotation.x += 0.32 * sin(PI * u);
      legs[0][1].rotation.x -= 0.28 * sin(PI * u);
      arms[0][0].rotation.x = 0.52 - q[0] * 0.32;
    }
    if (id === 0 && !climb) {
      const lunge =
        attack > 0
          ? sin(PI * clamp(attack / moves[combo].duration, 0, 1)) ** 2
          : 0;
      body.position.z -= 0.108 * lunge;
      body.rotation.x -= 0.13 * lunge;
      head.rotation.x += 0.09 * lunge;
      if (vertical) {
        legs[0][0].rotation.x += 0.49;
        legs[1][1].rotation.x -= 0.66;
      }
    }
    if (defend && dhal.parent !== arms[0][1]) {
      arms[0][1].add(dhal);
      dhal.position.set(0.13, -0.28, -0.11);
      dhal.rotation.x = 1.36;
    }
    if (!defend && dhal.parent !== body) {
      body.add(dhal);
      dhal.position.set(0, 0.287, 0.208);
      dhal.rotation.x = 0;
    }
  }
  return {
    root,
    pose,
    head,
    name,
    id,
    blade,
    rig: { body, arms, legs, contact, weave, dhal },
    p: root.position,
    hp: 3,
    wait: 0.7,
    phase: 0,
  };
}
const hero = actor(0, 46),
  scout = actor(-20, 29, 1),
  guards = [actor(-12, -9, 2), actor(1, -7, 3), actor(4, -23, 4)];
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
batch(leafGeo, 0xffffff, mobile ? twigs.filter((_, i) => i % 2 === 0) : twigs);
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
// Rajgad is a separate level. Keep only the sky, distant ridges, hero,
// ambient effects and lighting in the shared scene.
const kondhana = new T.Group(),
  rajgad = new T.Group();
for (let o of [...scene.children]) {
  if (
    o === hero.root ||
    o === sky ||
    o === light.target ||
    o === dust ||
    o === marker ||
    o === rim ||
    (o.isLight && !o.isPointLight) ||
    o.geometry?.parameters?.width === 620
  )
    continue;
  kondhana.add(o);
}
scene.add(kondhana, rajgad);
rajgad.visible = false;
const rajObstacles = [
  [-11, -4, 5.4, 4.7],
  [4, -24, 30, 7],
  [14, 7, 4, 6],
  [0, 1, 1.3, 0.76],
];
box(rajgad, stone(62, 62), 0, -0.39, 0, 61, 0.78, 61);
const summit = new T.CylinderGeometry(9, 17, 17, 13);
for (let i = 0; i < 5; i++)
  mesh(
    rajgad,
    summit,
    stone(49, 19),
    -14 + i * 7,
    5,
    -33 - 2 * sin(i),
    1,
    0.97 + 0.12 * cos(i),
    0.84,
  );
for (let i = -2; i <= 2; i++) {
  cyl(rajgad, stone(30, 7), i * 7, 15, -32, 5, 5.5, 5);
  for (let j = 0; j < 16; j++) {
    let a = (j * PI) / 8;
    box(
      rajgad,
      cap,
      i * 7 + 4.7 * sin(a),
      18,
      -32 + 4.7 * cos(a),
      1.2,
      1,
      1,
    ).rotation.y = a;
  }
}
for (let s of [-1, 1]) {
  box(rajgad, stone(60, 2), s * 24, 0.56, 0, 1, 1.38, 50);
  box(rajgad, stone(22, 2), s * 13, 0.56, 24, 22, 1.38, 1);
  for (let j = -22; j < 24; j += 2) {
    box(rajgad, cap, s * 24, 1.6, j, 1, 1, 1);
    if (abs(j) > 2) box(rajgad, cap, j, 1.6, 24, 1, 1, 1);
  }
  cyl(rajgad, stone(19, 5), s * 5, 2.4, 24, 2.8, 5, 2.8);
}
box(rajgad, stone(8, 2), 0, 5, 24, 8, 2, 2);
// A pillared pavilion and stepped spire on the Padmavati plateau.
const temple = group(rajgad, -11, 0, -4);
for (let j = 0; j < 4; j++)
  box(
    temple,
    stone(10, 1),
    0,
    0.15 + j * 0.25,
    0,
    10 - j * 0.47,
    0.27,
    8 - j * 0.38,
  );
for (let i = -1; i <= 1; i++)
  for (let side of [-1, 1]) {
    let x = i * 3.46,
      z = side * 2.65;
    cyl(temple, cap, x, 2.51, z, 0.264, 3.3, 0.264);
    for (let y of [1.18, 1.46, 3.65, 3.99])
      box(temple, cap, x, y, z, 0.74, 0.21, 0.74);
  }
for (let j = 0; j < 7; j++)
  box(
    temple,
    stone(10, 1),
    0,
    4.23 + j * 0.21,
    0,
    10 - j * 1.17,
    0.26,
    8 - j * 0.91,
  );
for (let j = 0; j < 9; j++)
  cyl(
    temple,
    stone(9, 1),
    0,
    5.75 + j * 0.44,
    0,
    1.64 - j * 0.165,
    0.49,
    1.64 - j * 0.165,
  );
oval(temple, brass, 0, 9.79, 0, 0.32, 0.43, 0.32);
for (let [x, z, h] of [
  [-11, -4, 10],
  [1, -32, 18],
  [5, 24, 5],
]) {
  cyl(rajgad, wood, x, h + 2, z, 0.05, 4, 0.05);
  const flagMesh = mesh(
    rajgad,
    new T.PlaneGeometry(3, 1.42, 18, 4).translate(1.5, 0, 0),
    new T.MeshStandardMaterial({ color: 0xf0520f, side: T.DoubleSide }),
    x,
    h + 3,
    z,
  );
  flags.push(flagMesh);
}
for (let side of [-1, 1]) {
  box(rajgad, stone(8, 1), 14, 0.32, 7 + side * 5.8, 8, 0.74, 0.56);
  box(rajgad, stone(12, 1), 14 + side * 3.76, 0.32, 7, 0.56, 0.74, 12);
}
box(rajgad, 0x315164, 14, 0.35, 7, 7.4, 0.1, 11.35);
box(rajgad, wood, 0, 0.86, 1, 2.6, 0.16, 1.33);
for (let x of [-1, 1])
  for (let z of [0.56, 1.44]) box(rajgad, wood, x, 0.41, z, 0.14, 0.84, 0.14);
const dispatch = group(rajgad, 0, 0.97, 1);
box(dispatch, cream, 0, 0, 0, 0.77, 0.025, 0.51);
cyl(dispatch, 0x9f2417, 0, 0.026, 0, 0.084, 0.04, 0.084);
for (let x of [-0.39, 0.39])
  cyl(dispatch, cream, x, 0.018, 0, 0.061, 0.59, 0.061).rotation.x = PI / 2;
for (let x of [-1.01, 1.01]) {
  cyl(rajgad, brass, x, 1.12, 1, 0.058, 0.4, 0.058);
  oval(
    rajgad,
    new T.MeshBasicMaterial({ color: 0xffc275 }),
    x,
    1.39,
    1,
    0.048,
    0.124,
    0.048,
  );
}
place(rajgad, new T.PointLight(0xff9b44, 30, 8), 0, 1.7, 1);
place(rajgad, new T.PointLight(0xff9634, 62, 12), -11, 2.2, -1);

// Broken basalt strata below the upper fort and a winding stone stair.
const crags = [];
for (let i = 0; i < 700; i++) {
  const x = rnd() * 51 - 25,
    y = rnd() * 13,
    r = 0.55 + rnd() * 1.7;
  crags.push([
    x,
    y,
    -16.7 - y * 0.66 - rnd() * 3,
    r * 1.22,
    r * 0.74,
    r * 0.89,
    rnd() * 4,
    [0x403e39, 0x373637, 0x484438, 0x26252a][i % 4],
  ]);
}
rajgad.add(batch(rock, 0xffffff, crags, true));
for (let j = 0; j < 49; j++) {
  const x = 10.5 - 9.1 * sin(j * 0.046);
  box(rajgad, cap, x, j * 0.25, -13.9 - j * 0.232, 2.63, 0.36, 0.76);
}
rajObstacles.push([9, -15, 3.8, 1.7]);
for (let i = 0; i < 3; i++) {
  const x = 6 + i * 1.1;
  box(rajgad, wood, x, 0.56, 1, 1.03, 1.12, 1.04);
  for (let s of [-1, 1])
    box(rajgad, 0x261c18, x + 0.33 * s, 0.56, 1, 0.071, 1.14, 1.08);
}
rajObstacles.push([7.1, 1, 1.96, 1]);
for (let [x, z] of [
  [-7, 9],
  [7, 16],
  [-16, 16],
]) {
  let stand = group(rajgad, x, 0, z);
  for (let j = 0; j < 3; j++) {
    const leg = group(stand);
    leg.rotation.y = (j * PI * 2) / 3;
    cyl(leg, wood, 0.26, 0.54, 0, 0.043, 1.19, 0.043).rotation.z = 0.35;
  }
  mesh(
    stand,
    new T.CylinderGeometry(0.39, 0.13, 0.28, 14),
    0x211c1b,
    0,
    1.15,
    0,
  );
  for (let i = 0; i < 8; i++)
    oval(
      stand,
      new T.MeshBasicMaterial({ color: i % 2 ? 0xff7c16 : 0xffcb59 }),
      0.21 * cos(i * 2),
      1.36,
      0.19 * sin(i * 2),
      0.072,
      0.26 + rnd() * 0.19,
      0.098,
    );
  place(stand, new T.PointLight(0xff7d27, 36, 10), 0, 1.84, 0);
  rajObstacles.push([x, z, 0.66, 0.66]);
}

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
  "Defeat the gate watch",
  "Open Kalyan Darwaza",
  "Defeat the watch captain",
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
missions[-1] = "Read the sealed orders";
points[-1] = [0, 1];
missions[-2] = "Leave by the southern passage";
points[-2] = [0, 22];
// The courier route is part of the same terrain as Kondhana.
const route = [
  [9, 44],
  [-8, 35],
  [9, 24],
  [0, 11],
];
const road = group(kondhana),
  stealth = group(kondhana),
  station = group(kondhana);
const horse = group(kondhana),
  barrel = group(horse, 0, 1.22, 0);
const bay = 0x89442b,
  black = 0x201916,
  leather = 0x42241b,
  clothRed = 0x902e20;
oval(barrel, bay, 0, 0.01, 0, 0.365, 0.417, 0.91);
oval(barrel, bay, 0, 0.036, 0.57, 0.373, 0.411, 0.457);
oval(barrel, bay, 0, 0.052, -0.56, 0.348, 0.434, 0.41);
const neck = group(barrel, 0, 0.19, -0.56);
oval(neck, bay, 0, 0.31, -0.178, 0.202, 0.54, 0.258).rotation.x = -0.51;
for (let i = 0; i < 9; i++)
  oval(
    neck,
    black,
    0,
    0.15 + 0.075 * i,
    0.026 - 0.043 * i,
    0.081,
    0.135,
    0.112,
  ).rotation.x = -0.48;
const muzzle = group(neck, 0, 0.679, -0.362);
muzzle.rotation.x = -0.61;
oval(muzzle, bay, 0, 0, -0.135, 0.161, 0.203, 0.309);
oval(muzzle, bay, 0, -0.039, -0.33, 0.134, 0.134, 0.27);
oval(muzzle, black, 0, -0.044, -0.509, 0.134, 0.106, 0.13);
oval(muzzle, cream, 0, 0.119, -0.298, 0.034, 0.05, 0.175).rotation.x = -0.32;
for (let side of [-1, 1]) {
  oval(
    muzzle,
    bay,
    0.086 * side,
    0.197,
    0.046,
    0.052,
    0.156,
    0.061,
  ).rotation.x = 0.28;
  oval(muzzle, black, 0.148 * side, 0.054, -0.164, 0.024, 0.031, 0.042);
  oval(muzzle, brass, 0.167 * side, 0.061, -0.175, 0.007, 0.009, 0.014);
  oval(muzzle, 0x0d0c0a, 0.095 * side, -0.007, -0.592, 0.026, 0.029, 0.033);
  cord(
    muzzle,
    leather,
    [
      [0.12 * side, 0.1, -0.04],
      [0.16 * side, -0.012, -0.2],
      [0.128 * side, -0.1, -0.451],
    ],
    0.013,
  );
  oval(muzzle, brass, 0.128 * side, -0.087, -0.457, 0.027, 0.027, 0.027);
  cord(
    barrel,
    leather,
    [
      [0.14 * side, 0.487, -1.35],
      [0.24 * side, 0.658, -0.94],
      [0.21 * side, 0.865, -0.41],
    ],
    0.014,
  );
  oval(barrel, clothRed, 0.313 * side, 0.143, 0.07, 0.083, 0.288, 0.459);
  oval(barrel, brass, 0.391 * side, 0.082, 0.09, 0.011, 0.065, 0.067);
}
oval(barrel, leather, 0, 0.409, 0.04, 0.324, 0.083, 0.434);
oval(barrel, leather, 0, 0.467, 0.345, 0.29, 0.102, 0.1);
const tail = group(barrel, 0, 0.22, 0.88);
cord(
  tail,
  black,
  [
    [0, 0, 0],
    [0, -0.31, 0.204],
    [0, -0.79, 0.28],
    [0, -1.07, 0.407],
  ],
  0.078,
);
const feet = [];
for (let side of [-1, 1])
  for (let front of [-1, 1]) {
    const hip = group(barrel, 0.216 * side, 0, 0.603 * front),
      knee = group(hip, 0, -0.593, 0);
    oval(hip, bay, 0, -0.18, 0, 0.139, 0.414, 0.161);
    cyl(hip, bay, 0, -0.43, 0, 0.081, 0.335, 0.08);
    oval(knee, black, 0, 0, 0, 0.083, 0.097, 0.091);
    cyl(knee, black, 0, -0.245, 0, 0.056, 0.497, 0.059);
    cyl(knee, cream, 0, -0.454, 0, 0.065, 0.101, 0.068);
    oval(knee, black, 0, -0.543, -0.036, 0.089, 0.086, 0.123);
    feet.push({ side, front, hip, knee });
  }
let mounted = false,
  saddle = 0,
  gait = 0,
  hoof = 0,
  rideTime = 0,
  post = 0,
  ridingStarted = false,
  patrolTime = 0,
  alarm = 0;
function parkHorse(x, z) {
  horse.position.set(x, height(x, z), z);
  horse.rotation.y = 0;
}
parkHorse(3, 44);
function canRide() {
  return stage === -3 || stage === 0 || stage === 1 || stage === 6;
}
function toggleHorse() {
  if (
    !canRide() ||
    climb ||
    vertical ||
    attack ||
    evade ||
    (saddle > 0 && saddle < 1)
  )
    return;
  if (mounted) {
    const exits = [1, -1].map((s) => [
      p.x + s * cos(horse.rotation.y) * 1.25,
      p.z - s * sin(horse.rotation.y) * 1.25,
    ]);
    const to = exits.find(([x, z]) => free(x, z));
    if (!to) return;
    mounted = false;
    p.set(to[0], height(...to), to[1]);
  } else {
    if (distance(horse.position.x, horse.position.z) > 3.4) {
      const choices = [1, -1, 0].map((s) => [
        p.x + 1.6 * s,
        p.z + (s ? 0 : 1.75),
      ]);
      const spot = choices.find(([x, z]) => free(x, z));
      if (!spot) return;
      parkHorse(...spot);
    }
    if (stage === -3 && !ridingStarted)
      yaw = atan2(
        route[0][0] - horse.position.x,
        horse.position.z - route[0][1],
      );
    mounted = true;
    ridingStarted = true;
    p.copy(horse.position);
    hero.root.rotation.y = horse.rotation.y = -yaw;
  }
  vel.set(0, 0, 0);
  effect(0.19, 290, 0.55);
}
function animateHorse(dt) {
  horse.visible = canRide();
  const pace = mounted ? min(1, vel.length() / 10) : 0;
  saddle = clamp(saddle + dt * (mounted ? 2.5 : -3), 0, 1);
  if (mounted) {
    horse.position.copy(p);
    horse.rotation.y = hero.root.rotation.y;
  }
  gait += dt * pace * 15;
  let beat = Math.floor(gait / PI);
  if (beat !== hoof) {
    effect(0.125, 130, 0.86);
    hoof = beat;
  }
  barrel.position.y =
    1.22 + 0.008 * sin(clock * 2) + 0.068 * pace * abs(sin(gait));
  neck.rotation.x = 0.04 * sin(clock * 1.79) + pace * 0.097 * sin(gait);
  tail.rotation.z = 0.19 * sin(clock * 3.1) + 0.12 * pace * sin(gait);
  tail.rotation.x = -pace * 0.4;
  for (let { side, front, hip, knee } of feet) {
    const a = gait + (side * front > 0 ? PI : 0) + (front > 0 ? 0.35 : 0);
    hip.rotation.x = 0.565 * pace * sin(a);
    knee.rotation.x = front * max(0, cos(a)) * pace * 0.78;
  }
  const { arms, legs, body, contact } = hero.rig;
  legs.forEach(([thigh, shin], i) => {
    thigh.rotation.z = (i ? 1 : -1) * 0.51 * saddle;
    if (saddle) {
      thigh.rotation.x = 0.91 * saddle;
      shin.rotation.x = -1.21 * saddle;
      arms[i][0].rotation.x = 0.73 * saddle;
      arms[i][1].rotation.x = 0.69 * saddle;
    }
  });
  if (saddle) {
    contact.visible = false;
    body.position.y = 0.97 + saddle * (barrel.position.y - 0.34);
    body.rotation.x = -0.2 * saddle - 0.09 * pace;
    body.rotation.z = 0.24 * sin(PI * saddle);
    hero.blade.visible = false;
  } else hero.blade.visible = true;
}
const arches = route.map(([x, z]) => {
  const g = group(road, x, height(x, z) + 1.85, z);
  const ring = mesh(
    g,
    new T.TorusGeometry(1.91, 0.048, 8, 48),
    new T.MeshBasicMaterial({ color: 0xffc669 }),
    0,
    0,
    0,
  );
  for (let s of [-1, 1]) cyl(g, wood, s * 1.93, -0.47, 0, 0.055, 3.52, 0.055);
  return g;
});
// Patrol discs follow the ground directly below the moving sentries.
const patrols = [2, 3].map((id, i) => {
  const a = actor(0, 15, id);
  stealth.add(a.root);
  const disc = mesh(
    stealth,
    new T.RingGeometry(0, 3.45, 48, 7),
    new T.MeshBasicMaterial({
      color: 0xff6231,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    0,
    0,
    0,
  );
  disc.rotation.x = -PI / 2;
  disc.castShadow = false;
  return { a, disc, i };
});
const parcel = group(stealth, -9, height(-9, 28), 28);
box(parcel, leather, 0, 0.33, 0, 1.12, 0.66, 0.68);
box(parcel, cream, 0, 0.69, 0, 0.74, 0.059, 0.47);
for (let s of [-1, 1]) box(parcel, brass, s * 0.402, 0.34, 0, 0.06, 0.7, 0.7);
let signal = [],
  playback = 0,
  entered = 0,
  lit = -1,
  lightTime = 0;
const lamps = [-1, 0, 1].map((i) => {
  const g = group(station, i * 1.67, height(i * 1.67, 30), 30);
  cyl(g, wood, 0, 0.72, 0, 0.105, 1.51, 0.105);
  cyl(g, brass, 0, 1.51, 0, 0.33, 0.21, 0.33);
  const lamp = oval(
    g,
    new T.MeshBasicMaterial({ color: 0xffbd54 }),
    0,
    1.91,
    0,
    0.19,
    0.39,
    0.19,
  );
  return lamp;
});
function resetField(n) {
  mounted = false;
  saddle = 0;
  rideTime = 32;
  post = 0;
  ridingStarted = false;
  patrolTime = alarm = 0;
  hero.blade.visible = true;
  hero.rig.legs.forEach(([l]) => (l.rotation.z = 0));
  road.visible = n === -3;
  stealth.visible = n === -4;
  station.visible = n === -5;
  horse.visible = canRide();
  parkHorse(
    n === -3 ? -1.55 : n === 6 ? 2 : 3,
    n === -3 ? 56 : n === 6 ? -28 : 43,
  );
  signal = [0, 1, 2, Math.floor(Math.random() * 3)];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [signal[i], signal[j]] = [signal[j], signal[i]];
  }
  playback = n === -5 ? 4 : 0;
  entered = 0;
  lit = -1;
  lightTime = 0;
  $("signals").hidden = true;
}
function fieldIntro() {
  checkpoint(-3);
  panel(
    "story",
    "The pass  /  I",
    "COURIER",
    "Ride the ridge",
    "Bhiku’s runner has gone missing. Mount the bay horse and ride through four gold rings in order. The 32-second clock starts when you mount. Steer with movement controls and turn the camera to follow the arrow.",
    "Find the horse",
  );
}
function signalPress(i) {
  if (stage !== -5 || mode !== "play" || playback > 0 || !$("map").hidden)
    return;
  lit = i;
  lightTime = 0.24;
  effect(0.15, 490 + i * 180, 0.58);
  if (i !== signal[entered]) {
    entered = 0;
    playback = 4;
    flash("Try again");
    return;
  }
  entered++;
  if (entered === 4) {
    checkpoint(0);
    panel(
      "story",
      "The pass  /  Clear",
      "ANSWERED",
      "The grove",
      "A lamp answers from the trees. Bhiku has the message. Ride to the grove and dismount to speak to him.",
      "Find Bhiku",
    );
  }
}
function fieldStep(dt) {
  animateHorse(dt);
  if (stage === -3) {
    if (ridingStarted) rideTime -= dt;
    if (rideTime <= 0) {
      panel(
        "lost",
        "The pass  /  I",
        "TOO LATE",
        "The courier",
        "Follow the gold rings in order. Sprint on the straight stretches.",
        "Retry ride",
      );
      return;
    }
    if (mounted && distance(...route[post]) < 2.66) {
      effect(0.22, 870, 0.65);
      post++;
      if (post === route.length) {
        checkpoint(-4);
        panel(
          "story",
          "The pass  /  II",
          "SILENCE",
          "Recover the dispatch",
          "The runner left his satchel beyond two patrols. Slip past the moving red circles. Stay inside one too long and the watch will spot you. Reach the chest and take the dispatch.",
          "Move quietly",
        );
        return;
      }
    }
    arches.forEach((g, i) => {
      g.visible = i === post;
      g.rotation.y = atan2(p.x - g.position.x, p.z - g.position.z);
      g.scale.setScalar(1 + 0.042 * sin(clock * 4));
    });
  } else if (stage === -4) {
    patrolTime += dt;
    let danger = false;
    for (const { a, disc, i } of patrols) {
      const t = patrolTime * (i ? 0.82 : 0.64) + i * PI,
        x = -4 + 8 * sin(t),
        z = 16 + 6 * i;
      a.p.set(x, height(x, z), z);
      a.root.rotation.y = (-PI / 2) * Math.sign(cos(t));
      a.pose(clock, patrolTime * 9, 0.72, 0, false, false);
      disc.position.set(x, 0, z);
      const pos = disc.geometry.attributes.position;
      for (let k = 0; k < pos.count; k++)
        pos.setZ(k, height(x + pos.getX(k), z - pos.getY(k)) + 0.088);
      pos.needsUpdate = true;
      if (distance(x, z) < 3.45) danger = true;
    }
    alarm = clamp(alarm + (danger ? dt * 0.9 : -dt * 0.5), 0, 1);
    if (alarm >= 1)
      panel(
        "lost",
        "The pass  /  II",
        "SPOTTED",
        "Patrol alerted",
        "Wait for the patrols to separate or circle around the edges of the red zones.",
        "Retry crossing",
      );
  } else if (stage === -5) {
    playback = max(0, playback - dt);
    lightTime = max(0, lightTime - dt);
    const elapsed = 3.4 - playback,
      active =
        playback > 0
          ? elapsed >= 0 && elapsed % 0.85 < 0.57
            ? signal[Math.floor(elapsed / 0.85)]
            : -1
          : lightTime
            ? lit
            : -1;
    lamps.forEach((lamp, i) => {
      lamp.visible = i === active;
      lamp.scale.y = 0.35 + 0.08 * sin(clock * 17);
      $("lamp" + i).className = i === active ? "lit" : "";
    });
    const { arms, body } = hero.rig;
    if (!playback && lightTime) {
      arms[1][0].rotation.x = 1.5;
      body.rotation.y = (1 - lit) * 0.48;
    }
  }
}

missions[-3] = "Ride through the gold rings";
missions[-4] = "Recover the dispatch";
missions[-5] = "Repeat the lantern signal";
points[-4] = [-9, 28];
// Fictional epilogue. The assault runs only during active gameplay.
missions[8] = "Defend Kalyan Darwaza";
missions[9] = "Defeat the commander";
const defendingFort = () => stage === 8 || stage === 9;
let integrity = 100,
  waveDelay = 0,
  filmTime = 0,
  shotIndex = -1;
const lines = [
  [
    "I   /   The lower trail",
    "Under cover of darkness, a Mughal column climbs towards Kalyan Darwaza.",
  ],
  [
    "II   /   Bhiku",
    "“Keshav! The last families are still on the steps. If that gate falls, they have nowhere to run.”",
  ],
  [
    "III   /   Keshav",
    "“Get them inside, Bhiku. I’ll hold the road. Har Har Mahadev!”",
  ],
];
const firelight = new T.PointLight(0xff913e, 2.1, 6);
scene.add(firelight);
firelight.visible = false;
function beginFilm() {
  checkpoint(8);
  stopKeys();
  mode = "film";
  filmTime = 0;
  shotIndex = -1;
  $("hud").hidden = $("menu").hidden = true;
  $("film").hidden = false;
  firelight.visible = true;
  scout.p.set(-0.86, height(-0.86, 6), 6);
  scout.root.rotation.y = 3.76;
  if (window.AudioContext) {
    sound ??= new AudioContext();
    sound.resume();
  }
}
function finishFilm() {
  if (mode !== "film") return;
  $("film").hidden = true;
  firelight.visible = false;
  scout.p.set(-20, height(-20, 29), 29);
  scout.root.rotation.y = PI;
  checkpoint(8);
  panel(
    "story",
    "Fictional epilogue   /   Kondhana",
    "SWARAJYA",
    "Hold Kalyan Darwaza",
    "Intercept the two soldiers before they break the gate. Get within five metres to draw them into combat. Then face their commander. If you retreat, they will return to the gate.",
    "Defend the gate",
  );
}
$("defendStart").onclick = beginFilm;
$("skip").onclick = finishFilm;
function filmFrame(dt) {
  filmTime += dt;
  if (filmTime >= 16) {
    finishFilm();
    return;
  }
  const i = filmTime < 5 ? 0 : filmTime < 11 ? 1 : 2;
  if (shotIndex !== i) {
    shotIndex = i;
    $("slate").textContent = lines[i][0];
    $("dialogue").textContent = lines[i][1];
    effect(0.7, i === 2 ? 720 : 145, 0.65);
  }
  const u = (filmTime - [0, 5, 11][i]) / [5, 6, 5][i],
    s = u * u * (3 - 2 * u);
  $("film").style.boxShadow =
    "inset 0 0 0 100vmax rgba(0,0,0," + max(0, 1 - 12 * min(u, 1 - u)) + ")";
  hero.pose(clock, 0, 0, 0, false, false, true);
  scout.pose(clock, 0, 0, 0, false, false);
  if (i === 0) {
    for (let j = 0; j < 2; j++) {
      const a = guards[j],
        x = j ? 1.1 : -0.7,
        z = 26 + 2 * j - 8 * u;
      a.p.set(x, height(x, z), z);
      a.root.rotation.y = 0;
      a.pose(clock, filmTime * 7 + j, 0.68, 0, false, false, true);
    }
    const a = guards[0].p;
    firelight.position.copy(a).add(new V(-1, 2, -1));
    camera.position.set(-3 + 4 * s, a.y + 1.95 - 1.3 * s, a.z - 4);
    camera.lookAt(-0.35, a.y + 1.23, a.z);
  } else if (i === 1) {
    const b = scout.p;
    hero.root.visible = false;
    camera.position.set(0.5 - 0.55 * s, b.y + 1.64, b.z + 2.1 - 0.6 * s);
    camera.lookAt(b.x + 0.12, b.y + 1.48, b.z);
    firelight.position.copy(b).add(new V(1, 2, 1.3));
    scout.head.rotation.x = 0.13 * sin(u * PI * 4);
    scout.rig.arms[0][0].rotation.x = 1.35 * sin(PI * u);
  } else {
    firelight.position.copy(p).add(new V(-1, 2, 1.4));
    camera.position.set(
      -0.85 + 2 * s,
      p.y + 1.51 - 0.58 * s,
      p.z + 1.7 + 1.4 * s,
    );
    camera.lookAt(p.x, p.y + 1.49 - 0.21 * s, p.z);
    hero.rig.arms[1][0].rotation.x = 0.45 + 1.65 * sin(PI * u);
    hero.rig.arms[1][1].rotation.x = 0.64;
    hero.blade.rotation.x = -0.9;
  }
}
function deployRaid(n) {
  integrity = 100;
  waveDelay = 0;
  yaw = PI;
  hero.root.rotation.y = PI;
  guards.forEach((a, i) => {
    const x = [-2, 3, 0][i],
      z = [18, 22, 21][i];
    a.p.set(x, height(x, z), z);
    a.root.rotation.y = 0;
    a.hp = (n === 8 ? i < 2 : i === 2) ? a.maximum : 0;
    a.root.visible = a.hp > 0;
    a.name = ["Vanguard", "Raider", "Commander"][i];
    a.rig.weave.color.set([0x49314e, 0x115656, 0x7b2129][i]);
    a.breach = 0;
  });
}
// Soldiers abandon their march to engage a nearby defender.
function advanceRaid(a, dt) {
  const d = hypot(a.p.x, a.p.z - 1.65);
  a.root.rotation.y = atan2(a.p.x, a.p.z - 1.65);
  a.phase += dt * 8;
  if (d > 1.25) {
    const step = min(d - 1.25, dt * (stage === 9 ? 3.2 : 2.35)) / d;
    a.p.x *= 1 - step;
    a.p.z += (1.65 - a.p.z) * step;
    a.p.y = height(a.p.x, a.p.z);
    a.pose(clock, a.phase, 0.76, 0, false, false, true);
  } else {
    a.breach += dt;
    a.pose(clock, 0, 0, sin(PI * a.breach), false, false, true);
    if (a.breach >= 1) {
      a.breach = 0;
      integrity = max(0, integrity - (stage === 9 ? 25 : 12));
      effect(0.38, 175, 0.95);
      flash("Gate under attack!");
      if (!integrity)
        lose(
          "The gate was breached. Close the distance to pull attackers away from the doors.",
        );
    }
  }
}
function raidStep(dt) {
  if (!defendingFort() || mode !== "play" || living().length) return;
  waveDelay += dt;
  if (waveDelay < 1.38) return;
  if (stage === 8) {
    checkpoint(9);
    panel(
      "story",
      "Swarajya   /   Second wave",
      "THE COMMANDER",
      "Bhiku has barred the gate",
      "The families are inside. Bhiku braces the doors with a fresh beam. One last attacker climbs the road. Watch for his sweep and dodge sideways.",
      "Face the commander",
    );
  } else {
    checkpoint(6);
    panel(
      "victory",
      "Swarajya   /   Dawn",
      "GATE HELD",
      "The families are safe",
      "As the last sword falls silent, Bhiku lifts the bar. A child hands Keshav a brass cup of water. For the first time all night, he lets go of his sword.",
      "Explore Kondhana",
    );
  }
}

// The descent shares the fort terrain. Village collision and actors belong only to this chapter.
const descending = () => stage >= 10 && stage <= 16;
const village = group(scene),
  huts = [],
  residents = [];
village.visible = false;
const lampGlow = new T.MeshBasicMaterial({ color: 0xffbc58 });
function house(x, z, side, tint) {
  const h = group(village, x, height(x, z), z);
  h.rotation.y = (-side * PI) / 2;
  huts.push([x, z, 2.65, 3.18]);
  box(h, 0x514339, 0, -0.46, 0, 5.95, 1.55, 4.75);
  box(h, tint, 0, 1.49, 0, 5.7, 2.54, 4.4);
  for (const y of [0.42, 2.48]) box(h, wood, 0, y, 2.24, 5.74, 0.12, 0.11);
  for (let i = -2; i <= 2; i++)
    box(h, 0x543224, i * 0.2, 1.27, 2.37, 0.178, 1.89, 0.05);
  for (const y of [0.62, 1.85]) box(h, wood, 0, y, 2.41, 1.12, 0.113, 0.044);
  oval(h, brass, 0.29, 1.13, 2.44, 0.067, 0.067, 0.05);
  for (const s of [-1, 1]) {
    box(h, wood, s * 2.37, 2.16, 2.49, 0.11, 0.94, 0.11).rotation.z = -s * 0.8;
    box(h, wood, s * 1.7, 1.69, 2.37, 0.96, 0.06, 0.056);
  }
  for (let sign of [-1, 1]) {
    box(h, 0x813926, 0, 3.17, sign * 1.36, 6.48, 0.18, 3.08).rotation.x =
      sign * 0.44;
    for (let j = -8; j <= 8; j++)
      box(
        h,
        0x9c482e,
        j * 0.38,
        3.26,
        sign * 1.36,
        0.074,
        0.084,
        3.06,
      ).rotation.x = sign * 0.44;
    box(h, wood, sign * 2.65, 1.37, 2.48, 0.15, 2.8, 0.15);
    box(h, wood, sign * 1.71, 1.67, 2.23, 1.15, 1.07, 0.09);
    box(h, lampGlow, sign * 1.71, 1.67, 2.29, 0.88, 0.79, 0.05);
    for (let j = -1; j <= 1; j++)
      box(h, wood, sign * 1.71 + j * 0.24, 1.67, 2.34, 0.052, 0.84, 0.045);
  }
  box(h, wood, 0, 3.91, 0, 6.54, 0.2, 0.22);
  box(h, wood, 0, 1.3, 2.23, 1.36, 2.18, 0.14);
  box(h, 0x211915, 0, 1.25, 2.31, 1.05, 1.99, 0.055);
  box(h, 0x685345, 0, 0.06, 2.59, 1.93, 0.49, 0.87);
  for (let j = 0; j < 3; j++)
    oval(h, 0xab5636, 1.1 + j * 0.45, 0.48, 2.61, 0.21, 0.3, 0.2);
}
for (let s of [-1, 1])
  for (let i = 0; i < 3; i++)
    house(
      8.5 * s,
      43 + i * 8 + s,
      s,
      [0xd8a669, 0xc3794f, 0xd3b888][(i + (s > 0 ? 1 : 0)) % 3],
    );
const kiln = group(village, -4.6, height(-4.6, 41), 41);
huts.push([-4.6, 41, 1.15, 1.15]);
cyl(kiln, 0x9c5234, 0, 0.09, 0, 0.91, 1.24, 0.91);
oval(kiln, 0xc07142, 0, 0.7, 0, 0.91, 0.62, 0.91);
cyl(kiln, 0x633c2f, 0, 1.41, 0, 0.22, 0.54, 0.22);
oval(kiln, 0x36241d, 0.83, 0.36, 0, 0.14, 0.42, 0.42);
oval(kiln, lampGlow, 0.91, 0.28, 0, 0.12, 0.23, 0.3);
for (let side of [-1, 1]) {
  for (let j = 0; j < 7; j++) {
    const z = 14 + j * 3.3,
      x = side * 5.9 + 3 * sin(z * 0.12);
    for (let k = 0; k < 3; k++)
      oval(
        village,
        0x605954,
        x + 0.15 * k,
        height(x, z + k) - 0.28,
        z + k,
        1,
        0.65 + k * 0.2,
        0.9,
      );
  }
}
function ringBell() {
  if (!sound) return;
  for (const hz of [485, 985, 1430]) {
    const o = sound.createOscillator(),
      gain = sound.createGain();
    o.frequency.value = hz;
    gain.gain.setValueAtTime(0.065, sound.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + 2);
    o.connect(gain).connect(sound.destination);
    o.start();
    o.stop(sound.currentTime + 2);
  }
}

const well = group(village, 3.6, height(3.6, 52), 52);
huts.push([3.6, 52, 1.39, 1.39]);
cyl(well, 0x69615a, 0, -0.1, 0, 1.06, 1.74, 1.06);
cyl(well, 0x17363a, 0, 0.78, 0, 0.86, 0.04, 0.86);
for (let i = 0; i < 14; i++) {
  const a = (i * PI) / 7;
  box(
    well,
    0x897567,
    0.96 * sin(a),
    0.89,
    0.96 * cos(a),
    0.415,
    0.23,
    0.28,
  ).rotation.y = a;
}
for (const s of [-1, 1]) box(well, wood, s * 0.93, 1.54, 0, 0.14, 2.48, 0.15);
box(well, wood, 0, 2.76, 0, 2.36, 0.14, 0.2);
cyl(well, 0x996739, 0, 1.97, 0, 0.024, 1.55, 0.024);
cyl(well, wood, 0, 1.22, 0, 0.21, 0.34, 0.21);
for (let z of [12, 23, 34, 43, 50, 58]) {
  const x = z < 40 ? 3 * sin(z * 0.12) + 2.8 : -4.65;
  const post = group(village, x, height(x, z), z);
  cyl(post, wood, 0, 0.87, 0, 0.065, 1.86, 0.065);
  box(post, lampGlow, 0, 1.92, 0, 0.27, 0.38, 0.27);
  box(post, wood, 0, 2.14, 0, 0.4, 0.07, 0.4);
  if (z >= 43) place(post, new T.PointLight(0xffb459, 1.45, 8), 0, 1.9, 0);
}
const villageLight = new T.HemisphereLight(0xffe0b2, 0xd79c84, 0.67);
village.add(villageLight);
cast.push(
  [
    "Ganu",
    0xad6242,
    0x281715,
    0xc07736,
    0xe1c495,
    0.083,
    0.014,
    0.043,
    0.035,
    0.99,
  ],
  [
    "Soma",
    0x965738,
    0x241911,
    0x46817b,
    0x9d3026,
    0.069,
    0.003,
    0.049,
    0.011,
    1.04,
  ],
  [
    "Patil",
    0xb0764d,
    0xb6aea2,
    0xe7d6af,
    0xb45d20,
    0.092,
    0.008,
    0.052,
    0.085,
    0.94,
  ],
);
const conversations = [
  [
    "Ganu",
    "The potter",
    "I spotted the patrol from my kiln. Soma is gathering the last grain sacks near the well. Tell him the road to the fort is clear.",
    "Find Soma",
  ],
  [
    "Soma",
    "The farmer",
    "The grain can wait. I’ll take the families up the trail. Patil is at the far end of the lane. Tell him to ring the bell.",
    "Find Patil",
  ],
  [
    "Patil",
    "The village head",
    "Hear that bell? Every household knows to leave by the upper path. You gave us time to get everyone out. The village will remember.",
    "Explore the village",
  ],
];
for (const [i, [x, z]] of [
  [-3, 43],
  [2, 49],
  [-1, 58],
].entries()) {
  const a = actor(x, z, i + 5);
  village.add(a.root);
  a.blade.visible = a.rig.dhal.visible = false;
  a.home = [x, z];
  residents.push(a);
}
const bell = group(village, -2.8, height(-2.8, 58), 58);
box(bell, wood, -0.6, 1.35, 0, 0.13, 2.9, 0.13);
box(bell, wood, 0, 2.73, 0, 1.45, 0.12, 0.14);
const chime = group(bell, 0, 2.7, 0);
mesh(chime, new T.CylinderGeometry(0.13, 0.38, 0.49, 16), brass, 0, -0.35, 0);
oval(chime, brass, 0, -0.65, 0, 0.078, 0.107, 0.078);
let talking = -1;
const roadStops = [
  [1.6, 10],
  [0.3, 25],
  [-2.8, 38],
];
const descentSpawns = [
  [0, -4],
  [2, 12],
  [0, 26],
  [0, 39],
  [0, 44],
  [0, 50],
  [0, 56],
];
const directions = [
  "Clear the Mughal scout at the gate",
  "Break the hillside ambush",
  "Defeat the officer at the village",
  "Speak to Ganu by the kiln",
  "Find Soma near the well",
  "Warn Patil at the bell",
  "Explore the village",
];
directions.forEach((line, i) => (missions[10 + i] = line));
function setupDescent() {
  yaw = PI;
  hero.root.rotation.y = PI;
  guards.forEach((a, i) => {
    const [x, z] = roadStops[i];
    a.p.set(x, height(x, z), z);
    a.root.rotation.y = 0;
    a.name = ["Mughal scout", "Hill swordsman", "Mughal officer"][i];
    a.hp = stage <= 10 + i ? a.maximum : 0;
    a.root.visible = !!a.hp;
  });
}
function villageStep() {
  residents.forEach((a, i) => {
    const [x, z] = a.home;
    const t = clock * 0.85 + i * 2,
      near = distance(x, z) < 4;
    const walk = near ? 0 : [0.42, 0.82, 0.35][i];
    a.p.x = x + walk * sin(t);
    a.p.y = height(a.p.x, z);
    const facing = near
      ? atan2(a.p.x - p.x, z - p.z)
      : walk
        ? (-PI / 2) * Math.sign(cos(t))
        : sin(t) * 0.5;
    const turn = facing - a.root.rotation.y;
    a.root.rotation.y += atan2(sin(turn), cos(turn)) * 0.11;
    a.pose(clock, clock * 6, walk * abs(cos(t)), 0, false, false);
    a.rig.arms[0][0].rotation.x = near ? 0.86 + 0.32 * sin(clock * 3) : 0.23;
    a.head.rotation.x = near ? 0.095 * sin(clock * 4) : 0;
  });
  chime.rotation.z = stage === 16 ? 0.47 * sin(clock * 5) : 0;
}
function localTarget() {
  return stage === 16
    ? residents.reduce((a, b) =>
        a.p.distanceTo(p) < b.p.distanceTo(p) ? a : b,
      )
    : residents[stage - 13];
}
function speak() {
  if (stage < 13) return;
  const a = localTarget();
  if (distance(a.p.x, a.p.z) > 3.2) return;
  talking = residents.indexOf(a);
  const [name, role, text, cta] = conversations[talking];
  const done = stage === 16;
  if (!done) {
    progress(stage + 1);
    if (stage === 16) ringBell();
  }
  panel(
    "conversation",
    role,
    name.toUpperCase(),
    done
      ? "The lower village"
      : stage === 16
        ? "The road is safe"
        : "The warning",
    done
      ? [
          "My kiln will still be here when we return.",
          "We can sow again after the rains.",
          "You kept the upper trail open. Thank you, Keshav.",
        ][talking]
      : text,
    done ? "Return" : cta,
  );
  if (stage === 16) $("watchStart").hidden = false;
}
$("descentStart").onclick = () => {
  checkpoint(10);
  panel(
    "orders",
    "Fictional dispatch  /  Kondhana",
    "THE DESCENT",
    "Counsel from Chhatrapati Shivaji Maharaj",
    "Keshav, look down from the gate. Every lamp is a family. Draw the soldiers up the narrow path one at a time. Keep the road open, then carry word to the village. Victory means bringing our people home.",
    "Descend to the village",
  );
};

// A fictional return journey up the existing Kondhana road.
const watch = () => stage >= 17 && stage <= 20;
const chapters = [
  [
    "The last light",
    "Soma counts the families twice. One cart is missing. ‘एकही माणूस मागे नको.’ Leave no one behind. Run uphill through all three gold markers before the trail goes dark.",
    18,
    [0, 56],
  ],
  [
    "Cut the cordon",
    "A strip of blue cloth hangs from a thorn. Ganu tied it there to mark the cart’s hiding place. Break the two-man cordon before the patrol returns.",
    48,
    [-2, 37],
  ],
  [
    "The narrow road",
    "The axle has split. Soma leads the children uphill on foot. Hold the gold circle for 12 seconds while they cross. Leaving it costs progress. ‘रास्ता खुला रखो!’",
    36,
    [2, 14],
  ],
  [
    "Before the bell",
    "The last child reaches the gate, clutching Ganu’s blue cloth. A captain and two guards still bar the way. Defeat all three before the gate shuts.",
    85,
    [0, 3],
  ],
];
chapters.forEach(([name], i) => (missions[17 + i] = name));
const marks = [
  [-3, 38],
  [3, 14],
  [0, 3],
];
const band = [0xb64a23, 0x526849, 0x9c6e38, 0x426071].map((color, i) => {
  const a = actor(0, 0, 1);
  a.root.visible = false;
  a.root.scale.setScalar(0.95 + 0.025 * i);
  a.rig.weave.color.set(color);
  // A blue ribbon identifies the search party.
  const arm = a.rig.arms[i % 2][0];
  cyl(arm, 0x29689b, 0, -0.14, 0, 0.09, 0.068, 0.09);
  cyl(arm, brass, 0, -0.175, 0, 0.091, 0.009, 0.091);
  return a;
});
const circle = mesh(
  scene,
  new T.RingGeometry(3.8, 4, 64),
  new T.MeshBasicMaterial({ color: 0xffbb48, side: T.DoubleSide }),
  0,
  0,
  0,
);
circle.rotation.x = -PI / 2;
circle.visible = false;
let remaining, markIndex, held;
function setupWatch() {
  const [, , limit, [x, z]] = chapters[stage - 17];
  p.set(x, height(x, z), z);
  remaining = limit;
  markIndex = held = 0;
  circle.position.set(2, 0, 12);
  const edge = circle.geometry.attributes.position;
  for (let j = 0; j < edge.count; j++)
    edge.setZ(j, height(2 + edge.getX(j), 12 - edge.getY(j)) + 0.09);
  edge.needsUpdate = true;
  circle.geometry.computeBoundingSphere();
  guards.forEach((a, i) => {
    const [gx, gz] = [
      [0, 0],
      [0, 26],
      [3, 6],
      [0, -7],
    ][stage - 17];
    a.p.set(
      gx + i * 2 - 1,
      height(gx + i * 2 - 1, gz - i * (stage === 20 ? 6 : 2)),
      gz - i * (stage === 20 ? 6 : 2),
    );
    a.maximum = [6, 7, 14][i];
    a.hp = stage === 17 || (stage === 18 && i === 2) ? 0 : a.maximum;
    a.root.visible = !!a.hp;
    a.root.rotation.y = PI;
  });
  band.forEach((a, i) => {
    const bx = x + (i % 2 ? 1 : -1) * (1.6 + i * 0.23),
      bz = z + 1 + Math.floor(i / 2) * 1.6;
    a.p.set(bx, height(bx, bz), bz);
    a.phase = i;
    a.wait = i * 0.6;
    a.root.rotation.y = 0;
  });
}
function briefing(n) {
  checkpoint(n);
  const [title, line, limit] = chapters[n - 17];
  panel(
    "watch",
    "FICTIONAL EPILOGUE   /   HARD   " + (n - 16) + " OF 4",
    title.toUpperCase(),
    "The Missing Cart   ·   " + limit + " seconds",
    line,
    "Move out",
  );
}
$("watchStart").onclick = () => briefing(17);
function watchStep(dt) {
  remaining -= dt;
  if (remaining <= 0)
    return lose("Time ran out. Regroup and try the crossing again.");
  if (stage === 17 && distance(...marks[markIndex]) < 3) {
    if (++markIndex === 3) return briefing(18);
    flash("Trail marked  ·  " + markIndex + "/3");
  }
  if (stage === 19) {
    held = clamp(held + dt * (distance(2, 12) <= 4 ? 1 : -0.6), 0, 12);
    if (held >= 12) return briefing(20);
  }
  if ((stage === 18 || stage === 20) && !living().length) {
    if (stage === 18) return briefing(19);
    checkpoint(16);
    ringBell();
    return panel(
      "watch",
      "THE MISSING CART   /   COMPLETE",
      "ALL ACCOUNTED FOR",
      "Lower village · Dawn",
      "Ganu knots the blue cloth around the bell rope. This time Soma counts every family. ‘सगळे सुखरूप आहेत.’ Everyone is safe. Keshav passes the rope to the youngest child, and the valley answers.",
      "Explore the village",
    );
  }
  moveBand(dt);
}
function moveBand(dt) {
  const foes = living();
  band.forEach((a, i) => {
    const foe = inRain()
      ? sortie.charge > 0 && foes.length
        ? foes[i % foes.length]
        : null
      : foes.length > 1
        ? foes[1 + (i % (foes.length - 1))]
        : null;
    const flank = inRain() && foe;
    const bearing = flank
      ? atan2(p.x - foe.p.x, p.z - foe.p.z) +
        (i % 2 ? 1 : -1) * (1.22 + Math.floor(i / 2) * 1.12)
      : 0;
    const x = foe
        ? foe.p.x + (flank ? 1.42 * sin(bearing) : 0)
        : p.x + (i % 2 ? 1 : -1) * (1.5 + i * 0.32),
      z = foe
        ? foe.p.z + (flank ? 1.42 * cos(bearing) : 0)
        : p.z + 1.8 + Math.floor(i / 2) * 1.6;
    const dx = x - a.p.x,
      dz = z - a.p.z,
      d = hypot(dx, dz);
    const step = min(
      dt * (flank ? 8 : 6.9),
      max(0, d - (foe && !flank ? 1.45 : 0.18)),
    );
    if (d > 0.2 || flank) {
      const angle =
        (flank ? atan2(a.p.x - foe.p.x, a.p.z - foe.p.z) : atan2(-dx, -dz)) -
        a.root.rotation.y;
      a.root.rotation.y += atan2(sin(angle), cos(angle)) * min(1, dt * 9);
    }
    const nx = a.p.x + (dx * step) / (d || 1),
      nz = a.p.z + (dz * step) / (d || 1);
    if (free(nx, a.p.z)) a.p.x = nx;
    if (free(a.p.x, nz)) a.p.z = nz;
    a.p.y = height(a.p.x, a.p.z);
    a.phase += step * 2;
    a.wait = max(0, a.wait - dt);
    const close = foe && (flank ? a.p.distanceTo(foe.p) : d) < 2;
    if (close && a.wait <= 0) {
      if (inRain() && !sortie.connected) {
        sortie.connected = true;
        foe.windup = 0;
        foe.stun = 1.65;
        foe.recoil = 0.22;
        clash(foe, a.p);
        flash("Line broken · Attack");
      }
      if (i === 0 || i === 1) foe.hp = max(1, foe.hp - 1);
      foe.posture = min(100, foe.posture + 16);
      a.wait = 2.6;
    }
    a.pose(
      clock + i,
      a.phase,
      min(1, step / (dt * 5 || 1)),
      close && a.wait > 2 ? sin(((2.6 - a.wait) * PI) / 0.6) : 0,
      false,
      false,
      !!foe,
    );
  });
}

// Black Rain is a self-contained sortie. Keep the campaign save intact.
const inRain = () => stage === 21 || stage === 22;
missions[21] = "Rescue the scout";
missions[22] = "Break the captain's line";
const storm = group(scene),
  pyre = group(storm, -11, 0, -15);
storm.visible = false;
const coals = group(pyre, 0, 1.55, 0);
for (let i = 0; i < 4; i++) {
  const a = (i * PI) / 2;
  cyl(pyre, wood, 0.45 * cos(a), 0.69, 0.45 * sin(a), 0.075, 1.4, 0.075);
  box(pyre, brass, 0, 1.3, 0, 1.22, 0.095, 0.09).rotation.y = a + PI / 4;
}
cyl(pyre, 0x342421, 0, 1.42, 0, 0.72, 0.29, 0.72);
const glow = place(coals, new T.PointLight(0xff671b, 16, 10), 0, 0.8, 0);
const tongues = Array.from({ length: 9 }, (_, i) =>
  mesh(
    coals,
    new T.ConeGeometry(0.21, 1, 7),
    new T.MeshBasicMaterial({ color: i % 2 ? 0xff6b12 : 0xffce54 }),
    0.34 * sin(i * 4),
    0.46,
    0.34 * cos(i * 4),
  ),
);
const postRoot = group(storm, 6, 0, -22);
cyl(postRoot, wood, 0, 1.25, -0.42, 0.135, 2.5, 0.135);
box(postRoot, wood, 0, 1.48, -0.42, 2.1, 0.14, 0.16);
const bonds = group(postRoot);
for (let i = 0; i < 4; i++)
  cyl(bonds, 0xb58748, 0, 0.68 + i * 0.063, -0.16, 0.36, 0.05, 0.42);
const captive = actor(6, -22, 1);
storm.add(captive.root);
captive.rig.weave.color.set(0x3f7490);
const sentryFans = [0, 1].map(() => {
  const fan = mesh(
    storm,
    new T.CircleGeometry(9, 36, PI / 2 - 0.59, 1.18),
    new T.MeshBasicMaterial({
      color: 0xff8642,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    0,
    0.046,
    0,
  );
  fan.rotation.order = "YXZ";
  fan.rotation.x = -PI / 2;
  return fan;
});
const rainLines = new T.BufferGeometry(),
  drops = new Float32Array((mobile ? 450 : 1350) * 6);
for (let i = 0; i < drops.length; i += 6) {
  drops[i] = Math.random() * 48 - 24;
  drops[i + 1] = Math.random() * 19;
  drops[i + 2] = Math.random() * 46 - 23;
}
rainLines.setAttribute("position", new T.BufferAttribute(drops, 3));
const shower = new T.LineSegments(
  rainLines,
  new T.LineBasicMaterial({
    color: 0xa4c6e7,
    opacity: 0.31,
    transparent: true,
    depthWrite: false,
  }),
);
shower.frustumCulled = false;
storm.add(shower);
const shock = mesh(
  storm,
  new T.RingGeometry(0.92, 1, 64),
  new T.MeshBasicMaterial({ color: 0xffbb56, side: T.DoubleSide }),
  0,
  0.085,
  0,
);
shock.rotation.x = -PI / 2;
shock.castShadow = false;
const volley = group(storm);
const danger = mesh(
  volley,
  new T.RingGeometry(2.55, 2.7, 64),
  new T.MeshBasicMaterial({ color: 0xff4120, side: T.DoubleSide }),
  0,
  0.07,
  0,
);
danger.rotation.x = -PI / 2;
const pulse = mesh(
  volley,
  new T.CircleGeometry(2.6, 48),
  new T.MeshBasicMaterial({
    color: 0xff4c1c,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  }),
  0,
  0.06,
  0,
);
pulse.rotation.x = -PI / 2;
const shafts = Array.from({ length: 23 }, (_, i) => {
  const a = group(
    volley,
    Math.sqrt(i) * 0.54 * cos(i * 2.4),
    0,
    Math.sqrt(i) * 0.54 * sin(i * 2.4),
  );
  cyl(a, wood, 0, 0.45, 0, 0.023, 1, 0.023);
  box(a, 0xffcb90, 0, 0.85, 0, 0.11, 0.23, 0.025);
  a.rotation.x = -0.5;
  return a;
});
let sortie, rainSave;
function rainSetup() {
  const freed = stage === 22;
  shock.visible = false;
  guards[2].slam = guards[2].usedSlam = false;
  sortie = {
    time: 0,
    alert: freed,
    sight: 0,
    dark: freed && rainSave.dark,
    called: false,
    cool: 0,
    charge: 0,
    slow: 0,
    arrows: 4,
    impact: -1,
    finish: 0,
    furious: false,
    quiet: freed && rainSave.quiet,
  };
  p.set(freed ? 6 : 0, 0, freed ? -22 : -5);
  if (freed) yaw = -0.55;
  lock = freed;
  bonds.visible = !freed;
  captive.root.visible = true;
  captive.p.set(6, 0, -22);
  captive.root.rotation.y = PI;
  coals.visible = !sortie.dark;
  volley.visible = false;
  sentryFans.forEach((o) => (o.visible = false));
  guards.forEach((a, i) => {
    a.p.set([-4, 5, 0][i], 0, [-11, -16, -32][i]);
    a.maximum = [5, 6, 19][i];
    a.hp = (freed ? i === 2 : i < 2) ? a.maximum : 0;
    a.root.visible = !!a.hp;
    a.name = ["West sentry", "Prison guard", "Darwaza captain"][i];
    a.root.rotation.y = PI;
  });
  band.forEach((a, i) => {
    a.p.set((i % 2 ? 1 : -1) * (1 + i * 0.25), 0, -2 - Math.floor(i / 2));
    a.wait = a.phase = 0;
    a.root.rotation.y = 0;
    a.root.visible = true;
  });
}
$("rainStart").onclick = () => {
  checkpoint(21);
  panel(
    "watch",
    "FICTIONAL RAID   /   KONDHANA",
    "BLACK RAIN",
    "One prisoner. Four Mavlas at your signal.",
    "‘दादा, मला सोडून जाऊ नका.’ Your brother is tied to the east post. Douse the fire on the left to silence the archers, or keep it burning and turn their arrows against the captain. Stay behind the sentries or call your men.",
    "Enter the courtyard",
  );
};
function raiseAlarm() {
  if (sortie.alert) return;
  sortie.alert = lock = true;
  sortie.arrows = 3.6;
  effect(0.6, 270, 0.8);
  flash("Alarm raised");
}
function commandBand() {
  const s = sortie;
  if (s.cool > 0 || s.finish) return;
  raiseAlarm();
  s.called = true;
  s.cool = 10;
  s.charge = 4.5;
  s.connected = false;
  effect(0.5, 185, 1.3);
  flash("हर हर महादेव!");
}
function nearbySentry() {
  return guards.find(
    (a) =>
      a.hp &&
      !sortie.alert &&
      distance(a.p.x, a.p.z) < 2.35 &&
      (p.x - a.p.x) * sin(a.root.rotation.y) +
        (p.z - a.p.z) * cos(a.root.rotation.y) >
        0,
  );
}
function raidAction() {
  if (!sortie.dark && distance(-11, -15) < 2.65) return "Douse signal";
  if (
    stage === 21 &&
    (!sortie.alert || !living().length) &&
    distance(6, -22) < 2.6
  )
    return "Cut ropes";
  if (nearbySentry()) return "Silent strike";
  return "";
}
function raidUse() {
  const action = raidAction(),
    s = sortie;
  if (action === "Douse signal") {
    s.dark = true;
    coals.visible = false;
    volley.visible = false;
    s.impact = -1;
    effect(0.85, 3900, 0.86);
    flash("Archers silenced");
  } else if (action === "Silent strike") {
    const a = nearbySentry();
    hero.root.rotation.y = atan2(p.x - a.p.x, p.z - a.p.z);
    a.hp = 0;
    a.fall = 0.001;
    combo = 3;
    attack = moves[3].duration;
    impact = false;
    s.slow = 0.26;
    clash(a);
  } else if (action === "Cut ropes") {
    rainSave = { dark: s.dark, quiet: !s.alert };
    checkpoint(22);
    panel(
      "watch",
      "BLACK RAIN   /   CHECKPOINT",
      "BLOOD TIES",
      rainSave.quiet ? "Unseen through the courtyard" : "The guard has fallen",
      rainSave.dark
        ? "‘मी सुरक्षित आहे.’ Your brother slips away. Without the signal, the captain fights alone. Call a charge to break his stance. Parry the blade and dodge the red sweep."
        : "‘बाण!’ Your brother points to the walls. Draw the captain into a red circle and roll out before the arrows land. Your men will charge on your signal.",
      "Face the captain",
    );
  }
}
function rainStep(dt) {
  const s = sortie,
    boss = guards[2];
  s.time += dt;
  s.cool = max(0, s.cool - dt);
  s.charge = max(0, s.charge - dt);
  if (stage === 22) {
    shock.visible = !!(boss.hp && boss.slam && boss.windup);
    if (shock.visible) {
      shock.position.set(boss.p.x, 0.085, boss.p.z);
      shock.scale.setScalar(4.5 * (1 - boss.windup / boss.duration));
    }
  }
  if (stage === 22 && !boss.hp) {
    volley.visible = false;
    s.finish += dt;
    if (s.finish > 1.35) {
      const path = s.quiet
        ? "The sentries never saw you."
        : "Your men carried the courtyard.";
      const end = s.dark
        ? "The signal died in the rain."
        : "Arrows still quiver in the mud.";
      panel(
        "watch",
        "BLACK RAIN   /   COMPLETE",
        "BROTHERS",
        path,
        end +
          " At the gate your brother presses his half of a broken copper coin into your palm. ‘आईला सांग, आपण दोघं घरी येतोय.’ Tell Mother we’re both coming home.",
        "Replay raid",
      );
      mode = "raidEnd";
    }
    return;
  }
  if (stage === 21) {
    captive.pose(clock, 0, 0, 0, false, false);
    captive.rig.body.position.y = 0.67;
    captive.rig.body.rotation.x = -0.33;
    captive.rig.legs.forEach(([hip, knee]) => {
      hip.rotation.x = 0.84;
      knee.rotation.x = -1.85;
    });
    let seen = false;
    sentryFans.forEach((fan, i) => {
      const a = guards[i];
      fan.visible = !s.alert && !!a.hp;
      if (!fan.visible) return;
      const t = s.time * 0.78 + i * PI;
      a.p.x = (i ? 5 : -4) + 2.6 * sin(t);
      a.root.rotation.y = PI + 1.36 * cos(t);
      a.phase += dt * 5 * abs(cos(t));
      a.pose(clock, a.phase, 0.44 * abs(cos(t)), 0, false, false);
      fan.position.set(a.p.x, 0.045, a.p.z);
      fan.rotation.y = a.root.rotation.y;
      const d = distance(a.p.x, a.p.z);
      if (
        d < 9 &&
        ((p.x - a.p.x) * -sin(a.root.rotation.y) +
          (p.z - a.p.z) * -cos(a.root.rotation.y) >
          d * cos(0.59) ||
          d < 0.84)
      )
        seen = true;
    });
    s.sight = clamp(s.sight + dt * (seen ? 1.17 : -0.67), 0, 1);
    if (s.sight >= 1 || (attack && impact)) raiseAlarm();
  } else {
    captive.p.z += dt * 5;
    captive.p.x = max(0, captive.p.x - dt * 2.2);
    captive.pose(clock, s.time * 10, 1, 0, false, false);
    captive.root.visible = captive.p.z < 1;
    if (boss.hp <= 9 && !s.furious) {
      s.furious = true;
      s.cool = 0;
      s.slow = 0.45;
      flash("Fury · Charge ready");
      effect(0.75, 110, 1.6);
    }
  }
  if (s.called) moveBand(dt);
  else band.forEach((a, i) => a.pose(clock + i, 0, 0, 0, false, false, true));
  if (!s.dark && s.alert) {
    s.arrows -= dt;
    if (s.arrows <= 0) {
      volley.visible = true;
      volley.position.set(p.x, 0, p.z);
      s.impact = 1.55;
      s.arrows = s.furious ? 4.2 : 6;
      effect(0.65, 1900, 1);
    }
    if (volley.visible) {
      const before = s.impact;
      s.impact -= dt;
      pulse.visible = danger.visible = s.impact > 0;
      pulse.scale.setScalar(clamp(1 - s.impact / 1.55, 0, 1));
      shafts.forEach((a, i) => {
        const y = max(0, s.impact * 27 - i * 0.06);
        a.position.y = y;
        a.position.z = Math.sqrt(i) * 0.54 * sin(i * 2.4) - y * 0.55;
      });
      if (before > 0 && s.impact <= 0) {
        const v = volley.position;
        effect(0.39, 670, 1.5);
        for (const a of living())
          if (a.p.distanceTo(v) < 2.7) {
            a.hp = max(1, a.hp - 4);
            a.stun = 1.6;
            a.windup = 0;
            a.recoil = 0.2;
            flash("Friendly fire · Strike now");
          }
        if (distance(v.x, v.z) < 2.7 && evade < 0.1) {
          health -= 28;
          hit = 0.9;
          if (health <= 0)
            return lose(
              "Leave the red circle as it fills. A last-second dodge also evades the arrows.",
            );
        }
      }
      if (s.impact < -1.7) volley.visible = false;
    }
  }
}
function rainHUD() {
  const s = sortie,
    action = raidAction();
  $("duel").hidden ||= !s.alert;
  $("chapter").textContent =
    "BLACK RAIN  /  " +
    (s.dark ? "Signal dark" : s.alert ? "Archers active" : "Infiltration");
  $("task").textContent =
    stage === 22
      ? "Defeat the captain"
      : s.alert && living().length
        ? "Clear the guard"
        : "Free your brother · East post";
  $("prompt").textContent = action
    ? (mobile ? "Use" : "E") + " · " + action
    : !s.alert
      ? "Avoid gold cones · Left fire optional"
      : s.impact > 0
        ? "Arrows! Leave the circle"
        : s.furious
          ? "Fury · Dodge sweeps"
          : "Tap guard at impact";
  if (stage === 22 && shock.visible) {
    $("cue").textContent = mobile ? "SLAM · JUMP" : "SLAM · SPACE";
    $("cue").style.color = "#ffbf59";
    $("prompt").textContent = "Jump when the ring is half full";
  }
  if (!s.alert && s.sight > 0)
    $("cue").textContent = "SEEN  " + Math.ceil(s.sight * 100) + "%";
  $("use").hidden = !action;
  $("slash").hidden = !!action || !living().length;
  $("charge").hidden = false;
  $("charge").textContent =
    (mobile ? "" : "F  ·  ") + (s.cool ? Math.ceil(s.cool) + " s" : "Charge");
}
function stormFrame(dt) {
  for (let i = 0; i < drops.length; i += 6) {
    drops[i + 1] = (drops[i + 1] - dt * 21 + 19) % 19;
    drops[i + 3] = drops[i] + 0.08;
    drops[i + 4] = drops[i + 1] + 0.52;
    drops[i + 5] = drops[i + 2] + 0.04;
  }
  rainLines.attributes.position.needsUpdate = true;
  shower.position.set(p.x, 0, p.z);
  glow.intensity = 16 + sin(clock * 17) * 2;
  tongues.forEach((o, i) => (o.scale.y = 1 + 0.44 * sin(clock * 13 + i)));
  const beat = clock % 11;
  if (mode === "play" && beat < dt) effect(1.7, 87, 1.22);
  light.intensity =
    2.05 + (beat < 0.1 || (beat > 0.21 && beat < 0.26) ? 3.5 : 0);
  if (mode === "watch" && stage === 21) {
    captive.pose(clock, 0, 0, 0, false, false);
    captive.rig.body.position.y = 0.67;
    captive.rig.body.rotation.x = -0.33;
    camera.position.set(10 + sin(clock * 0.42) * 2, 2.1, -17);
    camera.lookAt(4, 0.96, -22);
  }
  if (stage === 22 && sortie.finish) {
    const mid = p.clone().lerp(guards[2].p, 0.5);
    const angle = yaw + 1.1 * min(1, sortie.finish);
    const eye = mid
      .clone()
      .add(new V(-sin(angle) * 3, 1.15 + sortie.finish * 0.32, cos(angle) * 3));
    if (free(eye.x, eye.z)) {
      camera.position.copy(eye);
      camera.lookAt(mid.x, 0.92, mid.z);
    }
  }
  if (mode === "play" && sortie.slow > 0) {
    camera.position.lerp(p.clone().add(new V(0, 1.45, 0)), 0.17);
  }
}

const saveKey = "mavala.chapter1.v2";
function readSave() {
  try {
    let n = Number(localStorage.getItem(saveKey));
    return [
      -5, -4, -3, -2, 7, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
      18, 19, 20,
    ].includes(n)
      ? n
      : 0;
  } catch {
    return 0;
  }
}
// The Last Crossing. This self-contained chapter never overwrites campaign progress.
const crossing = () => stage >= 23 && stage <= 25;
const ravine = group(scene);
ravine.visible = false;
const deck = [],
  tethers = [],
  riverGlow = new T.MeshBasicMaterial({ color: 0xffba56 });
const timber = 0x704027,
  ropeMat = 0xbf955d;
const brook = mesh(
  ravine,
  new T.PlaneGeometry(126, 20, 120, 32),
  new T.MeshStandardMaterial({
    color: 0x1c5362,
    roughness: 0.26,
    metalness: 0.22,
  }),
  0,
  -6,
  0,
);
brook.rotation.x = -PI / 2;
const beam = group(ravine, 0, 0, 0);
for (let i = 0; i < 30; i++) {
  const plank = group(beam, 0, 0, -8.7 + i * 0.6);
  box(
    plank,
    i % 3 === 0 ? 0x885636 : 0x603b2b,
    0,
    -0.105,
    0,
    4.6 + 0.1 * sin(i),
    0.21,
    0.568,
  );
  for (const s of [-1, 1])
    cyl(plank, steel, 1.94 * s, 0.006, 0, 0.052, 0.022, 0.052);
  deck.push(plank);
}
for (const s of [-1, 1]) {
  const bank = group(ravine, 0, 0, 24 * s);
  box(bank, stone(68, 17), 0, -7.6, 0, 68, 14.8, 30);
  box(
    bank,
    new T.MeshStandardMaterial({
      map: dirt,
      bumpMap: dirt,
      bumpScale: 0.065,
      color: 0xb09b82,
    }),
    0,
    -0.14,
    0,
    68,
    0.28,
    30,
  );
  for (let j = 0; j < 29; j++) {
    const x = (j - 14) * 2.3;
    if (abs(x) > 3)
      mesh(
        ravine,
        rock,
        0x464043,
        x,
        -5,
        s * (8.3 + sin(j)),
        1.83,
        4.8 + 0.42 * sin(j * 3),
        1.92,
      );
    const h = 4 + 4 * sin(j * 13) ** 2;
    if (abs(x) > 14 || j % 2 === 0) {
      const z = s * (abs(x) > 14 ? 12 + 14 * sin(j) ** 2 : 32);
      cyl(ravine, wood, x, h * 0.4, z, 0.28, h, 0.28);
      for (let k = 0; k < 3; k++)
        mesh(
          ravine,
          rock,
          [0x263b37, 0x674028, 0x9b4425][k],
          x + sin(k + j),
          h * 0.87 + k * 0.58,
          z + cos(k),
          2.9,
          1.48,
          2.21,
        );
    }
  }
  for (const x of [-2.28, 2.28]) {
    cyl(ravine, timber, x, 1.41, 9.5 * s, 0.19, 3.2, 0.19);
    for (let i = 0; i < 5; i++)
      cyl(ravine, ropeMat, x, 1.15 + i * 0.095, 9.5 * s, 0.21, 0.068, 0.21);
    box(ravine, riverGlow, x, 3.21, 9.5 * s, 0.36, 0.5, 0.36);
    box(ravine, wood, x, 3.52, 9.5 * s, 0.57, 0.13, 0.57);
  }
  place(ravine, new T.PointLight(0xff9933, 17, 9), 0, 2.75, s * 9.45);
  const rope = group(ravine, s * 2.11, 0, 0);
  tethers.push(rope);
  cord(
    rope,
    ropeMat,
    [
      [0, 2.3, -9.5],
      [0, 1.05, -4],
      [0, 0.92, 0],
      [0, 1.05, 4],
      [0, 2.3, 9.5],
    ],
    0.072,
  );
  cord(
    rope,
    wood,
    [
      [0, -0.2, -9.5],
      [0, -0.2, 0],
      [0, -0.2, 9.5],
    ],
    0.114,
  );
  for (let i = -8; i <= 8; i += 2) {
    const h = 0.86 + 1.24 * (i / 9) ** 2;
    cyl(rope, ropeMat, 0, h * 0.5, i, 0.039, h + 0.38, 0.039);
  }
  for (let n = 0; n < 6; n++) {
    const z = s * (12.5 + n * 2.5);
    for (const x of [-12, 12]) {
      box(ravine, wood, x, 1, z, 0.24, 2.5, 0.23);
      box(ravine, wood, x, 0.9, z, 0.15, 0.22, 2.7);
    }
  }
}
for (let i = 0; i < 4; i++) {
  const tent = group(ravine, (i % 2 ? 1 : -1) * 9, 0, i < 2 ? 23 : -22);
  box(tent, timber, 0, 0.26, 0, 4, 0.53, 4);
  for (const s of [-1, 1])
    box(tent, 0x9d6338, s * 1.23, 1.47, 0, 0.11, 3.84, 5.21).rotation.z =
      s * 0.76;
  box(tent, wood, 0, 2.91, 0, 0.17, 0.16, 5.7);
  box(tent, riverGlow, 0, 0.63, 0, 0.72, 0.19, 1.18);
}
const drum = group(ravine, -6, 0, 15);
for (const s of [-1, 1]) box(drum, timber, s * 0.68, 0.79, 0, 0.14, 1.66, 0.16);
cyl(drum, 0x853222, 0, 1.18, 0, 0.74, 0.86, 0.74).rotation.x = PI / 2;
for (let i of [-1, 1])
  cyl(drum, 0xe3b373, 0, 1.18, 0.43 * i, 0.68, 0.04, 0.68).rotation.x = PI / 2;
const warnCone = mesh(
  ravine,
  new T.CircleGeometry(9, 36, -0.53, 1.06),
  new T.MeshBasicMaterial({
    color: 0xff9348,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: T.DoubleSide,
  }),
  0,
  0.045,
  14,
);
warnCone.rotation.order = "YXZ";
warnCone.rotation.x = -PI / 2;
const arrowRing = mesh(
  ravine,
  new T.RingGeometry(2.68, 2.84, 48),
  new T.MeshBasicMaterial({ color: 0xff481b, side: T.DoubleSide }),
  0,
  0.05,
  0,
);
arrowRing.rotation.x = -PI / 2;
const crossingArrows = Array.from({ length: 9 }, (_, i) => {
  const a = group(ravine);
  box(a, 0x371b0d, 0, 0.54, 0, 0.032, 1.12, 0.032);
  box(a, i % 2 ? 0xe28a40 : 0xe7d7a7, 0, 0.98, 0, 0.105, 0.19, 0.022);
  box(a, steel, 0, 0.05, 0, 0.058, 0.14, 0.046);
  a.rotation.z = -0.48 + 0.09 * sin(i);
  return a;
});
cast.push([
  "Tara",
  0xb87650,
  0x21181a,
  0x204951,
  0x9f3923,
  0.072,
  0.007,
  0.032,
  0,
  0.97,
]);
const tara = actor(0, 0, 8),
  brother = actor(0, 0, 6);
for (const a of [tara, brother]) {
  ravine.add(a.root);
  a.blade.visible = a.rig.dhal.visible = false;
}
oval(tara.head, 0x281719, 0, 0.036, 0.126, 0.135, 0.17, 0.108);
cord(
  tara.head,
  0x23141a,
  [
    [0.097, 0, 0.115],
    [0.147, -0.169, 0.075],
    [0.15, -0.36, -0.19],
    [0.12, -0.5, -0.25],
  ],
  0.036,
);
oval(tara.head, 0xba2011, 0, 0.048, -0.135, 0.006, 0.009, 0.004);
const voices = {
  t0: [
    "audio/t0.mp3",
    "Keshav, look across. The last family is still on the bridge.",
  ],
  k0: ["audio/k0.mp3", "Tara, lead them across. I’ll handle the sentry."],
  t1: [
    "audio/t1.mp3",
    "Slip past him. If that drum sounds, the whole patrol will come.",
  ],
  k1: ["audio/k1.mp3", "The alarm! Go, I’ll hold them off."],
  t2: ["audio/t2.mp3", "Wait! My brother is still back there!"],
  k2: ["audio/k2.mp3", "Take his hand. We leave nobody behind."],
  t3: ["audio/t3.mp3", "Everyone’s across. Cut the ropes!"],
  k3: ["audio/k3.mp3", "One down. Now the other rope."],
  t4: ["audio/t4.mp3", "You came back, Keshav. I thought I’d lost you."],
  k4: ["audio/k4.mp3", "I promised you, Tara. Everyone goes home today."],
};
let chapter,
  voiceEnabled = true,
  voiceTimer = 0,
  voiceKey = "",
  actorTrack = null,
  cutAt = 0;
let voicePlayer;
function silence() {
  if (actorTrack) {
    actorTrack.pause();
    actorTrack = null;
  }
  voiceTimer = 0;
  voiceKey = "";
  $("caption").hidden = true;
}
function voice(key) {
  silence();
  voiceKey = key;
  const [path, text] = voices[key];
  voiceTimer = 5.7;
  $("caption").textContent =
    (key[0] === "k" ? "KESHAV" : "TARA") + "  ·  " + text;
  $("caption").hidden = false;
  if (!voiceEnabled || !window.Audio) return;
  const a = (voicePlayer ??= new Audio());
  a.src = path;
  actorTrack = a;
  a.currentTime = 0;
  a.volume = 0.97;
  a.play()?.catch(() => {
    if (actorTrack === a && voiceKey === key)
      $("caption").textContent += "  ·  Audio unavailable";
  });
}
$("voice").onclick = () => {
  voiceEnabled = !voiceEnabled;
  $("voice").textContent = voiceEnabled ? "Voices on" : "Voices off";
  if (!voiceEnabled && actorTrack) actorTrack.pause();
};
const bridgeState = { silent: true };
function bridgeSetup() {
  silence();
  chapter = {
    seen: 0,
    alarm: false,
    drum: false,
    carry: false,
    time: 0,
    cut: 0,
    slices: 0,
    collapse: 0,
    mercy: 0,
    active: false,
    alarmTime: 0,
  };
  lock = stage !== 23;
  hero.rig.dhal.visible = true;
  tara.p.set(-1.42, 0, stage === 23 ? 24 : -14);
  brother.p.set(3, 0, 11.3);
  if (stage === 25) brother.p.set(-2, 0, -17);
  p.set(0, 0, stage === 23 ? 25 : stage === 24 ? 13 : -13);
  yaw = 0;
  hero.root.rotation.y = -yaw;
  pitch = 0.115;
  drum.visible = warnCone.visible = stage === 23;
  arrowRing.visible = false;
  for (const a of crossingArrows) a.visible = false;
  for (const g of guards) {
    g.root.visible = false;
    g.hp = 0;
    g.slam = false;
    g.usedSlam = false;
  }
  if (stage === 23) bridgeEnemy(0, 0, 15, 4);
  if (stage === 25) bridgeEnemy(2, 0, -20, bridgeState.silent ? 11 : 15);
  for (const side of tethers) side.visible = true;
  deck.forEach((o, i) => {
    o.position.y = 0;
    o.rotation.set(0, 0, 0);
  });
}
function bridgeEnemy(i, x, z, hp) {
  const a = guards[i];
  a.name = ["Drum watch", "Patrol", "The Ferryman"][i];
  a.p.set(x, 0, z);
  a.hp = a.maximum = hp;
  a.root.visible = true;
  a.root.rotation.y = PI;
  a.rig.weave.color.set([0x98412e, 0x3b404c, 0x312431][i]);
}
function opening() {
  checkpoint(23);
  stopKeys();
  mode = "crossFilm";
  cutAt = 0;
  $("menu").hidden = $("hud").hidden = true;
  $("skipCross").hidden = false;
  voice("t0");
}
$("crossStart").onclick = opening;
function beginBridge() {
  silence();
  $("skipCross").hidden = true;
  start();
  voice("t1");
}
$("skipCross").onclick = beginBridge;
function soundAlarm() {
  const c = chapter;
  if (stage !== 23 || c.alarm || c.drum) return;
  c.alarm = true;
  lock = true;
  warnCone.visible = false;
  drum.visible = false;
  bridgeEnemy(1, -4, 11, 6);
  effect(0.7, 113, 1.4);
  voice("k1");
}
function bridgeTarget() {
  const c = chapter;
  if (stage === 23 && !c.alarm && !c.drum) return [-6, 15];
  if (living().length) {
    const a = living()[0];
    return [a.p.x, a.p.z];
  }
  if (stage === 24) return c.carry ? [0, -11.2] : [3, 11.3];
  if (stage === 25) return c.slices === 0 ? [-2.28, -9.5] : [2.28, -9.5];
  return [3, 11.3];
}
function bridgeUse() {
  const c = chapter;
  if (
    c.cut ||
    c.collapse ||
    vertical ||
    attack ||
    evade ||
    distance(...bridgeTarget()) > 2.55
  )
    return;
  if (stage === 23 && !c.alarm && !c.drum) {
    c.drum = true;
    lock = true;
    drum.visible = warnCone.visible = false;
    guards[0].stun = 2.8;
    effect(0.23, 440);
    flash("Drum silenced");
    return;
  }
  if (stage === 24 && !c.carry) {
    c.carry = true;
    c.origin = brother.p.clone();
    hero.blade.visible = hero.rig.dhal.visible = false;
    voice("k2");
    return;
  }
  if (stage === 25 && !living().length) {
    c.cut = 0.74;
    hero.root.rotation.y = atan2(
      p.x - bridgeTarget()[0],
      p.z - bridgeTarget()[1],
    );
    effect(0.29, 510);
  }
}
function bridgeStep(dt) {
  const c = chapter;
  c.time += dt;
  if (stage === 23) {
    if (!c.alarm && !c.drum) {
      const a = guards[0],
        angle = 0.92 * sin(c.time * 1.07);
      a.root.rotation.y = PI + angle;
      warnCone.rotation.y = angle - PI / 2;
      const d = distance(0, 15),
        spot = d < 9 && (p.z - 15) * cos(angle) + p.x * sin(angle) > d * 0.865;
      c.seen = clamp(c.seen + dt * (spot ? 1.22 : -0.68), 0, 1);
      if (c.seen >= 1 || d < 1.85 || attack) soundAlarm();
    }
    if (!living().length) {
      c.mercy += dt;
      if (c.mercy > 1) {
        bridgeState.silent = c.drum;
        checkpoint(24);
        voice("t2");
      }
    }
  } else if (stage === 24) {
    if (c.carry) {
      c.alarmTime += dt;
      const phase = c.alarmTime % 3.7;
      crossingArrows.forEach((a, i) => {
        const age = phase - 2.1 + (i - 4) * 0.017;
        a.visible = age > -0.55 && age < 1.27;
        if (a.visible) {
          const y = max(0, -age * 18);
          a.position.set(
            1.53 * sin(2.1 * i) + y * 0.5,
            y - 0.04,
            arrowRing.position.z + 1.95 * cos(i * 1.4),
          );
        }
      });
      if (phase < 2.1) {
        if (!arrowRing.visible)
          arrowRing.position.set(0, 0.05, clamp(p.z - 1, -8, 8));
        arrowRing.visible = true;
        arrowRing.scale.setScalar(0.4 + (0.6 * phase) / 2.1);
      } else if (arrowRing.visible) {
        arrowRing.visible = false;
        effect(0.38, 144, 0.88);
        if (distance(0, arrowRing.position.z) < 2.84) {
          health -= 38;
          hit = 0.9;
          if (health <= 0)
            return lose(
              "Keep moving when the red circle appears. Sprint across before the volley lands.",
            );
        }
      }
      if (p.z <= -10.7) {
        checkpoint(25);
        voice("t3");
      }
    }
  } else if (stage === 25) {
    if (c.cut) {
      c.cut = max(0, c.cut - dt);
      if (!c.cut) {
        tethers[c.slices++].visible = false;
        effect(0.63, 105, 1.3);
        if (c.slices === 1) voice("k3");
        else {
          c.collapse = 0.001;
          mode = "bridgeEnd";
          stopKeys();
          $("hud").hidden = true;
          document.exitPointerLock?.();
          silence();
        }
      }
    }
  }
}
function bridgeHud() {
  const c = chapter;
  const action =
    stage === 23 && !c.alarm && !c.drum
      ? "Silence drum"
      : stage === 24 && !c.carry
        ? "Lift survivor"
        : stage === 25 && !living().length
          ? "Cut rope"
          : "";
  $("chapter").textContent =
    "THE LAST CROSSING   /   " + (stage - 22) + " of 3";
  $("task").textContent =
    stage === 23
      ? c.alarm
        ? "Alarm raised · Defeat the patrol"
        : c.drum
          ? "Silenced · Defeat the sentry"
          : "Reach the west drum · " + Math.floor(100 * c.seen) + "% seen"
      : stage === 24
        ? c.carry
          ? "Run north · Escape the red circles"
          : "Find Tara’s brother"
        : living().length
          ? "Defeat the Ferryman"
          : "Sever the stays · " + c.slices + " / 2";
  const near = action && distance(...bridgeTarget()) <= 2.55;
  $("use").hidden = !near;
  $("slash").hidden = !!near || !living().length;
  $("jump").hidden = c.carry;
  $("prompt").textContent = near
    ? (mobile ? "Use" : "E") + " · " + action
    : c.carry
      ? mobile
        ? "Push stick fully to sprint"
        : "Shift · Sprint"
      : stage === 23 && !c.alarm && !c.drum
        ? "Stay outside the amber cone"
        : stage === 25 && !living().length
          ? "Follow the gold marker"
          : "";
  if (stage === 23 && !c.alarm && !c.drum) $("duel").hidden = true;
}
function bridgeFrame(dt) {
  const c = chapter;
  if (voiceTimer && mode !== "pause") {
    voiceTimer -= dt;
    if (voiceTimer <= 0) silence();
  }
  const waterPos = brook.geometry.attributes.position;
  for (let i = 0; i < waterPos.count; i++)
    waterPos.setZ(
      i,
      0.24 *
        sin(waterPos.getX(i) * 1.83 - clock * 3 + sin(waterPos.getY(i) * 1.2)) +
        0.1 * sin(i + clock * 6),
    );
  waterPos.needsUpdate = true;
  brook.geometry.computeVertexNormals();
  const walking = mode === "play" && stage === 23;
  if (walking) {
    tara.p.x = -1.2;
    tara.p.z = max(-14, tara.p.z - dt * 3.95);
  }
  tara.root.rotation.y = stage === 23 ? 0 : PI;
  tara.pose(
    clock,
    clock * 8.8,
    walking && tara.p.z > -14 ? 0.98 : 0,
    0,
    false,
    false,
  );
  for (let i = 0; i < 2; i++) {
    const a = band[i];
    a.root.visible = true;
    a.p.set(
      (i ? 1 : -1) * 0.68,
      0,
      max(-18, 5 - i * 4 - c.time * 2.8 - cutAt * 0.98),
    );
    a.root.rotation.y = 0;
    a.pose(clock, clock * 6 + i, a.p.z > -18 ? 0.65 : 0, 0, false, false);
  }
  brother.pose(clock, 0, 0, 0, false, false);
  if (stage !== 25 && !c.carry) {
    brother.root.rotation.y = PI;
    brother.rig.body.position.y = 0.53;
    brother.rig.body.rotation.x = -0.56;
    brother.rig.legs.forEach(([l, k]) => {
      l.rotation.x = 1.67;
      k.rotation.x = -2.05;
    });
  }
  if (c.carry) {
    const u = min(1, c.alarmTime / 0.85);
    const rise = sample(baked.lift.raise, u),
      dip = sample(baked.lift.bend, u),
      reach = sample(baked.lift.reach, u);
    brother.p.copy(c.origin).lerp(p, rise);
    brother.p.y += rise * (1.38 + abs(sin(stride)) * 0.052);
    brother.root.rotation.set(0, hero.root.rotation.y, (rise * PI) / 2, "YXZ");
    brother.rig.body.position.y = 0.53 - 0.48 * rise;
    brother.rig.body.position.z = 0.14;
    brother.rig.body.rotation.x = -0.52;
    brother.rig.contact.visible = false;
    hero.rig.body.rotation.x = -0.29 * reach - dip;
    hero.rig.body.position.y -= dip;
    for (const [leg, knee] of hero.rig.legs) {
      leg.rotation.x += dip * 1.6;
      knee.rotation.x -= dip * 3.2;
    }
    for (const [arm, elbow] of hero.rig.arms) {
      arm.rotation.x = 1.87 * reach;
      elbow.rotation.x = 1.35 * reach;
    }
  } else {
    brother.root.rotation.z = 0;
  }
  if (c.cut > 0) {
    const u = 1 - c.cut / 0.74;
    hero.rig.arms[1][0].rotation.x = sample(baked.sever.blade, u);
    hero.rig.arms[1][1].rotation.x = 0.48;
    hero.rig.body.rotation.y = sample(baked.sever.twist, u);
    hero.rig.body.position.y -= sample(baked.sever.dip, u);
    hero.blade.rotation.x = -1.23;
  }
  if (mode === "crossFilm") {
    const prev = cutAt;
    cutAt += dt;
    if (prev < 5.65 && cutAt >= 5.65) voice("k0");
    hero.pose(clock, 0, 0, 0, false, false);
    if (cutAt < 3.2) {
      camera.position.set(10 - cutAt * 1.6, 3.5 + cutAt * 0.55, 10 + cutAt);
      camera.lookAt(0, 0.8, 0);
    } else if (cutAt < 5.65) {
      camera.position.set(-1 + sin(clock) * 0.26, 1.57, 22.16);
      camera.lookAt(-1.47, 1.47, 24);
      tara.rig.arms[0][0].rotation.x = 1.37;
    } else {
      camera.position.set(-1.3 + cutAt * 0.09, 1.42, 22.6);
      camera.lookAt(0, 1.46, 25);
      hero.head.rotation.y = 0.29 * sin(clock);
    }
    if (cutAt >= 11.25) beginBridge();
  }
  if (mode === "bridgeEnd") {
    const old = c.collapse;
    c.collapse += dt;
    const t = c.collapse;
    deck.forEach((o, i) => {
      const fall = max(0, t - (29 - i) * 0.053);
      o.position.y = -min(7.7, 4.9 * fall * fall);
      o.rotation.x = fall * 2;
      o.rotation.z = sin(i) * fall;
    });
    if (t < 3.3) {
      camera.position.set(-9 + t, 3.4, -15 + t * 2);
      camera.lookAt(0, -1, 0);
    } else {
      if (old < 3.3) {
        voice("t4");
        p.set(-0.11, 0, -15);
        hero.root.rotation.set(0, 1.05, 0);
        tara.p.set(-1.52, 0, -15.45);
      }
      if (old < 8.2 && t >= 8.2) voice("k4");
      tara.root.rotation.y = -1.74;
      hero.pose(clock, 0, 0, 0, false, false);
      camera.position.set(-0.78 + 0.43 * sin(t * 0.51), 1.52, -12.55);
      camera.lookAt(-0.82, 1.42, -15.2);
    }
    if (t >= 13.64) {
      silence();
      panel(
        "crossWon",
        "The Last Crossing   /   Dawn",
        "HOME",
        "The last family made it",
        (bridgeState.silent
          ? "The drum never sounded. "
          : "The patrol heard you, but the families escaped. ") +
          "Tara counts the footprints in the mud. This time, every pair is there.",
        "Replay crossing",
      );
    }
  }
  if (voiceTimer > 0 && (mode === "crossFilm" || mode === "bridgeEnd")) {
    const a = voiceKey[0] === "k" ? hero : tara;
    a.head.rotation.x += 0.055 * sin(clock * 6);
    a.rig.arms[0][0].rotation.z -= 0.11 * (1 + sin(clock * 3));
  }
}

function progress(n) {
  stage = n;
  flatPass = ravine.visible = crossing();
  guards.forEach((a) => (flatPass ? scene : kondhana).add(a.root));
  if (!flatPass) {
    hero.rig.dhal.visible = true;
    silence();
  }
  storm.visible = inRain();
  $("charge").hidden = true;
  light.intensity = inRain() ? 2.05 : 3.4;
  scene.fog.density = inRain() ? 0.026 : 0.011;
  village.visible = descending() || watch();
  circle.visible = n === 19;
  band.forEach((a) => (a.root.visible = watch()));
  scout.root.visible = !flatPass && !descending() && !watch() && !inRain();
  prologue = n === -1 || n === -2;
  rajgad.visible = prologue;
  kondhana.visible = !prologue && !flatPass;
  dispatch.visible = n === -1;
  if (n === 4) guards[2].root.visible = true;
  try {
    if (!inRain() && !crossing())
      localStorage.setItem(saveKey, String(n === 0 ? 7 : n === -1 ? 0 : n));
  } catch {}
}
function checkpoint(n) {
  progress(n);
  landing = airTime = parryPose = finishTime = stopTime = 0;
  parry =
    evade =
    guardDelay =
    stagger =
    combo =
    comboTime =
    messageTime =
    sparkTime =
      0;
  impact = false;
  queued = 0;
  drag = false;
  clearHands();
  keys.clear();
  block = false;
  damageTime = 0;
  gateTime = 45;
  lock = true;
  sparks.forEach((o) => (o.visible = false));
  resetField(n);
  let [x, z] =
    n === -3
      ? [0, 58]
      : n === -4
        ? [0, 11]
        : n === -5
          ? [0, 35]
          : prologue
            ? n === -1
              ? [0, 14]
              : [0, 3]
            : [
                [0, 46],
                [-20, 30],
                [-14, -6],
                [0, -4],
                [0, -5],
                [0, -26],
                [0, -28],
              ][stage >= 8 ? 0 : stage];
  if (descending()) [x, z] = descentSpawns[n - 10];
  if (defendingFort()) {
    x = 0;
    z = 7;
  }
  p.set(x, height(x, z), z);
  hero.root.rotation.set(0, 0, 0);
  vel.set(0, 0, 0);
  yaw = vertical = attack = hit = stride = climb = 0;
  if (n === -2 || n === -4) yaw = PI;
  pitch = prologue
    ? 0.025
    : descending() || n === -3 || defendingFort()
      ? 0.15
      : 0.063;
  health = energy = 100;
  guards.forEach((a, i) => {
    let [x, z] = [
      [-12, -9],
      [1, -7],
      [4, -23],
    ][i];
    a.name = cast[a.id][0];
    a.rig.weave.color.set(cast[a.id][3]);
    a.p.set(x, 0, z);
    a.maximum = [4, 5, 10][i];
    a.hp = stage >= (i === 2 ? 5 : 3) ? 0 : a.maximum;
    Object.assign(a, {
      windup: 0,
      stun: 0,
      recovery: 0,
      sequence: 0,
      follow: 0,
      recoil: 0,
      posture: 0,
      sweep: false,
    });
    a.root.visible = a.hp > 0 && (i !== 2 || stage === 4);
    a.root.rotation.set(0, PI, 0);
    a.wait = 0.35;
    a.phase = 0;
    a.fall = 0;
    a.head.rotation.x = 0;
    a.rig.body.rotation.z = 0;
    a.rig.body.position.z = 0;
    a.pose(0, 0, 0, 0, false, false);
  });
  gate.position.y = stage >= 4 && !defendingFort() ? 5 : 0;
  banner.visible = stage >= 6;
  if (defendingFort()) deployRaid(n);
  if (descending()) setupDescent();
  if (watch()) setupWatch();
  if (inRain()) rainSetup();
  if (crossing()) bridgeSetup();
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
  clearHands();
  keys.clear();
  queued = 0;
  block = drag = false;
}
function panel(type, label, title, sub, story, action) {
  $("crossStart").hidden =
    $("rainStart").hidden =
    $("watchStart").hidden =
    $("descentStart").hidden =
    $("rideStart").hidden =
    $("defendStart").hidden =
      true;
  $("menu").className = type;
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
  if (crossing()) silence();
  $("reset").textContent = crossing() || inRain() ? "Back to title" : "Restart";
}
function start() {
  mode = "play";
  $("menu").hidden = true;
  $("hud").hidden = false;
  if (window.AudioContext) {
    sound ??= new AudioContext();
    sound.resume();
  }
  if (!mobile && stage !== -5) canvas.requestPointerLock?.()?.catch?.(() => {});
}
function title() {
  mode = "title";
  hero.root.rotation.y = 2.56;
  $("story").textContent =
    "February 1670. Chhatrapati Shivaji Maharaj has entrusted Tanaji Malusare with reclaiming Kondhana. You are Keshav, a Mavala carrying the rope that will get his men inside.";
  $("play").disabled = false;
  $("play").textContent = readSave() ? "Continue story" : "Begin story";
  $("reset").hidden = !readSave();
}
$("play").onclick = () => {
  if (mode === "crossWon") return opening();
  if (mode === "crossFilm") return beginBridge();
  if (mode === "bridgeEnd") return;
  if (mode === "raidEnd") return $("rainStart").onclick();
  if (mode === "end") {
    beginFilm();
    return;
  }
  if (mode === "title") {
    let n = readSave();
    if (n >= 17) return briefing(n);
    checkpoint(n === 7 ? 0 : n || -1);
  }
  if (mode === "lost") checkpoint(stage === 3 ? 2 : stage);
  start();
};
$("reset").onclick = () => {
  if (inRain() || crossing()) return window.location.reload();
  checkpoint(-1);
  start();
};
function pause() {
  if (mode === "play")
    panel(
      "pause",
      "Kondhana  /  1670",
      "PAUSED",
      missions[stage],
      mobile
        ? "Move with the left stick. Drag anywhere else to turn. Push the stick fully to sprint. Hold Strike to chain cuts or tap Spin for a heavy attack, tap Guard to deflect and use Dodge to evade."
        : "Move with WASD. Turn with the mouse or arrow keys. Hold J or left click for a four-hit combo. X spends 32 stamina on a spinning strike. Hold K or right click to guard. Tap K on impact to deflect, Q to evade, L to toggle lock, M for the field map.",
      "Resume",
    );
}
window.onblur = pause;
document.addEventListener("pointerlockchange", () => {
  if (
    !mobile &&
    !document.pointerLockElement &&
    mode === "play" &&
    stage !== -5
  )
    pause();
});
function distance(x, z) {
  return hypot(x - p.x, z - p.z);
}
function living() {
  return guards
    .filter(
      (a, i) =>
        a.hp > 0 &&
        (crossing() ||
          inRain() ||
          watch() ||
          stage === 10 + i ||
          defendingFort() ||
          (stage === 2 ? i < 2 : stage === 4 && i === 2)),
    )
    .sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p));
}
function target() {
  if (crossing()) return bridgeTarget();
  if (stage === 21 && (!sortie.alert || !living().length)) return [6, -22];
  if (stage === 17) return marks[markIndex];
  if (stage === 19) return [2, 12];
  if (descending() && stage >= 13) {
    const a = localTarget();
    return [a.p.x, a.p.z];
  }
  if (stage === -3)
    return mounted ? route[post] : [horse.position.x, horse.position.z];
  let a = living()[0];
  return a ? [a.p.x, a.p.z] : points[stage];
}
function interact() {
  if (crossing()) return bridgeUse();
  if (inRain()) return raidUse();
  if (watch()) return;
  if (descending()) {
    speak();
    return;
  }
  if (defendingFort()) return;
  if (mounted || stage === -3) {
    toggleHorse();
    return;
  }
  let t = target();
  if (!t || distance(...t) > 3.2 || climb || p.y > height(p.x, p.z) + 0.2)
    return;
  if (stage === -4) {
    checkpoint(-5);
    panel(
      "story",
      "The pass  /  III",
      "BEACONS",
      "Answer the lookout",
      "The dispatch contains the lookout’s code. Watch the four flashes, then repeat the sequence with 1, 2 and 3 or tap the matching lantern buttons. Replay the sequence whenever you need.",
      "Watch the lights",
    );
    return;
  }
  if (stage === -1) {
    progress(-2);
    yaw = PI;
    vel.set(0, 0, 0);
    panel(
      "story",
      "Rajgad   /   Padmavati Machi",
      "ORDERS",
      "February 1670",
      "Tanaji’s men are leaving Rajgad in small parties. Your orders are folded into the oilcloth around a coil of rope. At Kondhana, find Bhiku by the lone fire. Keep the rope dry.",
      "Leave the table",
    );
  } else if (stage === -2) {
    fieldIntro();
  } else if (stage === 0) {
    progress(1);
    panel(
      "story",
      "I   /   The western grove",
      "THE ROPE",
      "Bhiku  •  Advance scout",
      "“I tied a knot for every man who went up. Count them when we come down, Keshav.” Bhiku presses the rope into your hand. “Follow the rope ladder west of the gate. Once you land, you have 45 seconds to clear the watch and open Kalyan Darwaza. Tap K as a sword falls, then J to counter.”",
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
      "The beam slides free. Suryaji’s men stream through Kalyan Darwaza. One catches your sleeve. “Tanaji has fallen.” The messenger is gone before you can ask where. Across the yard, the signal pole stands bare.",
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
      "Next · Defend Swarajya",
    );
  }
}
// A strike connects during its active frames. A fresh guard input deflects;
// holding guard drains stamina. The captain's low cut must be evaded.
let parry = 0,
  evade = 0,
  guardDelay = 0,
  lock = true,
  stagger = 0,
  combo = 0,
  comboTime = 0,
  impact = false,
  message = "",
  messageTime = 0,
  gateTime = 45;
const dodgeVector = new V();
function flash(label) {
  message = label;
  messageTime = 0.61;
}
const sparkMat = new T.MeshBasicMaterial({ color: 0xffc15c });
const sparks = Array.from({ length: 22 }, () => {
  let o = box(scene, sparkMat, 0, 0, 0, 0.012, 0.012, 0.113);
  o.visible = false;
  return o;
});
let sparkTime = 0;
function clash(a, origin = p) {
  effect(0.27, 3400, 1.3);
  sparkTime = 0.24;
  sparks.forEach((o, i) => {
    o.visible = true;
    o.position.copy(origin).lerp(a.p, 0.54);
    o.position.y += 1.19;
    o.userData.v = new V(6 * sin(i * 23), 2 + 4 * sin(i * 2), 4 * cos(i * 23));
    o.lookAt(o.position.clone().add(o.userData.v));
  });
}
function defendNow() {
  if (!guardDelay && !evade && !attack && !stagger && energy >= 5) {
    parry = 0.19;
    guardDelay = 0.39;
  }
}
function dodge() {
  if (crossing() && (chapter.cut || chapter.carry)) return;
  if (mounted || stage <= -3 || (stage >= 13 && stage <= 17)) return;
  if (evade || attack > 0.27 || energy < 21 || climb || stagger || vertical)
    return;
  const lateral = Number(keys.has("KeyD")) - Number(keys.has("KeyA")) + stick.x;
  const f =
    Number(keys.has("KeyW")) - Number(keys.has("KeyS")) + stick.y ||
    (!lateral ? -1 : 0);
  dodgeVector
    .set(
      cos(yaw) * lateral + sin(yaw) * f,
      0,
      sin(yaw) * lateral - cos(yaw) * f,
    )
    .normalize();
  energy -= 21;
  evade = 0.46;
  vel.set(0, 0, 0);
  attack = 0;
  impact = false;
  queued = 0;
  parry = 0;
  effect(0.29, 570);
}
// Poses store spine yaw, three shoulder angles, elbow flex, blade pitch and lean.
// Baked motion start
// prettier-ignore
const baked = {"lift":{"bend":[0.0,0.01861,0.06763,0.1369,0.21621,0.29539,0.36477,0.42056,0.46281,0.49161,0.50707,0.50998,0.50941,0.5072,0.50228,0.49358,0.48,0.46066,0.43546,0.40445,0.36773,0.32536,0.27759,0.22639,0.17489,0.12623,0.08357,0.05,0.02674,0.01209,0.00406,0.00069,0.0],"raise":[0.0,0.0,0.0,0.0,0.0,0.0,0.00132,0.00836,0.0217,0.04159,0.06829,0.10205,0.14305,0.19131,0.24687,0.30976,0.38,0.4571,0.53844,0.6209,0.70133,0.7766,0.84366,0.90051,0.9458,0.97821,0.99642,1.0,1.0,1.0,1.0,1.0,1.0],"reach":[0.0,0.02459,0.09123,0.18925,0.30797,0.43671,0.56502,0.68519,0.79125,0.87727,0.93732,0.96704,0.98313,0.99288,0.99789,0.99974,1.0,0.99446,0.98102,0.9644,0.94937,0.94067,0.94067,0.94394,0.94938,0.9564,0.9644,0.97281,0.98102,0.98843,0.99446,0.99852,1.0]},"sever":{"blade":[0.3,0.33417,0.44128,0.62825,0.90197,1.26835,1.6995,2.12688,2.47953,2.68647,2.75563,2.79488,2.81367,2.81954,2.80937,2.62602,2.27406,1.83059,1.37269,0.97273,0.65661,0.42383,0.27363,0.20455,0.17531,0.159,0.15183,0.15005,0.15645,0.19099,0.23899,0.28161,0.3],"twist":[0.1,0.06638,-0.02256,-0.14891,-0.29478,-0.44235,-0.57711,-0.68845,-0.76602,-0.79943,-0.78998,-0.75273,-0.6876,-0.59421,-0.47222,-0.3237,-0.155,0.0271,0.21582,0.40373,0.57721,0.71908,0.81213,0.83911,0.78875,0.68097,0.54341,0.40369,0.28844,0.20721,0.15541,0.12802,0.12],"dip":[0.0,0.00368,0.0122,0.0218,0.02871,0.02926,0.02304,0.0136,0.00469,9e-05,0.00016,0.00168,0.0061,0.01502,0.03009,0.0534,0.08313,0.11644,0.15052,0.18259,0.21045,0.23221,0.24598,0.24983,0.24004,0.2175,0.18553,0.1474,0.10647,0.06672,0.03269,0.00893,0.0]},"stride":{"knee":[0.0,0.00994,0.039,0.08606,0.15,0.22966,0.32375,0.43097,0.55,0.67628,0.79225,0.87709,0.91,0.87905,0.7983,0.6859,0.56,0.4368,0.32474,0.23031,0.16,0.11765,0.09648,0.08707,0.08,0.06793,0.05185,0.03485,0.02,0.00971,0.00363,0.00074,0.0],"arm":[-0.6,-0.58931,-0.55817,-0.50794,-0.44,-0.35543,-0.25415,-0.1358,0.0,0.15103,0.30478,0.44613,0.56,0.63536,0.67754,0.69595,0.7,0.68486,0.64129,0.57208,0.48,0.36879,0.24603,0.12025,0.0,-0.10814,-0.2054,-0.29496,-0.38,-0.46153,-0.53192,-0.58134,-0.6]},"flinch":{"chest":[0.0,0.01686,0.06165,0.12566,0.2002,0.27657,0.34607,0.40068,0.43938,0.46488,0.47995,0.48733,0.48977,0.48964,0.47793,0.45247,0.417,0.37528,0.33107,0.28811,0.24976,0.2164,0.18707,0.16081,0.13666,0.11365,0.09086,0.06824,0.04697,0.02828,0.01339,0.00355,0.0],"head":[0.0,-0.00919,-0.03247,-0.06345,-0.0957,-0.12283,-0.13843,-0.13301,-0.095,-0.03355,0.04035,0.11572,0.18156,0.22727,0.25709,0.27739,0.29,0.29675,0.29947,0.3,0.29577,0.28001,0.25508,0.2236,0.1882,0.15153,0.11618,0.08402,0.05591,0.03265,0.01505,0.00389,0.0]},"roll":{"turn":[0.0,-0.00297,-0.02375,-0.08016,-0.19,-0.3849,-0.66139,-0.98469,-1.32,-1.63868,-1.93678,-2.21648,-2.48,-2.731,-2.979,-3.235,-3.51,-3.81139,-4.13223,-4.46195,-4.79,-5.10546,-5.39584,-5.64831,-5.85,-5.99272,-6.0869,-6.14763,-6.19,-6.22606,-6.2557,-6.27579,-6.28318],"lift":[0.95,0.92188,0.8525,0.76437,0.68,0.6175,0.5775,0.55625,0.55,0.56449,0.60031,0.64598,0.69,0.72309,0.74469,0.75645,0.76,0.74883,0.71938,0.67773,0.63,0.58227,0.54063,0.51117,0.5,0.50918,0.53781,0.58754,0.66,0.75277,0.84719,0.92051,0.95],"tuck":[0.0,0.04687,0.165,0.32063,0.48,0.61563,0.725,0.81187,0.88,0.9325,0.97,0.9925,1.0,1.0,1.0,1.0,1.0,0.99469,0.98085,0.96158,0.94,0.91793,0.89201,0.85758,0.81,0.74515,0.66112,0.55652,0.43,0.28522,0.14603,0.04132,0.0]},"spin":{"turn":[0.0,0.09063,0.29,0.48938,0.58,0.57037,0.52598,0.4236,0.24,-0.0432,-0.4249,-0.89916,-1.46,-2.09663,-2.77886,-3.47166,-4.14,-4.75434,-5.30714,-5.79637,-6.22,-6.57383,-6.84507,-7.01878,-7.08,-7.0627,-7.0097,-6.91935,-6.79,-6.62677,-6.46189,-6.33436,-6.28318],"lift":[0.94,0.92707,0.89469,0.85246,0.81,0.77535,0.75031,0.73512,0.73,0.74703,0.79125,0.85234,0.92,0.98453,1.03875,1.07609,1.09,1.07992,1.05062,1.00352,0.94,0.86398,0.78937,0.73258,0.71,0.71598,0.73344,0.76168,0.8,0.84613,0.89156,0.92621,0.94],"extend":[0.0,0.05156,0.165,0.27844,0.33,0.31125,0.27,0.22875,0.21,0.22394,0.263,0.32306,0.4,0.48947,0.58625,0.68491,0.78,0.86584,0.93575,0.98278,1.0,0.99144,0.9655,0.92181,0.86,0.77978,0.68125,0.56459,0.43,0.28209,0.14325,0.04028,0.0]},"land":{"bend":[0.0,0.06299,0.22266,0.43506,0.65625,0.84228,0.94922,0.95816,0.94714,0.92658,0.89697,0.85878,0.81251,0.75864,0.69807,0.63267,0.56442,0.4953,0.42731,0.36243,0.30248,0.24805,0.19918,0.15593,0.11832,0.0864,0.06021,0.03953,0.02384,0.01259,0.00523,0.00122,0.0]},"jump":{"lead":[0.0,0.09446,0.32959,0.63301,0.93234,1.15521,1.26271,1.32826,1.36625,1.3842,1.38963,1.38899,1.37499,1.34739,1.30989,1.26619,1.22,1.17413,1.12785,1.07956,1.02765,0.97049,0.90661,0.83587,0.75902,0.67682,0.59003,0.49946,0.40847,0.32437,0.25483,0.20748,0.19],"trail":[0.0,-0.05353,-0.18352,-0.34409,-0.48937,-0.57349,-0.57754,-0.56497,-0.54248,-0.51085,-0.47088,-0.42338,-0.36943,-0.31056,-0.24832,-0.18428,-0.12,-0.05685,0.0045,0.06359,0.11994,0.17308,0.22246,0.26659,0.30342,0.33084,0.34678,0.34798,0.32187,0.27679,0.22695,0.18661,0.17]},"counter":{"brace":[0.0,0.03631,0.13226,0.26841,0.42529,0.58346,0.72345,0.82881,0.90297,0.95186,0.98074,0.99488,0.99955,0.99905,0.96824,0.90195,0.811,0.70618,0.5983,0.49815,0.4153,0.3501,0.29876,0.25748,0.22247,0.18992,0.15612,0.12005,0.08428,0.05159,0.02479,0.00666,0.0]}};
// Baked motion end
function sample(curve, u) {
  const k = clamp(u, 0, 1) * 32,
    i = Math.min(31, Math.floor(k));
  return curve[i] + (curve[i + 1] - curve[i]) * (k - i);
}
let landing = 0,
  airTime = 0,
  parryPose = 0,
  finishTime = 0,
  finishPoint = new V(),
  stopTime = 0;
const reduceMotion = !!window.matchMedia?.("(prefers-reduced-motion: reduce)")
  .matches;
function performancePose(dt, guard) {
  if (mounted || saddle || climb) return;
  const { body, arms, legs, contact } = hero.rig;
  landing = max(0, landing - dt);
  parryPose = max(0, parryPose - dt);
  if (evade) {
    const u = 1 - evade / 0.46,
      clip = baked.roll,
      t = sample(clip.tuck, u);
    const angle = atan2(-dodgeVector.x, -dodgeVector.z) - hero.root.rotation.y;
    body.rotation.set(0, 0, 0);
    body.rotateOnAxis(new V(cos(angle), 0, -sin(angle)), sample(clip.turn, u));
    body.position.y = sample(clip.lift, u);
    hero.head.rotation.x = -0.66 * t;
    legs.forEach(([hip, knee], i) => {
      hip.rotation.x = (1.74 + (i ? 0.25 : 0)) * t;
      knee.rotation.x = -2.15 * t;
      arms[i][0].rotation.set(1.33 * t, 0, (i ? 1 : -1) * 0.38);
      arms[i][1].rotation.x = 1.36 * t;
    });
    hero.blade.rotation.set(-2.64, 1.35, 0);
    contact.visible = false;
    return;
  }
  const l = sample(baked.land.bend, 1 - landing / 0.29);
  if (airTime > 0) {
    const u = airTime / 0.75;
    legs[0][0].rotation.x = sample(baked.jump.lead, u);
    legs[0][1].rotation.x = -1.37 * sin(PI * min(0.99, u + 0.06));
    legs[1][0].rotation.x = sample(baked.jump.trail, u);
    legs[1][1].rotation.x = -1.17 * sin(PI * min(0.99, u + 0.12));
    if (!attack && !guard)
      arms.forEach(([arm], i) => {
        arm.rotation.z = (i ? 1 : -1) * (0.3 + 0.76 * sin(PI * u));
        arm.rotation.x = i ? -0.5 : 1.2;
      });
  } else if (l > 0) {
    body.position.y -= 0.21 * l;
    body.rotation.x -= 0.35 * l;
    for (let [hip, knee] of legs) {
      hip.rotation.x += 1.02 * l;
      knee.rotation.x -= 1.41 * l;
    }
  } else if (!attack && !guard && vel.length() > 4.1) {
    const pace = clamp((vel.length() - 4.1) / 3.4, 0, 1);
    body.rotation.x -= 0.14 * pace;
    body.position.y += 0.056 * pace * abs(sin(stride));
    legs.forEach(([hip, knee], i) => {
      const phase = stride + i * PI;
      hip.rotation.x += pace * (0.24 + 0.32 * sin(phase));
      knee.rotation.x -= 0.57 * pace * max(0, cos(phase));
      arms[i][1].rotation.x += 0.58 * pace;
    });
  }
  if (attack && combo === 4) {
    const u = 1 - attack / moves[4].duration,
      c = baked.spin,
      t = sample(c.extend, u);
    body.rotation.y = sample(c.turn, u) + 0.24;
    body.position.y = sample(c.lift, u);
    hero.head.rotation.y = -0.34 * sin(2 * PI * u);
    arms[0][0].rotation.x = 0.59 + t;
    legs[0][0].rotation.x = 0.28 + t * 0.74;
    legs[0][1].rotation.x = -0.38 - 1.12 * t;
    legs[1][0].rotation.x = 0.16 - 0.41 * t;
    legs[1][1].rotation.x = -0.19 - 0.43 * t;
  }
  if (parryPose && !attack) {
    const b = sample(baked.counter.brace, 1 - parryPose / 0.34);
    body.rotation.y += 0.66 * b;
    body.position.y -= 0.1 * b;
    arms[0][0].rotation.x += 0.62 * b;
    arms[1][0].rotation.z += 0.82 * b;
  }
  if (stagger) {
    body.rotation.x += stagger * 1.45;
    hero.head.rotation.x += stagger;
    body.position.y -= 0.38 * stagger;
  }
}

const moves = [
  {
    name: "Cross cut",
    duration: 0.43,
    hit: 0.43,
    reach: 2.55,
    power: 1,
    lunge: 0.11,
    wind: [-0.62, 0.78, -0.81, 0.92, 0.53, -1.12, -0.06],
    contact: [0.08, 1.22, 0.12, 0.24, 0.22, -1.49, 0.1],
    finish: [0.84, 1.05, 0.95, -0.18, 0.48, -1.56, 0.12],
  },
  {
    name: "Backhand",
    duration: 0.46,
    hit: 0.45,
    reach: 2.55,
    power: 1,
    lunge: 0.13,
    wind: [0.73, 1.45, 1.04, -0.35, 0.79, -1.29, 0.08],
    contact: [-0.08, 1.57, 0.17, 0.17, 0.18, -1.8, 0.13],
    finish: [-0.78, 1.2, -1, 0.82, 0.42, -1.44, 0.03],
  },
  {
    name: "Thrust",
    duration: 0.5,
    hit: 0.43,
    reach: 2.92,
    power: 2,
    lunge: 0.28,
    wind: [-0.38, 0.12, 0.21, 0.19, 1.36, -1.55, -0.09],
    contact: [0.32, 1.49, -0.12, 0.06, 0.06, -1.49, 0.17],
    finish: [0.36, 1.42, -0.09, 0.09, 0.12, -1.55, 0.18],
  },
  {
    name: "Overhead",
    duration: 0.69,
    hit: 0.5,
    reach: 2.68,
    power: 3,
    lunge: 0.19,
    wind: [-0.2, 2.74, 0.02, 0.12, 0.57, -1.76, -0.18],
    contact: [0.21, 1.39, 0.06, 0.02, 0.22, -1.41, 0.22],
    finish: [0.52, 0.61, 0.41, 0.16, 0.36, -1.65, 0.32],
  },
  {
    name: "Whirlwind",
    duration: 0.89,
    hit: 0.625,
    reach: 2.88,
    power: 4,
    lunge: 0.24,
    wind: [0.58, 0.3, -0.85, 1.12, 1.18, -1.02, -0.14],
    contact: [0.21, 1.52, -0.22, 0.41, 0.03, -1.39, 0.12],
    finish: [-0.8, 1.1, -0.94, 0.5, 0.55, -1.42, 0.24],
  },
];
let queued = 0,
  damageTime = 0;
function queueStrike() {
  queued = 0.32;
  if (!attack) strike();
}
function strike(spin = false) {
  if (crossing() && (chapter.cut || stage === 24)) return;
  if (
    mounted ||
    stage <= -3 ||
    (stage >= 13 && stage <= 17) ||
    (spin && vertical)
  )
    return;
  if (
    attack ||
    evade ||
    stagger ||
    climb ||
    block ||
    keys.has("KeyK") ||
    energy < (spin ? 32 : 8)
  )
    return;
  queued = 0;
  energy -= spin ? 32 : 8;
  combo = spin ? 4 : comboTime > 0 && combo < 4 ? (combo + 1) % 4 : 0;
  comboTime = moves[combo].duration + 0.74;
  attack = moves[combo].duration;
  impact = true;
  effect(0.29, 980, 0.48);
  let a = living()[0];
  if (a && distance(a.p.x, a.p.z) < 3)
    hero.root.rotation.y = atan2(p.x - a.p.x, p.z - a.p.z);
}
function connect() {
  const a = living()[0],
    move = moves[combo];
  if (!a) return;
  if (a.p.distanceTo(p) > move.reach) {
    flash("Move closer");
    return;
  }
  if (inRain() && !sortie.alert) raiseAlarm();
  const open = a.stun > 0 || a.recovery > 0;
  const defending = !open && !a.windup && (a.id === 4 || a.sequence % 2 === 0);
  let damage = move.power + (a.stun > 0 ? 1 : 0);
  if (defending) {
    clash(a);
    a.posture += combo >= 3 ? 48 : 28;
    damage = max(1, damage - 1);
  }
  const broken = a.posture >= 100;
  if (broken) {
    a.posture = 0;
    a.stun = 1.25;
    a.windup = 0;
    damage++;
  }
  damage = min(a.hp, damage);
  a.hp -= damage;
  a.recoil = 0.22;
  a.direction = combo === 1 ? -1 : 1;
  if (!reduceMotion) stopTime = 0.035;
  if (!(a.slam && a.windup) && (combo >= 3 || (a.id !== 4 && combo >= 2))) {
    a.windup = 0;
    a.recovery = 0.36;
  }
  effect(0.18, 240, 0.95);
  if (!a.hp) {
    if (!inRain() && !reduceMotion && living().length === 0) {
      finishTime = 0.94;
      finishPoint.copy(a.p);
      stopTime = 0.066;
    }
    a.fall = 0.001;
    a.windup = a.follow = a.stun = 0;
    if (
      !living().length &&
      !crossing() &&
      !defendingFort() &&
      !watch() &&
      !inRain()
    ) {
      progress(stage + 1);
      energy = 100;
      health = min(100, health + 40);
    }
  }
  damageTime = a.hp ? 0.54 : 1.25;
  $("damage").textContent = a.hp
    ? (broken ? "Guard broken" : move.name) + "  −" + damage + " HP"
    : a.name + " defeated";
}
function fallDown(a, dt) {
  if (a.fall >= 1) return;
  a.fall = min(1, a.fall + dt / (a.id === 4 ? 1.12 : 0.78));
  const u = a.fall,
    kneel = sin(PI * min(u / 0.77, 1)),
    v = clamp((u - 0.19) / 0.81, 0, 1),
    drop = v * v * (3 - 2 * v);
  const { body, arms, legs, contact } = a.rig;
  a.pose(clock, 0, 0, 0, false, false);
  contact.visible = false;
  body.position.y = 0.96 - 0.48 * kneel;
  body.rotation.x = -0.53 * kneel;
  a.head.rotation.x = -0.31 * kneel;
  const side = a.id === 2 ? 1 : -1;
  for (let i = 0; i < 2; i++) {
    legs[i][0].rotation.x = (i ? 0.42 : 0.92) * kneel + 0.12 * drop;
    legs[i][1].rotation.x = -(i ? 1.45 : 1.12) * kneel - 0.19 * drop;
    arms[i][0].rotation.z = (i ? 1 : -1) * (0.3 + 0.79 * drop);
    arms[i][0].rotation.x = 0.42 * kneel;
    arms[i][1].rotation.x = 0.22;
  }
  a.blade.rotation.x = -0.42 - 1.1 * drop;
  a.root.rotation.order = "YXZ";
  a.root.rotation.x = ((a.id === 3 ? -1 : 1) * drop * PI) / 2;
  a.root.rotation.z = side * 0.17 * kneel;
  a.p.y =
    height(a.p.x, a.p.z) + drop * (a.id === 3 ? 0.25 : 0.22) * a.root.scale.y;
}
function lose(reason) {
  panel(
    "lost",
    "Kondhana  /  1670",
    "FALLEN",
    defendingFort() ? "Kalyan Darwaza is lost" : "The watch holds",
    reason,
    "Retry checkpoint",
  );
}
function enemies(dt, guard) {
  for (let a of guards) {
    if (!a.hp) {
      if (a.fall) fallDown(a, dt);
      continue;
    }
    let d = distance(a.p.x, a.p.z),
      active =
        living().includes(a) &&
        (crossing()
          ? stage === 25 || chapter.alarm || chapter.drum
          : inRain()
            ? sortie.alert
            : d < (descending() ? 7 : 15));
    let run = 0,
      swing = 0,
      boss = a.id === 4,
      rage = boss && a.hp <= (inRain() ? 9 : 6);
    a.stun = max(0, a.stun - dt);
    a.recoil = max(0, a.recoil - dt);
    a.recovery = max(0, a.recovery - dt);
    if (defendingFort() && d > 5 && !a.windup && !a.stun && !a.recovery) {
      advanceRaid(a, dt);
      if (mode !== "play") return;
      continue;
    }
    if (active && !a.stun && !a.recovery) {
      let angle = atan2(p.x - a.p.x, p.z - a.p.z);
      if (!a.windup) a.root.rotation.y = angle + PI;
      if (!a.windup && d > 1.72) {
        let speed = rage ? 4.1 : boss ? 3.4 : a.id === 3 ? 2 : 2.7;
        let x = a.p.x + sin(angle) * dt * speed,
          z = a.p.z + cos(angle) * dt * speed;
        if (
          free(x, a.p.z) &&
          !guards.some(
            (b) => b !== a && b.hp && hypot(x - b.p.x, a.p.z - b.p.z) < 0.76,
          )
        )
          a.p.x = x;
        if (
          free(a.p.x, z) &&
          !guards.some(
            (b) => b !== a && b.hp && hypot(a.p.x - b.p.x, z - b.p.z) < 0.76,
          )
        )
          a.p.z = z;
        run = 0.85;
        a.phase += dt * 10;
      } else if (!a.windup) {
        a.wait -= dt;
        if (a.wait <= 0) {
          a.slam = stage === 22 && boss && sortie.furious && !a.usedSlam;
          if (a.slam) a.usedSlam = true;
          a.sweep = !a.slam && boss && a.sequence % 3 === 1;
          a.duration = a.slam
            ? 1.12
            : a.sweep
              ? 0.84
              : rage
                ? 0.45
                : a.id === 3
                  ? 0.76
                  : 0.61;
          a.windup = a.duration;
        }
      } else {
        a.windup = max(0, a.windup - dt);
        swing = 0.45 + 0.55 * (1 - a.windup / a.duration);
        if (!a.windup) {
          a.follow = 0.26;
          a.sequence++;
          a.wait = rage ? 0.05 : 0.23;
          a.recovery = a.sweep ? 0.93 : rage ? 0.32 : 0.52;
          if (a.slam) {
            a.recovery = 1.55;
            effect(0.55, 115, 1.6);
            if (d < 4.5 && p.y < 0.39 && evade < 0.1) {
              health -= 36;
              hit = 0.91;
              stagger = 0.32;
              if (health <= 0)
                return lose(
                  "Jump when the captain’s gold ring is half full, or roll just before the blade lands.",
                );
            } else flash("Slam evaded · Counter");
          } else if (
            d > (a.sweep ? 2.8 : 2.24) ||
            evade > 0.098 ||
            cos(a.root.rotation.y - angle - PI) < 0.35
          ) {
            flash("Evaded");
          } else if (!a.sweep && parry > 0 && guard) {
            clash(a);
            parry = 0;
            parryPose = 0.34;
            if (!reduceMotion) stopTime = 0.059;
            a.stun = boss ? 0.91 : 1.18;
            a.posture += 45;
            energy = min(100, energy + 17);
            if (inRain()) sortie.slow = 0.33;
            flash("Deflected • counter");
            if (a.posture >= 100) {
              a.posture = 0;
              a.stun = 1.75;
              flash("Guard broken • strike");
            }
          } else if (!a.sweep && guard && energy >= 24) {
            energy -= 24;
            clash(a);
            flash("Guarded");
          } else {
            health -= a.sweep ? 41 : boss ? 31 : 22;
            hit = 0.78;
            stagger = 0.28;
            attack = 0;
            impact = false;
            queued = 0;
            effect(0.3, 170, 1.1);
            if (health <= 0) {
              lose(
                "Tap guard just before a cut lands. Dodge the captain’s red sweep with Q. A deflection opens a short window for a counterattack.",
              );
              return;
            }
          }
        }
      }
    }
    if (defendingFort() || descending() || watch())
      a.p.y = height(a.p.x, a.p.z);
    a.pose(
      clock,
      a.phase,
      run,
      swing,
      false,
      false,
      active,
      a.sweep,
      clamp(a.follow / 0.26, 0, 1),
    );
    if (a.slam && (a.windup || a.follow)) {
      const lift = a.windup ? min(1, a.windup / 0.19) : 0;
      a.rig.arms[1][0].rotation.set(0.58 + 2.26 * lift, 0, 0.22);
      a.rig.body.rotation.x = -0.72 + 0.85 * lift;
      a.blade.rotation.x = -0.9;
    }
    if (active && a.id === 3 && (swing || a.follow)) {
      // The second guard uses a side cut instead of the vertical chop.
      let arc = clamp(a.follow / 0.26, 0, 1) - swing;
      a.rig.body.rotation.y = 0.92 * arc;
      a.rig.arms[1][0].rotation.set(1.03, 0.68 * arc, 0.53);
      a.blade.rotation.x = -1.44;
    }
    if (a.recoil) {
      const u = 1 - a.recoil / 0.22;
      a.rig.body.rotation.x += sample(baked.flinch.chest, u);
      a.head.rotation.x += sample(baked.flinch.head, u);
      a.rig.arms[0][0].rotation.z -= a.recoil * 1.5;
      a.rig.body.rotation.x += a.recoil * 1.16;
      a.rig.body.rotation.y += (a.direction || 1) * a.recoil * 2.31;
      a.rig.body.position.z += a.recoil * 0.6;
      a.head.rotation.x += a.recoil * 0.82;
    }
    a.follow = max(0, a.follow - dt);
    a.root.rotation.z = -a.recoil * 0.82;
    if (a.stun) a.root.rotation.x = -0.28;
    else a.root.rotation.x = 0;
  }
}

window.onkeydown = (e) => {
  if (mode === "film") {
    if (!e.repeat && ["Escape", "Space", "Enter"].includes(e.code))
      finishFilm();
    return;
  }
  if (mode === "crossFilm") {
    if (["Escape", "Enter", "Space"].includes(e.code)) beginBridge();
    return;
  }
  if (mode === "bridgeEnd") return;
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
  if (inRain() && e.code === "KeyF") commandBand();
  if (e.code === "KeyH") toggleHorse();
  if (stage === -5) {
    if (/^Digit[123]$/.test(e.code)) signalPress(Number(e.code.at(-1)) - 1);
    if (e.code === "KeyR") {
      playback = 4;
      entered = 0;
    }
    return;
  }
  if (e.code === "KeyE") interact();
  if (e.code === "KeyJ") queueStrike();
  if (e.code === "KeyX" || (!inRain() && e.code === "KeyF")) strike(true);
  if (e.code === "KeyK" && !block) defendNow();
  if (e.code === "KeyQ") dodge();
  if (e.code === "KeyL") lock = !lock;
  if (
    e.code === "Space" &&
    !(crossing() && (chapter.cut || chapter.carry)) &&
    !evade &&
    !attack &&
    !stagger &&
    !mounted &&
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
  if (e.button === 2) {
    if (!keys.has("KeyK")) defendNow();
    block = true;
  } else {
    drag = true;
    queueStrike();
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
  if (crossing()) {
    if (abs(x) > 11.45 || abs(z) > 29 || (abs(z) < 9 && abs(x) > 1.86))
      return false;
    if (abs(x) > 6.1 && abs(abs(z) - 22.5) < 3.45) return false;
    if ((stage === 23 && z < 9.1) || (stage === 25 && z > -9.1)) return false;
    return true;
  }
  if (
    inRain() &&
    (z > -0.85 ||
      z < -38 ||
      hypot(x + 11, z + 15) < 0.85 ||
      hypot(x - 6, z + 22.42) < 0.52)
  )
    return false;
  if (descending() || watch()) {
    if (huts.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d))
      return false;
    if (stage <= 12 && z > roadStops[stage - 10][1] + 3) return false;
    if (z > 1 && z < 40 && abs(x - 3 * sin(z * 0.12)) > 5.7) return false;
    if (residents.some((a) => hypot(x - a.p.x, z - a.p.z) < 0.65)) return false;
  }
  if (prologue)
    return (
      abs(x) < 23 &&
      z > -16 &&
      z < 23.6 &&
      (z < 20 || abs(x) < 1.85) &&
      !rajObstacles.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d)
    );

  if (abs(x - 14) < 2.4 && abs(z + 40) < 0.87 && stage !== 6) return false;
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
  g.fillText(
    prologue
      ? "RAJGAD    /    PADMAVATI MACHI"
      : "KONDHANA     /     FIELD MAP",
    28,
    36,
  );
  g.save();
  g.translate(260, 263);
  g.scale(3.5, 3.5);
  g.fillStyle = "#776347";
  if (crossing()) {
    g.fillRect(-12, 9, 24, 20);
    g.fillRect(-12, -29, 24, 20);
    g.fillRect(-2, -9, 4, 18);
  } else
    for (let [x, z, w, d] of prologue ? rajObstacles : obstacles)
      g.fillRect(x - w, z - d, 2 * w, 2 * d);
  function dot(x, z, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, z, 1.9, 0, PI * 2);
    g.fill();
  }
  if (inRain() && !sortie.dark) dot(-11, -15, "#ff6141");
  if (crossing()) dot(tara.p.x, tara.p.z, "#91ffab");
  if (watch() || inRain()) for (const a of band) dot(a.p.x, a.p.z, "#76ccff");
  if (descending() || watch()) {
    for (const [x, z, w, d] of huts) g.fillRect(x - w, z - d, 2 * w, 2 * d);
    for (const a of residents) dot(a.p.x, a.p.z, "#8fe5c2");
  }
  if (canRide()) dot(horse.position.x, horse.position.z, "#8fe5c2");
  if (target()) dot(...target(), "#ffb441");
  dot(p.x, p.z, "white");
  g.restore();
  g.fillStyle = "#ebc886";
  g.font = "12px Arial";
  if (crossing()) g.fillText("North bank", 210, 138);
  else if (prologue) g.fillText("Padmavati", 168, 216);
  else {
    g.fillText("Pune Darwaza", 293, 99);
    g.fillText("Dev Take", 159, 160);
    g.fillText("Kalyan Darwaza", 258, 284);
  }
  g.font = "14px Arial";
  g.fillStyle = "white";
  g.fillText(
    "White • You       Gold • Objective                  M   Close map",
    28,
    531,
  );
}

function update(dt) {
  if (mode !== "play" || !$("map").hidden) return;
  gate.position.y = min(
    stage >= 4 && !defendingFort() ? 5 : 0,
    gate.position.y + dt * 3,
  );
  const key = (k) => Number(keys.has(k));
  yaw += (key("ArrowRight") - key("ArrowLeft")) * dt * 2;
  pitch = clamp(pitch + (key("ArrowDown") - key("ArrowUp")) * dt, -0.27, 0.78);
  let opponent = living()[0];
  if (stage === 2 || stage === 3) {
    gateTime -= dt;
    if (gateTime <= 0) {
      lose(
        "The relief party was spotted. Defeat both sentries and reach Kalyan Darwaza before the watch bell.",
      );
      return;
    }
  }
  if (opponent && lock && opponent.p.distanceTo(p) < 8) {
    let v = atan2(opponent.p.x - p.x, p.z - opponent.p.z) - yaw;
    yaw += atan2(sin(v), cos(v)) * (1 - Math.exp(-9 * dt));
  }
  parry = max(0, parry - dt);
  evade = max(0, evade - dt);
  guardDelay = max(0, guardDelay - dt);
  stagger = max(0, stagger - dt);
  comboTime = max(0, comboTime - dt);
  messageTime = max(0, messageTime - dt);
  if (sparkTime > 0) {
    sparkTime = max(0, sparkTime - dt);
    sparks.forEach((o) => {
      o.visible = sparkTime > 0;
      o.position.addScaledVector(o.userData.v, dt);
      o.userData.v.y -= dt * 17;
    });
  }
  damageTime = max(0, damageTime - dt);
  $("damage").style.opacity = min(1, damageTime * 6);
  queued = max(0, queued - dt);
  if (!attack && (queued || keys.has("KeyJ") || drag)) strike();
  let guard =
    (block || keys.has("KeyK")) &&
    energy > 2 &&
    !climb &&
    !evade &&
    !attack &&
    !stagger;
  if (climb) {
    climb += dt;
    let u = min(climb / 3, 1),
      v = clamp((climb - 3) / 1.42, 0, 1);
    p.set(-14, u * 7.2 * (1 - v ** 3), 1.55 - 7.55 * v);
    hero.root.rotation.y = 0;
    hero.pose(clock, climb * 8, 1, 0, false, true);
    if (v === 1) {
      gateTime = 45;
      climb = 0;
      progress(2);
    }
  } else {
    let f = stage === -5 ? 0 : key("KeyW") - key("KeyS") + stick.y,
      r = stage === -5 ? 0 : key("KeyD") - key("KeyA") + stick.x,
      moving = f || r;
    let sprint =
      moving &&
      (keys.has("ShiftLeft") || hypot(stick.x, stick.y) > 0.87) &&
      !guard &&
      energy > 1;
    let speed =
      crossing() && (chapter.cut || (chapter.carry && chapter.alarmTime < 0.85))
        ? 0
        : mounted
          ? sprint
            ? 14
            : 9
          : stagger
            ? 0
            : attack
              ? 1.45
              : guard
                ? 1.95
                : sprint
                  ? 7.5
                  : 4.1;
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
    if (evade) vel.copy(dodgeVector).multiplyScalar(evade > 0.12 ? 7.9 : 2);
    else vel.lerp(dir.multiplyScalar(speed), 1 - Math.exp(-13 * dt));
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
    const wasUp = airTime > 0;
    vertical -= dt * 17;
    p.y += vertical * dt;
    let floor = height(p.x, p.z);
    if (p.y > floor) airTime += dt;
    else {
      if (wasUp && airTime > 0.17) {
        landing = 0.29;
        effect(0.13, 132, 0.46);
      }
      airTime = 0;
    }
    if (p.y <= floor) {
      vertical = 0;
      p.y = floor;
    }
    if (vel.length() > 0.1 && attack <= 0) {
      let turn = atan2(-vel.x, -vel.z) - hero.root.rotation.y;
      hero.root.rotation.y +=
        atan2(sin(turn), cos(turn)) * (1 - Math.exp(-17 * dt));
    }
    if (guard || (lock && opponent && opponent.p.distanceTo(p) < 6))
      hero.root.rotation.y = -yaw;
    let old = stride;
    stride += vel.length() * dt * 2.14;
    if (
      !mounted &&
      !vertical &&
      Math.floor(old / PI) !== Math.floor(stride / PI)
    )
      effect(0.12, 230, 0.37);
    attack = max(0, attack - dt);
    if (
      impact &&
      attack <= moves[combo].duration * (1 - moves[combo].hit) &&
      !stagger &&
      !evade
    ) {
      impact = false;
      connect();
    }
    hero.pose(
      clock,
      vertical ? 1.15 : stride,
      min(1, vel.length() / 5),
      0,
      guard,
      false,
      !!opponent && opponent.p.distanceTo(p) < 7,
    );
    hero.root.rotation.z = evade
      ? 0.24 * sin((evade * PI) / 0.46)
      : stagger * 0.81;
    performancePose(dt, guard);
    enemies(dt, guard);
  }
  if (crossing() && mode === "play") bridgeStep(dt);
  if (inRain() && mode === "play") rainStep(dt);
  if (watch() && mode === "play") watchStep(dt);
  raidStep(dt);
  if (mode !== "play") return;
  if (!crossing()) fieldStep(dt);
  if (mode !== "play") return;
  hit = max(0, hit - dt * 1.6);
  $("hit").style.opacity = hit;
  $("hp").style.width = max(health, 0) + "%";
  $("stamina").style.width = energy + "%";
  let t = target(),
    d = t ? distance(...t) : 0;
  $("chapter").textContent = prologue
    ? "Rajgad   /   Padmavati Machi"
    : stage < 2
      ? "I   /   The ascent"
      : stage < 4
        ? "II   /   Gate watch"
        : stage < 6
          ? "III   /   The signal"
          : "Free roam";
  $("task").textContent =
    missions[stage] +
    (stage === 2 || stage === 3 ? "  •  " + Math.ceil(gateTime) + " s" : "");
  if (stage === -3) {
    $("chapter").textContent = "I   /   Courier";
    $("task").textContent = mounted
      ? "Rings " + post + "/4   ·   " + Math.ceil(rideTime) + " s"
      : "Mount the horse";
  }
  if (stage === -4) {
    $("chapter").textContent = "II   /   Silence";
    $("task").textContent = alarm
      ? "Detection   " + Math.round(alarm * 100) + "%"
      : "Avoid patrols • Take the dispatch";
  }
  if (stage === -5) {
    $("chapter").textContent = "III   /   Beacons";
    $("task").textContent = playback
      ? "Watch the four flashes"
      : "Repeat the signal   " + entered + "/4";
  }
  if (descending()) {
    $("chapter").textContent =
      stage <= 12
        ? "The descent  /  " + (stage - 9) + " of 3"
        : "Lower village";
    $("task").textContent = missions[stage];
  }
  if (defendingFort()) {
    $("chapter").textContent = "Swarajya   /   Wave " + (stage - 7) + " of 2";
    $("task").textContent =
      "Hold the gate  ·  " + integrity + "%  ·  " + living().length + " left";
  }
  let a = living()[0],
    threat = living()
      .filter((b) => b.windup)
      .sort((u, v) => u.windup - v.windup)[0];
  $("duel").hidden = !a || d > 12;
  if (a) {
    $("foe").textContent =
      a.name +
      "   " +
      a.hp +
      "/" +
      a.maximum +
      " HP" +
      (a.id === 4 && a.hp <= 6 ? "  /  Fury" : "");
    $("life").style.width = (100 * a.hp) / a.maximum + "%";
    $("balance").style.width = a.posture + "%";
  }
  $("cue").textContent = threat
    ? threat.sweep
      ? mobile
        ? "SWEEP · DODGE"
        : "SWEEP  ·  Q"
      : threat.windup < 0.2
        ? mobile
          ? "TAP GUARD"
          : "DEFLECT  ·  K"
        : "READY"
    : messageTime
      ? message
      : "";
  $("cue").style.color = threat?.sweep ? "#ff6546" : "#ffe7b2";
  marker.visible = !!t && !climb && !(living().length && d < 7);
  if (t) {
    let a = atan2(t[0] - p.x, p.z - t[1]) - yaw;
    marker.position.set(
      t[0],
      height(...t) + (prologue ? 3.95 : 2.55) + 0.15 * sin(clock * 3),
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
      ? "J Combo   •   X Spin   •   K Deflect   •   Q Roll   •   L Lock " +
        (lock ? "on" : "off")
      : t && d <= 3.2
        ? prologue
          ? stage === -1
            ? "E   Read orders"
            : "E   Travel to Kondhana"
          : "E   " + ["Talk", "Climb", "", "Open gate", "", "Raise flag"][stage]
        : "";
  if (stage === -3)
    $("prompt").textContent = mounted
      ? "Shift   Gallop   •   H   Dismount"
      : "H   Mount";
  else if (stage === -4)
    $("prompt").textContent =
      d <= 3.2 ? "E   Take dispatch" : "Stay outside the red circles";
  else if (stage === -5) $("prompt").textContent = "";
  else if (canRide() && mounted) $("prompt").textContent = "H   Dismount";
  touchUI(d);
  if (crossing()) bridgeHud();
  if (inRain()) rainHUD();
  if (watch()) {
    $("chapter").textContent = stage - 16 + "/4 · " + chapters[stage - 17][0];
    $("task").textContent =
      (stage === 17
        ? "Reach markers " + markIndex + "/3"
        : stage === 19
          ? "Hold circle " + Math.floor(held) + "/12"
          : living().length + " enemies") +
      " · " +
      Math.ceil(remaining) +
      " s";
    $("prompt").textContent =
      stage === 17
        ? "Follow the gold marker"
        : stage === 19
          ? "Stay within 4 m"
          : "Break their guard · Your squad assists";
    $("use").hidden = true;
  }
  if (descending() && stage >= 13)
    $("prompt").textContent =
      d <= 3.2
        ? (mobile ? "Use" : "E") + " · Talk to " + localTarget().name
        : "Follow the lane";
}
const trails = [hero, ...guards].map((a) => {
  const g = new T.BufferGeometry(),
    vertices = new T.BufferAttribute(new Float32Array(12 * 3), 3),
    indices = [];
  for (let i = 2; i < 12; i += 2)
    indices.push(i - 2, i - 1, i, i - 1, i, i + 1);
  g.setAttribute("position", vertices);
  g.setIndex(indices);
  const ribbon = mesh(
    scene,
    g,
    new T.MeshBasicMaterial({
      color: a.id === 0 ? 0xffe0aa : 0xff9461,
      transparent: true,
      opacity: 0.24,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    0,
    0,
    0,
  );
  ribbon.frustumCulled = ribbon.castShadow = ribbon.visible = false;
  return () => {
    let on =
      mode === "play" &&
      (a === hero
        ? attack > 0.12 * moves[combo].duration &&
          attack < 0.76 * moves[combo].duration
        : (a.windup > 0 && a.windup < 0.18) || a.follow > 0.11);
    if (!on) {
      ribbon.visible = false;
      return;
    }
    const end = a.blade.localToWorld(new V(0, 0.22, -1.13)),
      base = a.blade.localToWorld(new V(0, 0.12, -0.54));
    if (ribbon.visible) vertices.array.copyWithin(6, 0, 30);
    for (let j = 0; j < (ribbon.visible ? 2 : 12); j += 2) {
      vertices.setXYZ(j, end.x, end.y, end.z);
      vertices.setXYZ(j + 1, base.x, base.y, base.z);
    }
    vertices.needsUpdate = ribbon.visible = true;
  };
});
// Luminance contours, warm halation and cool shadows in one full-screen pass.
const canvasSize = new T.Vector2();
const filmTarget = new T.WebGLRenderTarget(1, 1, { depthBuffer: true });
const grade = new T.Scene(),
  lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const gradeMat = new T.ShaderMaterial({
  uniforms: {
    picture: { value: filmTarget.texture },
    px: { value: new T.Vector2() },
    tick: { value: 0 },
  },
  depthTest: false,
  depthWrite: false,
  vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D picture;
 uniform vec2 px;uniform float tick;varying vec2 st;
 float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
 vec3 readAt(vec2 offset){return texture2D(picture,st+px*offset).rgb;}
 void main(){
 vec3 c=readAt(vec2(0.));
 vec3 l=readAt(vec2(-1.,0.)),r=readAt(vec2(1.,0.)),t=readAt(vec2(0.,1.)),b=readAt(vec2(0.,-1.));
 float edge=abs(lum(r-l))+abs(lum(t-b));
 vec3 glow=(readAt(vec2(4.,2.))+readAt(vec2(-4.,-2.))+readAt(vec2(2.,-4.))+readAt(vec2(-2.,4.)))*.25;
 c+=max(glow-.42,vec3(0.))*.24;
 c=pow(c,vec3(.467));
 float y=lum(c);
 c=mix(vec3(y),c,1.06);
 c=mix(c,vec3(.026,.061,.108),.32*(1.-smoothstep(.03,.48,y)));
 c+=vec3(.035,.012,-.015)*smoothstep(.43,.9,y);
 c*=1.-.36*smoothstep(.125,.56,edge)*(1.-smoothstep(.28,.88,y));
 c*=1.-.43*dot(st-.5,st-.5);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+tick)*43758.545)-.5)*.019;
 gl_FragColor=vec4(c,1.);
 }`,
});
grade.add(new T.Mesh(new T.PlaneGeometry(2, 2), gradeMat));
function drawFilm() {
  if (!renderer.setRenderTarget) {
    renderer.render(scene, camera);
    return;
  }
  renderer.getDrawingBufferSize(canvasSize);
  filmTarget.setSize(canvasSize.x, canvasSize.y);
  gradeMat.uniforms.px.value.set(1 / canvasSize.x, 1 / canvasSize.y);
  gradeMat.uniforms.tick.value = reduceMotion ? 0 : Math.floor(clock * 12);
  renderer.setRenderTarget(filmTarget);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(grade, lens);
}
// Windblown copper leaves follow the player without affecting mission physics.
const drift = new T.InstancedMesh(
  new T.OctahedronGeometry(1),
  new T.MeshBasicMaterial({ color: 0xe89043 }),
  mobile ? 54 : 118,
);
const flutter = new T.Object3D();
drift.frustumCulled = false;
scene.add(drift);
function windFX() {
  const time = clock * 0.85;
  for (let i = 0; i < drift.count; i++) {
    const x = ((i * 12.37 + time * 2.6) % 27) - 13.5,
      z = ((i * 9.413) % 26) - 13;
    const y = 10 - ((i * 3.213 + time * (0.6 + (i % 4) * 0.21)) % 10);
    flutter.position.set(
      p.x + x,
      p.y + y - 1 + 0.55 * sin(time * 2 + i),
      p.z + z + sin(time + i),
    );
    flutter.rotation.set(i + time * 2.3, 2 * i + time * 4, cos(i + time));
    flutter.scale.set(0.014, 0.009, 0.068);
    flutter.updateMatrix();
    drift.setMatrixAt(i, flutter.matrix);
  }
  drift.instanceMatrix.needsUpdate = true;
}
// Layered indigo brigandine and a loose shoulder cloth.
const lacquer = new T.MeshStandardMaterial({
  color: 0x233344,
  roughness: 0.59,
  metalness: 0.33,
});
const trim = new T.MeshStandardMaterial({
  color: 0xc68942,
  roughness: 0.38,
  metalness: 0.45,
});
const cloak = group(hero.rig.body, -0.175, 0.515, 0.062);
for (let i = 0; i < 5; i++) {
  const seg = group(i ? cloak.userData.tail : cloak, 0, i ? -0.19 : 0, 0);
  cloak.userData.tail = seg;
  box(seg, 0xb92c12, 0, -0.097, 0, 0.18 - i * 0.014, 0.215, 0.019);
  box(seg, trim, -0.076 + i * 0.007, -0.097, 0.011, 0.008, 0.214, 0.004);
}
for (let a of [hero, ...guards]) {
  const torso = a.rig.body;
  // Quilted neck wrap with a contrasting stitched hem.
  for (let j = 0; j < 4; j++) {
    const loop = mesh(
      torso,
      new T.TorusGeometry(0.113, 0.024, 8, 30),
      j === 0 ? trim : a === hero ? 0x862415 : 0x322b29,
      0,
      0.514 + j * 0.02,
      0,
    );
    loop.rotation.set(PI / 2 + 0.14, 0.06 * j, 0);
    loop.scale.set(1.13, 1, 0.81);
  }
  for (let s of [-1, 1]) {
    const arm = a.rig.arms[s > 0 ? 1 : 0][0];
    for (let j = 0; j < 3; j++) {
      const pad = group(arm, s * 0.028, -0.038 - 0.058 * j, 0);
      pad.rotation.z = -s * 0.19;
      oval(pad, lacquer, 0, 0, 0, 0.135, 0.071, 0.154);
      oval(pad, trim, 0, -0.03, 0, 0.128, 0.034, 0.151);
    }
    for (let j = 0; j < 4; j++) {
      const plate = group(
        torso,
        s * (0.099 + 0.009 * j),
        0.163 + 0.071 * j,
        -0.117,
      );
      plate.rotation.y = -s * 0.31;
      box(plate, lacquer, 0, 0, 0, 0.19 + j * 0.014, 0.078, 0.059);
      box(plate, trim, 0, -0.033, -0.031, 0.186 + j * 0.014, 0.006, 0.007);
      oval(plate, trim, s * 0.052, 0, -0.034, 0.009, 0.009, 0.007);
    }
  }
}
// Distant kites follow offset elliptical paths above the outer wall.
const kites = Array.from({ length: 8 }, (_, i) => {
  const bird = group(scene);
  const wings = [-1, 1].map((s) => {
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0,
          0,
          -0.27,
          s * 0.81,
          0.16,
          0.12,
          0,
          0,
          0.15,
          s * 0.81,
          0.16,
          0.12,
          s * 1.34,
          0.02,
          0.49,
          s * 0.57,
          0.09,
          0.25,
        ],
        3,
      ),
    );
    return mesh(
      bird,
      geo,
      new T.MeshBasicMaterial({ color: 0x231c2a, side: T.DoubleSide }),
      0,
      0,
      0,
    );
  });
  return { bird, wings };
});
function fly() {
  kites.forEach(({ bird, wings }, i) => {
    const t = clock * 0.23 + i * 1.9;
    bird.position.set(
      19 * cos(t) + 2 * i,
      14 + sin(t * 2) * 1.5 + i * 0.79,
      -9 + 13 * sin(t),
    );
    bird.rotation.set(0, t - PI, 0.28 * sin(t));
    wings.forEach((wing, k) => {
      wing.rotation.z =
        (k ? 1 : -1) * (0.14 + 0.43 * sin(clock * 4 + i) * max(0, sin(t * 2)));
    });
  });
}
// Saffron standards with two tapering tails, gold bands and a brass finial.
const pennants = [];
for (let side of [-1, 1]) {
  const pole = group(kondhana, side * 6, 10.2, 0);
  cyl(pole, wood, 0, 2.8, 0, 0.064, 6.3, 0.064);
  oval(pole, brass, 0, 6.02, 0, 0.13, 0.23, 0.13);
  const g = new T.PlaneGeometry(1, 1, 20, 12);
  const cloth = mesh(
    pole,
    g,
    new T.MeshStandardMaterial({
      side: T.DoubleSide,
      color: 0xd84918,
      roughness: 0.84,
    }),
    0,
    5.8,
    0,
  );
  cloth.frustumCulled = false;
  pennants.push(cloth);
}
function flyStandards() {
  for (const f of pennants) {
    f.visible = stage >= 6;
    if (!f.visible) continue;
    const pos = f.geometry.attributes.position,
      uv = f.geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const v = uv.getY(i),
        u = uv.getX(i),
        wave = u * 8 - clock * 5;
      pos.setXYZ(
        i,
        u * (2.6 + abs(v - 0.5) * 3.3),
        -2.45 * v + u * 0.23 * sin(wave),
        u * 0.52 * cos(wave + v),
      );
    }
    pos.needsUpdate = true;
    f.geometry.computeVertexNormals();
  }
}

function mantle() {
  let segment = cloak.children[0];
  for (let j = 0; j < 5; j++) {
    const speed = min(1, vel.length() / 6);
    segment.rotation.x = j
      ? -0.075 + 0.2 * sin(clock * 5 - j)
      : -0.71 - speed * 0.46;
    segment.rotation.z = j
      ? 0.12 * cos(clock * 4 - j)
      : -0.36 + 0.17 * sin(clock * 3);
    segment = segment.children.find((o) => o.isGroup);
  }
}

function frame(dt) {
  if (inRain() && mode === "play" && sortie.slow > 0) {
    sortie.slow -= dt;
    dt *= 0.29;
  }
  if (mode === "play" && $("map").hidden) {
    finishTime = max(0, finishTime - dt);
    const frozen = min(stopTime, dt);
    stopTime -= frozen;
    dt = (dt - frozen) * (finishTime > 0.27 ? 0.38 : 1);
  }
  clock += dt;
  wind.value = clock;
  update(dt);
  hero.root.visible = true;
  if (mode === "title") {
    horse.visible = road.visible = stealth.visible = station.visible = false;
    hero.pose(clock, 0, 0, 0, false, false);
    hero.head.rotation.y = 0.16 + 0.08 * sin(clock * 0.64);
    hero.head.rotation.x = -0.055 + 0.027 * sin(clock * 0.9);
    hero.rig.arms[1][0].rotation.x = 0.25 + 0.045 * sin(clock * 0.99);
    camera.position.set(
      -0.62 + 0.12 * sin(clock * 0.26),
      p.y + 1.35,
      camera.aspect < 1 ? 48.26 : 47.98,
    );
    camera.lookAt(camera.aspect < 1 ? 0 : -0.97, p.y + 1.43, 46);
  } else if (climb) {
    let u = clamp((climb - 2.6) / 1.5, 0, 1);
    camera.position.set(-11 - 2 * u, p.y + 1.75 + 4 * u, 6 - 7.65 * u);
    camera.lookAt(p.x, p.y + 1, p.z);
  } else {
    let focus = p
        .clone()
        .add(
          new V(0, mounted ? 1.92 : 1.37 - 0.31 * sin((PI * evade) / 0.46), 0),
        ),
      back = new V(-sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
    if (lock && living().length) {
      focus.add(new V(0.78 * cos(yaw), -0.09, 0.78 * sin(yaw)));
      back.y += 0.16;
    }
    let length = mounted ? 5.8 : lock && living().length ? 3.52 : 4.35;
    for (let l = 0.25; l < length; l += 0.13) {
      let x = p.x + back.x * l,
        z = p.z + back.z * l;
      if (
        !free(x, z) &&
        abs(x) < 35 &&
        (z < 4 || (descending() && z > 40)) &&
        z > -45
      ) {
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
    if (lock && living().length && length > 2.75) {
      const tilt = camera.aspect < 1 ? 0.65 : 1.14;
      const eye = camera.position
        .clone()
        .add(new V(cos(yaw) * tilt, 0.35, sin(yaw) * tilt));
      if (free(eye.x, eye.z)) {
        camera.position.copy(eye);
        focus.add(new V(-0.16 * cos(yaw), 0, -0.16 * sin(yaw)));
      }
    }
    camera.lookAt(focus);
  }
  if (stage === -5) {
    camera.position.set(
      0,
      height(0, 30) + 2.36,
      camera.aspect < 1 ? 37.8 : 34.7,
    );
    camera.lookAt(0, height(0, 30) + 1.64, 30);
    hero.root.visible = false;
  }
  if (mode !== "play") marker.visible = false;
  if (!reduceMotion && sparkTime > 0 && mode === "play") {
    camera.position.y += (0.036 * sin(125 * clock) * sparkTime) / 0.24;
    camera.position.x += (0.031 * cos(143 * clock) * sparkTime) / 0.24;
  }
  hero.root.visible = hero.root.visible && !(mode === "story" && stage === 1);
  if (mode === "story" && stage === 1) {
    camera.position.copy(scout.p).add(new V(-0.31, 1.51, 1.18));
    camera.lookAt(scout.p.x - 0.52, scout.p.y + 1.5, scout.p.z);
  }
  if (mode === "film") filmFrame(dt);
  else scout.pose(clock, 0, 0, 0, false, false);
  if (descending()) {
    villageStep();
    if (mode === "orders") {
      camera.position.set(2 + sin(clock * 0.22), 4, 27);
      camera.lookAt(-5, -4, 49);
    } else if (mode === "conversation") {
      const a = residents[talking];
      const side = camera.aspect < 1 ? 0 : 1.05;
      camera.position.set(a.p.x + 0.25, a.p.y + 1.63, a.p.z - 2.15);
      camera.lookAt(
        a.p.x + side,
        a.p.y + (camera.aspect < 1 ? 0.53 : 1.46),
        a.p.z,
      );
      hero.root.visible = false;
      a.root.rotation.y = 0;
    }
  }
  if (watch()) villageStep();
  if (mode === "watch") {
    camera.position.set(p.x + 3.5 * sin(clock * 0.32), p.y + 2.2, p.z - 3.8);
    camera.lookAt(p.x, p.y + 1.2, p.z + 1);
    hero.pose(clock, 0, 0, 0, false, false);
    if (watch())
      band.forEach((a, i) => a.pose(clock + i, 0, 0, 0, false, false, true));
  }
  if (inRain()) stormFrame(dt);
  if (finishTime && mode === "play" && hero.root.visible) {
    const k = sin(PI * (1 - finishTime / 0.94)),
      mid = p.clone().lerp(finishPoint, 0.45);
    mid.y += 1.06;
    const shot = p
      .clone()
      .add(
        new V(
          -sin(yaw) * 2.26 + cos(yaw) * 2.68,
          1.28,
          cos(yaw) * 2.26 + sin(yaw) * 2.68,
        ),
      );
    if (free(shot.x, shot.z)) {
      camera.position.lerp(shot, k * k);
      const focus = camera
        .getWorldDirection(new V())
        .multiplyScalar(3)
        .add(camera.position);
      camera.lookAt(focus.lerp(mid, k * k));
    }
  }
  if (crossing()) bridgeFrame(dt);
  sky.position.copy(camera.position);
  dust.position.set(sin(clock * 0.24) * 4, sin(clock * 0.33), 0);
  northGate.visible = stage !== 6;
  rim.position.copy(p).add(new V(-1.27, 1.99, 1.05));
  let surfacePoints = water.geometry.attributes.position;
  for (let i = 0; i < surfacePoints.count; i++)
    surfacePoints.setZ(
      i,
      0.018 *
        sin(
          clock * 2 +
            surfacePoints.getX(i) * 4 +
            cos(surfacePoints.getY(i) * 7),
        ),
    );
  surfacePoints.needsUpdate = true;
  water.geometry.computeVertexNormals();
  light.position.copy(p).add(new V(28, 26, -61));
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
  fire.forEach((f, i) => (f.scale.y = 0.244 + sin(i + clock * 21) * 0.065));
  trails.forEach((track) => track());
  fly();
  flyStandards();
  mantle();
  windFX();
  sky.material.uniforms.stormMix.value = inRain() ? 1 : 0;
  sky.material.uniforms.time.value = clock;
  drawFilm();
}
// Each pointer owns one control until it is released or cancelled.
const stick = { x: 0, y: 0 },
  hands = new Map();
function clearHands() {
  hands.clear();
  stick.x = stick.y = 0;
  $("thumb").style.transform = "";
}
function moveTouch(e) {
  const hand = hands.get(e.pointerId);
  if (!hand) return;
  if (hand.code === "look") {
    yaw += (e.clientX - hand.x) * 0.007;
    pitch = clamp(pitch + (e.clientY - hand.y) * 0.005, -0.27, 0.78);
    hand.x = e.clientX;
    hand.y = e.clientY;
  } else if (hand.code === "stick") {
    const dx = e.clientX - hand.x,
      dy = e.clientY - hand.y,
      len = hypot(dx, dy),
      scale = max(hand.radius, len);
    stick.x = len < 6 ? 0 : dx / scale;
    stick.y = len < 6 ? 0 : -dy / scale;
    $("thumb").style.transform =
      "translate(" +
      stick.x * hand.radius +
      "px," +
      -stick.y * hand.radius +
      "px)";
  }
}
function endTouch(e) {
  const hand = hands.get(e.pointerId);
  if (!hand) return;
  hands.delete(e.pointerId);
  if (hand.code === "stick") {
    stick.x = stick.y = 0;
    $("thumb").style.transform = "";
  } else if (hand.code !== "look") window.onkeyup({ code: hand.code });
}
function bind(id, code) {
  const el = $(id);
  el.onpointerdown = (e) => {
    if (
      mode !== "play" ||
      (!$("map").hidden && code !== "KeyM" && code !== "Escape")
    )
      return;
    if (id === "view" && e.pointerType === "mouse") return;
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    if ([...hands.values()].some((h) => h.code === code)) return;
    let hand = { code, x: e.clientX, y: e.clientY };
    if (code === "stick") {
      const rect = el.getBoundingClientRect();
      hand.x = rect.left + rect.width / 2;
      hand.y = rect.top + rect.height / 2;
      hand.radius = rect.width * 0.36;
    }
    hands.set(e.pointerId, hand);
    if (code === "look" || code === "stick") moveTouch(e);
    else window.onkeydown({ code, repeat: false });
  };
  el.onpointermove = moveTouch;
  el.onpointerup = el.onlostpointercapture = el.onpointercancel = endTouch;
  el.oncontextmenu = (e) => e.preventDefault();
}
for (const [id, key] of Object.entries({
  view: "look",
  stick: "stick",
  charge: "KeyF",
  use: "KeyE",
  ride: "KeyH",
  spin: "KeyX",
  slash: "KeyJ",
  guard: "KeyK",
  roll: "KeyQ",
  jump: "Space",
  atlas: "KeyM",
  freeze: "Escape",
  aim: "KeyL",
}))
  bind(id, key);
for (let i = 0; i < 3; i++) $("lamp" + i).onclick = () => signalPress(i);
$("replay").onclick = () => {
  if (stage === -5 && mode === "play") {
    playback = 4;
    entered = 0;
  }
};
$("rideStart").onclick = fieldIntro;
function touchUI(d) {
  const solving = stage === -5;
  $("signals").hidden = !solving || !$("map").hidden;
  $("stick").hidden = solving;
  $("ride").hidden = !canRide();
  $("ride").textContent = mounted
    ? "Off"
    : distance(horse.position.x, horse.position.z) < 3.4
      ? "Ride"
      : "Call";
  $("use").hidden =
    solving ||
    mounted ||
    stage === -3 ||
    stage === 6 ||
    (descending() && stage <= 12) ||
    defendingFort() ||
    stage === 2 ||
    stage === 4;
  $("spin").style.opacity = energy < 32 ? ".44" : "1";
  $("jump").hidden = solving || mounted;
  for (const id of ["roll", "slash", "guard", "aim", "spin"])
    $(id).hidden = !living().length;
  if (!mobile) return;
  $("prompt").textContent = climb
    ? "Climbing"
    : solving
      ? ""
      : stage === -3 && !mounted
        ? "Tap Ride"
        : stage === -4 && alarm
          ? "Spotted " + Math.round(alarm * 100) + "%"
          : mounted && stage !== -3 && d < 4
            ? "Tap Off"
            : !$("use").hidden && d < 3.2
              ? "Tap Use"
              : stage === 2 || stage === 4
                ? ""
                : "Swipe to look";
}

let last = performance.now();
function animate(now) {
  frame(clamp((now - last) * 0.001, 0, 0.06));
  last = now;
  requestAnimationFrame(animate);
}
title();
requestAnimationFrame(animate);
