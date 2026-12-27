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
  new T.DirectionalLight(0xb5cbe0, 0.25),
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
scene.fog = new T.FogExp2(0x354955, 0.033);
const light = place(scene, new T.DirectionalLight(0xb3d8ff, 2.15), 48, 37, -55);
scene.add(light.target, new T.HemisphereLight(0xafcfff, 0x71665d, 0.93));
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
const height = () => 0,
  wood = 0x412619;
let attack = 0,
  vertical = 0,
  combo = 0;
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
    0x292c32,
    0x802f1b,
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
          0.09,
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
      0.978 - 0.033 * load - 0.021 * (1 - speed) + 0.007 * sin(3 * t);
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
// Baked motion start
// prettier-ignore
const baked = {"kneel":{"drop":[0.0,0.00033,0.0018,0.00512,0.01102,0.02022,0.03343,0.05132,0.07375,0.09994,0.12912,0.16049,0.19328,0.2267,0.25995,0.29227,0.32286,0.35093,0.37572,0.39642,0.41238,0.4239,0.43169,0.43648,0.43897,0.4399,0.43966,0.43632,0.43051,0.4236,0.41696,0.41197,0.41],"tilt":[0.0,0.00206,0.0089,0.02146,0.04072,0.06763,0.10316,0.14811,0.20097,0.25844,0.31719,0.37386,0.42513,0.46765,0.4995,0.5219,0.5365,0.54495,0.54889,0.54998,0.54557,0.52916,0.50346,0.47145,0.43609,0.40037,0.36723,0.33847,0.31443,0.29534,0.28141,0.27289,0.27],"reach":[0.0,0.01317,0.04836,0.09907,0.15879,0.22102,0.27927,0.32745,0.36572,0.39903,0.43246,0.47111,0.52004,0.58431,0.66489,0.75353,0.84075,0.91709,0.97306,0.99919,0.9979,0.98943,0.97458,0.95345,0.92617,0.89285,0.85363,0.8102,0.7662,0.7254,0.69159,0.66853,0.66]},"evade":{"dip":[0.0,0.00391,0.01494,0.03208,0.05428,0.08053,0.10978,0.14086,0.1725,0.20344,0.23241,0.25815,0.27978,0.29702,0.30963,0.31737,0.32,0.31413,0.29838,0.27551,0.24828,0.21948,0.1917,0.16575,0.14125,0.11781,0.09502,0.07251,0.05062,0.03085,0.01477,0.00396,0.0],"lean":[0.0,0.01948,0.07031,0.14112,0.2205,0.29707,0.36014,0.40726,0.44125,0.46505,0.48157,0.49374,0.50341,0.51078,0.51596,0.519,0.52,0.51227,0.49135,0.46063,0.42353,0.38344,0.34356,0.30472,0.26625,0.22742,0.18754,0.1459,0.1035,0.06391,0.03094,0.00837,0.0]},"pull":{"shoulder":[0.24,0.27341,0.37075,0.52772,0.74,1.00116,1.29625,1.60822,1.92,2.21244,2.458,2.62706,2.69,2.68813,2.675,2.63937,2.57,2.426,2.1985,1.92425,1.64,1.37644,1.14,0.93106,0.75,0.59716,0.47275,0.37697,0.31,0.26953,0.24875,0.24109,0.24],"bend":[0.0,0.00344,0.0125,0.02531,0.04,0.05469,0.0675,0.07656,0.08,0.07219,0.055,0.03781,0.03,0.03016,0.03125,0.03422,0.04,0.05836,0.09313,0.13633,0.18,0.21727,0.24563,0.26367,0.27,0.25918,0.23031,0.18879,0.14,0.08965,0.04469,0.01238,0.0],"elbow":[0.42,0.46219,0.555,0.64781,0.69,0.66656,0.6075,0.52969,0.45,0.38281,0.3325,0.30094,0.29,0.30341,0.34575,0.42022,0.53,0.67413,0.835,0.99088,1.12,1.20603,1.25425,1.27534,1.28,1.25086,1.17062,1.05008,0.9,0.7343,0.57937,0.46477,0.42]},"fall":{"roll":[0.0,0.00681,0.02444,0.04868,0.07532,0.10025,0.12256,0.14524,0.1715,0.20454,0.24719,0.2999,0.3622,0.43364,0.51376,0.60374,0.70758,0.82957,0.97401,1.14323,1.32027,1.47726,1.58616,1.61957,1.59656,1.55202,1.50479,1.47371,1.47215,1.48366,1.49966,1.51387,1.52],"sink":[0.0,0.00052,0.00419,0.01413,0.0335,0.06613,0.11739,0.18178,0.252,0.32073,0.38149,0.43291,0.47557,0.51005,0.53696,0.55815,0.57777,0.60015,0.62965,0.66981,0.71605,0.75924,0.79019,0.79991,0.79531,0.7864,0.77696,0.77074,0.77129,0.7782,0.7878,0.79632,0.8]},"lift":{"bend":[0.0,0.01861,0.06763,0.1369,0.21621,0.29539,0.36477,0.42056,0.46281,0.49161,0.50707,0.50998,0.50941,0.5072,0.50228,0.49358,0.48,0.46066,0.43546,0.40445,0.36773,0.32536,0.27759,0.22639,0.17489,0.12623,0.08357,0.05,0.02674,0.01209,0.00406,0.00069,0.0],"raise":[0.0,0.0,0.0,0.0,0.0,0.0,0.00132,0.00836,0.0217,0.04159,0.06829,0.10205,0.14305,0.19131,0.24687,0.30976,0.38,0.4571,0.53844,0.6209,0.70133,0.7766,0.84366,0.90051,0.9458,0.97821,0.99642,1.0,1.0,1.0,1.0,1.0,1.0],"reach":[0.0,0.02459,0.09123,0.18925,0.30797,0.43671,0.56502,0.68519,0.79125,0.87727,0.93732,0.96704,0.98313,0.99288,0.99789,0.99974,1.0,0.99446,0.98102,0.9644,0.94937,0.94067,0.94067,0.94394,0.94938,0.9564,0.9644,0.97281,0.98102,0.98843,0.99446,0.99852,1.0]},"sever":{"blade":[0.3,0.33417,0.44128,0.62825,0.90197,1.26835,1.6995,2.12688,2.47953,2.68647,2.75563,2.79488,2.81367,2.81954,2.80937,2.62602,2.27406,1.83059,1.37269,0.97273,0.65661,0.42383,0.27363,0.20455,0.17531,0.159,0.15183,0.15005,0.15645,0.19099,0.23899,0.28161,0.3],"twist":[0.1,0.06638,-0.02256,-0.14891,-0.29478,-0.44235,-0.57711,-0.68845,-0.76602,-0.79943,-0.78998,-0.75273,-0.6876,-0.59421,-0.47222,-0.3237,-0.155,0.0271,0.21582,0.40373,0.57721,0.71908,0.81213,0.83911,0.78875,0.68097,0.54341,0.40369,0.28844,0.20721,0.15541,0.12802,0.12],"dip":[0.0,0.00368,0.0122,0.0218,0.02871,0.02926,0.02304,0.0136,0.00469,9e-05,0.00016,0.00168,0.0061,0.01502,0.03009,0.0534,0.08313,0.11644,0.15052,0.18259,0.21045,0.23221,0.24598,0.24983,0.24004,0.2175,0.18553,0.1474,0.10647,0.06672,0.03269,0.00893,0.0]},"stride":{"knee":[0.0,0.00994,0.039,0.08606,0.15,0.22966,0.32375,0.43097,0.55,0.67628,0.79225,0.87709,0.91,0.87905,0.7983,0.6859,0.56,0.4368,0.32474,0.23031,0.16,0.11765,0.09648,0.08707,0.08,0.06793,0.05185,0.03485,0.02,0.00971,0.00363,0.00074,0.0],"arm":[-0.6,-0.58931,-0.55817,-0.50794,-0.44,-0.35543,-0.25415,-0.1358,0.0,0.15103,0.30478,0.44613,0.56,0.63536,0.67754,0.69595,0.7,0.68486,0.64129,0.57208,0.48,0.36879,0.24603,0.12025,0.0,-0.10814,-0.2054,-0.29496,-0.38,-0.46153,-0.53192,-0.58134,-0.6]},"flinch":{"chest":[0.0,0.01686,0.06165,0.12566,0.2002,0.27657,0.34607,0.40068,0.43938,0.46488,0.47995,0.48733,0.48977,0.48964,0.47793,0.45247,0.417,0.37528,0.33107,0.28811,0.24976,0.2164,0.18707,0.16081,0.13666,0.11365,0.09086,0.06824,0.04697,0.02828,0.01339,0.00355,0.0],"head":[0.0,-0.00919,-0.03247,-0.06345,-0.0957,-0.12283,-0.13843,-0.13301,-0.095,-0.03355,0.04035,0.11572,0.18156,0.22727,0.25709,0.27739,0.29,0.29675,0.29947,0.3,0.29577,0.28001,0.25508,0.2236,0.1882,0.15153,0.11618,0.08402,0.05591,0.03265,0.01505,0.00389,0.0]},"roll":{"turn":[0.0,-0.00297,-0.02375,-0.08016,-0.19,-0.3849,-0.66139,-0.98469,-1.32,-1.63868,-1.93678,-2.21648,-2.48,-2.731,-2.979,-3.235,-3.51,-3.81139,-4.13223,-4.46195,-4.79,-5.10546,-5.39584,-5.64831,-5.85,-5.99272,-6.0869,-6.14763,-6.19,-6.22606,-6.2557,-6.27579,-6.28318],"lift":[0.95,0.92188,0.8525,0.76437,0.68,0.6175,0.5775,0.55625,0.55,0.56449,0.60031,0.64598,0.69,0.72309,0.74469,0.75645,0.76,0.74883,0.71938,0.67773,0.63,0.58227,0.54063,0.51117,0.5,0.50918,0.53781,0.58754,0.66,0.75277,0.84719,0.92051,0.95],"tuck":[0.0,0.04687,0.165,0.32063,0.48,0.61563,0.725,0.81187,0.88,0.9325,0.97,0.9925,1.0,1.0,1.0,1.0,1.0,0.99469,0.98085,0.96158,0.94,0.91793,0.89201,0.85758,0.81,0.74515,0.66112,0.55652,0.43,0.28522,0.14603,0.04132,0.0]},"spin":{"turn":[0.0,0.09063,0.29,0.48938,0.58,0.57037,0.52598,0.4236,0.24,-0.0432,-0.4249,-0.89916,-1.46,-2.09663,-2.77886,-3.47166,-4.14,-4.75434,-5.30714,-5.79637,-6.22,-6.57383,-6.84507,-7.01878,-7.08,-7.0627,-7.0097,-6.91935,-6.79,-6.62677,-6.46189,-6.33436,-6.28318],"lift":[0.94,0.92707,0.89469,0.85246,0.81,0.77535,0.75031,0.73512,0.73,0.74703,0.79125,0.85234,0.92,0.98453,1.03875,1.07609,1.09,1.07992,1.05062,1.00352,0.94,0.86398,0.78937,0.73258,0.71,0.71598,0.73344,0.76168,0.8,0.84613,0.89156,0.92621,0.94],"extend":[0.0,0.05156,0.165,0.27844,0.33,0.31125,0.27,0.22875,0.21,0.22394,0.263,0.32306,0.4,0.48947,0.58625,0.68491,0.78,0.86584,0.93575,0.98278,1.0,0.99144,0.9655,0.92181,0.86,0.77978,0.68125,0.56459,0.43,0.28209,0.14325,0.04028,0.0]},"land":{"bend":[0.0,0.06299,0.22266,0.43506,0.65625,0.84228,0.94922,0.95816,0.94714,0.92658,0.89697,0.85878,0.81251,0.75864,0.69807,0.63267,0.56442,0.4953,0.42731,0.36243,0.30248,0.24805,0.19918,0.15593,0.11832,0.0864,0.06021,0.03953,0.02384,0.01259,0.00523,0.00122,0.0]},"jump":{"lead":[0.0,0.09446,0.32959,0.63301,0.93234,1.15521,1.26271,1.32826,1.36625,1.3842,1.38963,1.38899,1.37499,1.34739,1.30989,1.26619,1.22,1.17413,1.12785,1.07956,1.02765,0.97049,0.90661,0.83587,0.75902,0.67682,0.59003,0.49946,0.40847,0.32437,0.25483,0.20748,0.19],"trail":[0.0,-0.05353,-0.18352,-0.34409,-0.48937,-0.57349,-0.57754,-0.56497,-0.54248,-0.51085,-0.47088,-0.42338,-0.36943,-0.31056,-0.24832,-0.18428,-0.12,-0.05685,0.0045,0.06359,0.11994,0.17308,0.22246,0.26659,0.30342,0.33084,0.34678,0.34798,0.32187,0.27679,0.22695,0.18661,0.17]},"counter":{"brace":[0.0,0.03631,0.13226,0.26841,0.42529,0.58346,0.72345,0.82881,0.90297,0.95186,0.98074,0.99488,0.99955,0.99905,0.96824,0.90195,0.811,0.70618,0.5983,0.49815,0.4153,0.3501,0.29876,0.25748,0.22247,0.18992,0.15612,0.12005,0.08428,0.05159,0.02479,0.00666,0.0]}};
// Baked motion end
function sample(curve, u) {
  const k = clamp(u, 0, 1) * 32,
    i = Math.min(31, Math.floor(k));
  return curve[i] + (curve[i + 1] - curve[i]) * (k - i);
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
const time = { value: 0 };
sky.material.uniforms.stormMix.value = 0.9;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
light.shadow.camera.left = -14;
light.shadow.camera.right = 14;
light.shadow.camera.top = 14;
light.shadow.camera.bottom = -14;
light.shadow.camera.updateProjectionMatrix();
const rainStone = stone(17, 120);
rainStone.map.repeat.set(3, 18);
rainStone.roughness = 0.54;
rainStone.onBeforeCompile = (s) => {
  s.uniforms.storyTime = time;
  s.fragmentShader =
    "uniform float storyTime;\n" +
    s.fragmentShader
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
vec2 road=vMapUv*vec2(5.6667,6.6667);
float water=smoothstep(.46,.73,.5+.21*sin(road.x*1.67+sin(road.y*4.))+.24*cos(road.y*1.76+road.x));
vec2 cell=fract(road*1.92)-.5;
float pulse=fract(storyTime*1.42+fract(sin(dot(floor(road*1.92),vec2(19.3,43.)))*2387.));
float ring=exp(-1240.*pow(abs(length(cell)-pulse*.46),2.))*(1.-pulse);
diffuseColor.rgb*=1.-.56*water;
diffuseColor.rgb+=water*(.018+.046*ring)*vec3(.54,.81,1.);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\n roughnessFactor=mix(.75,.19,water);",
      );
};
box(scene, rainStone, 0, -0.18, 0, 17, 0.36, 120);
const basalt = stone(15, 5),
  blocks11 = [],
  ember = new T.MeshBasicMaterial({ color: 0xffdc8a }),
  fires = [];
function inst(g, m, rows) {
  const a = new T.InstancedMesh(g, mat(m), rows.length),
    o = new T.Object3D();
  rows.forEach(([x, y, z, w, h, d, r = 0], i) => {
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.y = r;
    o.updateMatrix();
    a.setMatrixAt(i, o.matrix);
  });
  scene.add(a);
  a.castShadow = a.receiveShadow = true;
  return a;
}
function fire(x, z, y = 1.8) {
  const g = group(scene, x, y, z);
  fires.push(g);
  cyl(g, wood, 0, -y / 2, 0, 0.058, y, 0.058);
  mesh(g, new T.CylinderGeometry(0.22, 0.08, 0.31, 12), steel, 0, -0.03, 0);
  const f = profile(g, ember, [
    [0.09, 0.083, 0.105],
    [0.18, 0.127, 0.12],
    [0.25, 0.084, 0.09],
    [0.38, 0.043, 0.055, 0.018],
    [0.54, 0.002, 0.002, 0.064],
  ]);
  for (let j = 0; j < 5; j++) {
    let k = j * 1.257;
    box(g, steel, 0.171 * sin(k), 0.094, 0.171 * cos(k), 0.019, 0.245, 0.021);
  }
  f.castShadow = false;
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      transparent: true,
      opacity: 0.61,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sprite.scale.set(3.6, 3.6, 1);
  place(g, sprite, 0, 0.26, 0);
}
const pixels = new Uint8Array(64 * 64 * 4);
for (let i = 0; i < 4096; i++) {
  let r = hypot((i % 64) - 32, Math.floor(i / 64) - 32) / 32;
  pixels.set([255, 83, 13, 255 * max(0, 1 - r) ** 3], 4 * i);
}
const glow = new T.DataTexture(pixels, 64, 64);
glow.needsUpdate = true;
const lanterns = Array.from({ length: 4 }, () =>
  place(scene, new T.PointLight(0xff8935, 7, 10, 1.6), 0, 0, 0),
);
for (let s of [-1, 1]) {
  box(scene, stone(119, 3), s * 6.4, -0.4, 0, 1.2, 2.64, 119);
  for (let i = -29; i < 30; i++) {
    let z = i * 2;
    blocks11.push(
      [s * 6.4, 1.22, z, 1.14, 0.69, 1.28],
      [s * 6.4, 1.59, z, 1.21, 0.1, 1.36],
      [s * 6.4, 0.91, z, 1.32, 0.12, 2],
    );
    if (i % 6 === 0) fire(s * 5.35, z);
  }
  for (let j = 0; j < 5; j++) {
    const z = 46 - 24 * j;
    cyl(scene, stone(29, 13), s * 12, -2, z, 5.5, 14, 5.5);
    for (let i = 0; i < 20; i++) {
      const a = (i * PI) / 10;
      blocks11.push([
        s * 12 + 5.08 * sin(a),
        5.5,
        z + 5.08 * cos(a),
        1.03,
        1.25,
        0.83,
        a,
      ]);
    }
  }
}
for (let z of [27, 1, -28, -49]) {
  for (let s of [-1, 1]) {
    box(scene, basalt, s * 4.08, 3.4, z, 4.2, 6.8, 2.5);
    for (let y of [0.35, 3.4, 6.6])
      box(scene, basalt, s * 4.18, y, z, 4.64, 0.24, 2.97);
    fire(s * 2.75, z + 1.62, 2.3);
  }
  box(scene, basalt, 0, 6.25, z, 6.4, 1.17, 2.5);
  for (let i = 0; i < 15; i++) {
    let a = ((i + 0.5) * PI) / 15;
    const m = box(
      scene,
      stone(1, 1),
      2.31 * cos(a),
      3.44 + 2.31 * sin(a),
      z,
      0.48,
      0.76,
      2.79,
    );
    m.rotation.z = a - PI / 2;
  }
  for (let i = -4; i <= 4; i++)
    blocks11.push([i * 1.39, 7.25, z, 0.86, 1.07, 2.45]);
}
inst(unit, basalt, blocks11);
const valley = [],
  windows = [];
for (let i = 0; i < 340; i++) {
  const a = rnd() * 6.28,
    r = 89 + rnd() * 112;
  valley.push([
    r * sin(a),
    -32,
    r * cos(a),
    14 + rnd() * 23,
    28 + rnd() * 34,
    15 + rnd() * 15,
    a,
  ]);
}
const mountains = inst(new T.IcosahedronGeometry(1, 2), 0x1e2c31, valley);
mountains.castShadow = mountains.receiveShadow = false;
for (let i = 0; i < 260; i++)
  windows.push([
    (rnd() - 0.5) * 91,
    -1 + rnd() * 9,
    -58 - rnd() * 27,
    0.17,
    0.24,
    0.13,
  ]);
const village = inst(unit, ember, windows);
const rainCount = mobile ? 1050 : 3300,
  rainData = new Float32Array(rainCount * 6);
const rainGeo = new T.BufferGeometry();
rainGeo.setAttribute("position", new T.BufferAttribute(rainData, 3));
for (let i = 0; i < rainData.length; i += 6) {
  rainData[i] = rnd() * 25 - 12.5;
  rainData[i + 1] = rnd() * 14;
  rainData[i + 2] = rnd() * 31 - 22;
}
const rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({
    color: 0xc1dbed,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
  }),
);
rain.frustumCulled = false;
scene.add(rain);
function makeBell(x, z) {
  const b = group(scene, x, 3.95, z);
  profile(
    b,
    new T.MeshStandardMaterial({
      color: 0xad7336,
      metalness: 0.57,
      roughness: 0.34,
      side: T.DoubleSide,
    }),
    [
      [-1.42, 0.74, 0.74],
      [-1.36, 0.76, 0.76],
      [-1.27, 0.63, 0.63],
      [-1.2, 0.61, 0.61],
      [-1.13, 0.55, 0.55],
      [-0.54, 0.42, 0.42],
      [-0.32, 0.36, 0.36],
      [-0.21, 0.16, 0.16],
      [0, 0.09, 0.09],
    ],
  );
  for (let [y, r] of [
    [-1.31, 0.71],
    [-1.16, 0.59],
    [-0.6, 0.45],
    [-0.52, 0.44],
  ])
    mesh(b, new T.TorusGeometry(r, 0.028, 8, 44), brass, 0, y, 0).rotation.x =
      PI / 2;
  cyl(b, steel, 0, -1, 0, 0.04, 1.21, 0.04);
  oval(b, brass, 0, -1.55, 0, 0.16, 0.17, 0.16);
  box(scene, wood, x, 4, z, 4.72, 0.25, 0.31);
  for (let s of [-1, 1]) {
    box(scene, wood, x + s * 2.11, 2, z, 0.24, 4, 0.27);
    box(scene, wood, x + s * 1.65, 3.52, z, 0.17, 1.3, 0.18).rotation.z =
      -s * 0.78;
  }
  return b;
}
const bell = makeBell(0, -42),
  rope = cyl(bell, 0xe5bc7d, 0, -2.34, 0, 0.032, 1.55, 0.032);
const gate = group(scene, 0, 0, 1);
for (let i = -5; i <= 5; i++) {
  box(gate, wood, i * 0.35, 2.52, 0, 0.338, 5, 0.22);
  for (let y of [1, 2.9])
    oval(gate, brass, i * 0.35, y, 0.181, 0.048, 0.048, 0.041);
}
for (let y of [1, 2.9, 4.2]) box(gate, steel, 0, y, 0.13, 4, 0.136, 0.072);
const wheel = group(scene, -2.78, 1.26, 2.54);
mesh(wheel, new T.TorusGeometry(0.63, 0.069, 12, 32), wood, 0, 0, 0);
for (let i = 0; i < 4; i++)
  box(wheel, brass, 0, 0, 0, 0.063, 1.63, 0.084).rotation.z = (i * PI) / 4;
cyl(wheel, brass, 0, 0, 0, 0.126, 0.3, 0.126).rotation.x = PI / 2;
const cordLine = cord(
  scene,
  0xb99368,
  [
    [0, 0.98, -42],
    [0.33, 0.27, -40],
    [0.92, 0.07, -37],
    [2, 0.53, -34],
  ],
  0.028,
);
const ties = group(scene, 2, 0.65, -34);
for (let i = 0; i < 4; i++)
  mesh(
    ties,
    new T.TorusGeometry(0.3, 0.022, 8, 36),
    0xc89c67,
    0,
    i * 0.04,
    0,
  ).rotation.x = PI / 2;
const hero = actor(0, 39),
  watch = actor(0, 17, 2),
  captain = actor(0, -20, 4),
  boy = actor(2, -34, 6),
  tara = actor(-2, 37, 8);
const p = hero.p;
for (const a of [boy, tara]) a.blade.visible = a.rig.dhal.visible = false;
const cloakGeo = new T.PlaneGeometry(1, 1, 24, 32),
  cloth = mesh(
    hero.rig.body,
    cloakGeo,
    new T.MeshStandardMaterial({
      color: 0x42231c,
      side: T.DoubleSide,
      roughness: 0.85,
    }),
    0,
    0,
    0,
  );
function drape(t, pace) {
  const pos = cloakGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = (i % 25) / 24 - 0.5,
      u = Math.floor(i / 25) / 32;
    pos.setXYZ(
      i,
      x * (0.52 + 0.4 * u) + u * u * 0.09 * sin(3 * t - u * 4),
      0.48 - u * (1.02 + 0.035 * sin(x * 31 + u * t * 3)),
      0.146 +
        0.115 * u +
        0.033 * sin(x * 39 + 2 * u) +
        u * u * (0.11 + 0.32 * pace + 0.082 * sin(5 * t - 4 * u + x * 5)),
    );
  }
  pos.needsUpdate = true;
  cloakGeo.computeVertexNormals();
}
hero.rig.dhal.position.z = 0.26;
const sounds = {
  missing: "audio/t2.mp3",
  promise: "audio/k2.mp3",
  home: "audio/t4.mp3",
  answer: "audio/k4.mp3",
};
let audio,
  player,
  on = true;
function speak(id) {
  if (!on || !window.Audio) return;
  player ??= new Audio();
  player.src = sounds[id];
  player.play()?.catch(() => {});
}
function tone(f, d, v = 0.13, delay = 0, end = f) {
  if (!audio || !on) return;
  const a = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime + delay;
  a.frequency.setValueAtTime(f, t);
  a.frequency.exponentialRampToValueAtTime(end, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(g);
  g.connect(audio.destination);
  a.start(t);
  a.stop(t + d);
}
function ring(delay = 0) {
  [169, 337, 413, 679, 947, 1513].forEach((f, i) =>
    tone(f, 5 - i * 0.61, 0.21 / (i + 1), delay),
  );
}
// Emit short, gravity-driven particles at the two blades.
const sparks = Array.from({ length: 18 }, () => {
  const m = box(scene, ember, 0, 0, 0, 0.017, 0.017, 0.106);
  m.castShadow = m.visible = false;
  m.vel = new V();
  return m;
});
function clang() {
  if (foe)
    for (const m of sparks) {
      m.visible = true;
      m.age = 0.15 + 0.24 * rnd();
      m.position.copy(p).lerp(foe.p, 0.5);
      m.position.y = 1.14;
      m.vel.set(8 * rnd() - 4, 4 * rnd(), 5 * rnd() - 2.5);
    }
  tone(937, 0.48, 0.1);
  tone(1544, 0.36, 0.065);
  tone(142, 0.19, 0.18, 0, 47);
}
let drizzle;
function unlock() {
  if (!on || !window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    const samples = audio.createBuffer(
        1,
        3 * audio.sampleRate,
        audio.sampleRate,
      ),
      channel = samples.getChannelData(0);
    let low = 0;
    for (let i = 0; i < channel.length; i++) {
      low = 0.84 * low + 0.16 * (Math.random() * 2 - 1);
      channel[i] = low;
    }
    const noise = audio.createBufferSource();
    drizzle = audio.createGain();
    drizzle.gain.value = 0.115;
    noise.buffer = samples;
    noise.loop = true;
    noise.connect(drizzle);
    drizzle.connect(audio.destination);
    noise.start();
  }
  audio.resume();
}
$("voice").onclick = () => {
  on = !on;
  if (!on) {
    player?.pause();
    audio?.suspend();
  } else unlock();
  $("voice").textContent = on ? "Sound on" : "Sound off";
};
const keys = new Set(),
  stick = new V(),
  velocity = new V(),
  reduced = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
let mode = "title",
  phase = 0,
  elapsed = 0,
  clock = 0,
  freeze = 0,
  health = 100,
  stride = 0,
  guard = 0,
  evade = 0,
  dir = 1,
  wound = 0,
  hitDone = false,
  foe = null,
  mercy = false,
  ally = false,
  caption = "",
  life = 0,
  signal = 0,
  oldMode = "",
  flag = 0,
  buffer = 0,
  openingTime = 0;
const lines = (msg, d = 4) => {
  caption = msg;
  life = d;
};
function clear() {
  keys.clear();
  stick.set(0, 0, 0);
  $("thumb").style.transform = "";
  velocity.set(0, 0, 0);
  buffer = 0;
}
function state(n) {
  phase = n;
  elapsed = 0;
  flag = 0;
  caption = "";
  life = 0;
  clear();
}
function soldier(a, z, h) {
  Object.assign(a, {
    hp: h,
    max: h,
    wind: 0,
    wait: 0.65,
    stun: 0,
    dead: 0,
    n: 0,
    recover: 0,
  });
  a.p.set(0, 0, z);
  a.root.rotation.set(0, PI, 0);
  a.root.visible = true;
  a.blade.visible = true;
}
function init() {
  for (const m of sparks) m.visible = false;
  p.set(0, 0, 39);
  hero.root.rotation.y = 0;
  hero.blade.visible = true;
  $("flash").style.opacity = 0;
  tara.p.set(-1.6, 0, 37);
  boy.p.set(2, 0, -34);
  boy.root.rotation.y = PI;
  tara.root.rotation.y = PI;
  tara.root.visible = boy.root.visible = true;
  gate.position.y = 0;
  wheel.rotation.z = bell.rotation.z = 0;
  soldier(watch, 17, 6);
  soldier(captain, -18, 14);
  health = 100;
  guard = attack = evade = signal = freeze = stride = wound = 0;
  combo = 3;
  mercy = ally = false;
  foe = null;
  state(0);
}
function start() {
  unlock();
  player?.pause();
  init();
  rope.visible = true;
  mode = "story";
  $("menu").hidden = false;
  showGame();
  ring();
  ring(3.15);
}
function showGame() {
  $("menu").hidden = true;
  $("hud").hidden = false;
}
function panel(kind, title, sub, text, button) {
  mode = kind;
  clear();
  $("hud").hidden = true;
  $("menu").hidden = false;
  $("title").textContent = title;
  $("sub").textContent = sub;
  $("story").textContent = text;
  $("play").textContent = button;
  $("restart").hidden = kind === "end";
  $("book").hidden = kind !== "end";
}
function pause() {
  if (mode === "pause") {
    mode = oldMode;
    showGame();
    if (on) {
      audio?.resume();
      if (player && !player.ended) player.play()?.catch(() => {});
    }
    return;
  }
  if (mode !== "story") return;
  oldMode = mode;
  player?.pause();
  audio?.suspend();
  panel("pause", "MAVALA", "The Third Bell", "The rain can wait.", "Resume");
}
function retry() {
  mode = "story";
  showGame();
  health = 100;
  wound = guard = attack = evade = freeze = 0;
  const last = phase === 6;
  p.set(0, 0, last ? -8 : 23);
  soldier(foe, last ? -18 : 17, last ? (mercy ? 10 : 14) : 6);
  state(phase);
  combatTip();
}
$("play").disabled = false;
$("play").onclick = () =>
  mode === "pause" ? pause() : mode === "lost" ? retry() : mode==="end"?openNovel(true):start();
$("restart").onclick = start;
$("pause").onclick = pause;
window.onblur = () => {
  if (mode === "story") pause();
};
function combatTip() {
  lines(
    mobile
      ? "Guard just before impact, then cut. Evade low sweeps."
      : "K just before impact to deflect. J to counter. Q to evade a sweep.",
    4,
  );
}
function fight(a, n) {
  state(n);
  foe = a;
  combatTip();
  if (a === captain && mercy) {
    a.hp = a.max = 10;
    lines(
      "“He’s wounded on his left,” the watchman calls. “Make him turn!”",
      3.4,
    );
  }
}
function skip() {
  if (mode !== "story") return;
  if (!phase) {
    state(1);
    tara.root.visible = false;
    player?.pause();
    lines("Tara’s brother knows the bell code. He hasn’t come home.", 4);
  } else if (phase === 10) finish();
}
$("skip").onclick = skip;
function finish() {
  panel("end","DAWN",mercy&&ally?"The fourth bell":ally?"The way home":"A long silence",
  (ally?"The families climb at the third bell. ":"Ganu leads the families up at daybreak. ")+
  "At the granary, Aai counts forty-eight homes. Tara counts forty-nine. A woman asks for bread. According to the ledger, she died eight years ago.",
  "Continue in Hindi · Chapter 5 →");
  $("book").textContent="Replay 3D prologue";
}
const embeddedNovel=null;
const reader=$("reader");
function openNovel(carry){
 const query=carry?"from=game&mercy="+Number(mercy)+"&ally="+Number(ally):"";
 clear();player?.pause();audio?.suspend();reader.hidden=false;
 if(embeddedNovel){
 reader.name=query;
 reader.srcdoc=embeddedNovel.replace('location.protocol==="about:"?window.name:location.search',JSON.stringify(query))
 }else reader.src="Kahani.html?v=12"+(query?"&"+query:"");
 $("menu").inert=true;
}
$("book").onclick=()=>mode==="end"?start():openNovel(false);
window.onmessage=e=>{
 if(e.source!==reader.contentWindow||e.data!=="mavala-close")return;
 reader.hidden=true;reader.removeAttribute("srcdoc");reader.src="about:blank";
 $("menu").inert=false;$("play").focus()
};
const near = (x, z, r = 2.25) => hypot(p.x - x, p.z - z) < r;
function prompt() {
  if (phase === 3 && elapsed > 1.25)
    return ["E · Offer your hand", "X · Walk away"];
  if (phase === 4 && (!mercy || elapsed > 6.3) && near(-2.78, 3))
    return ["E · Lift gate"];
  if (phase === 7 && near(2, -34)) return ["E · Free him"];
  if (phase === 9 && elapsed > 2 && near(0, -42))
    return ["E · Sound the all-clear", "X · Cut the rope"];
  return [];
}
function act(other = false) {
  if (mode !== "story" || !prompt()[other ? 1 : 0]) return;
  if (phase === 3) {
    mercy = !other;
    state(4);
    if (mercy) {
      lines("KESHAV　 Take my hand. Nobody gets left behind.", 4.9);
      speak("promise");
    } else
      lines(
        "Behind you, the watchman whispers, “I was trying to stop the bell.”",
        5,
      );
  } else if (phase === 4) {
    state(5);
    hero.blade.visible = false;
    lines("The wheel turns. A second rope runs through the gate.", 3);
  } else if (phase === 7) {
    state(8);
    hero.blade.visible = false;
    lines(
      "“I rang twice so you’d hear me. Your father taught me. Two means wait.”",
      5,
    );
  } else if (phase === 9) {
    ally = !other;
    state(10);
    hero.blade.visible = !ally;
    tara.root.visible = true;
    tara.p.set(-1.6, 0, -37);
    tara.root.rotation.y = 0;
    if (ally) ring(0.96);
    else tone(320, 0.25, 0.11, 1, 58);
  }
}
$("use").onclick = () => act();
$("alt").onclick = () => act(true);
const fighting = () => phase === 2 || phase === 6;
function press(k) {
  if (k === "Escape") return pause();
  if (mode !== "story") return;
  if (k === "Enter" || k === "Space") return skip();
  if (k === "KeyE" || k === "KeyX") return act(k === "KeyX");
  if (!fighting()) return;
  if (k === "KeyK" && !attack) guard = 0.26;
  if (k === "KeyJ") buffer = 0.23;
  if (k === "KeyQ" && !attack && !evade) {
    dir = keys.has("KeyA") || stick.x < -0.2 ? -1 : 1;
    if (abs(p.x) > 2.9) dir = -Math.sign(p.x);
    evade = 0.63;
    guard = 0;
  }
}
window.onkeydown = (e) => {
  if (!e.repeat) press(e.code);
  keys.add(e.code);
};
window.onkeyup = (e) => keys.delete(e.code);
for (let [id, k] of [
  ["slash", "KeyJ"],
  ["guard", "KeyK"],
  ["dodge", "KeyQ"],
]) {
  const el = $(id);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    press(k);
    keys.add(k);
  };
  el.onpointerup = el.onpointercancel = () => keys.delete(k);
}
$("view").onpointerdown = (e) => {
  if (!mobile && mode === "story") press(e.button === 2 ? "KeyK" : "KeyJ");
};
window.oncontextmenu = (e) => e.preventDefault();
const pad = $("stick");
function steer(e) {
  const r = pad.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    z = e.clientY - r.top - r.height / 2,
    d = max(r.width * 0.38, hypot(x, z));
  stick.set(x / d, 0, z / d);
  $("thumb").style.transform =
    "translate(" + stick.x * 32 + "px," + stick.z * 32 + "px)";
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  steer(e);
};
pad.onpointermove = (e) => {
  if (pad.hasPointerCapture(e.pointerId)) steer(e);
};
pad.onpointerup = pad.onpointercancel = () => {
  stick.set(0, 0, 0);
  $("thumb").style.transform = "";
};
const turn = (a, t, s) => {
  a.root.rotation.y +=
    atan2(sin(t - a.root.rotation.y), cos(t - a.root.rotation.y)) * min(1, s);
};
function combat(dt) {
  const a = foe,
    x = a.p.x - p.x,
    z = a.p.z - p.z,
    d = hypot(x, z) || 0.001;
  turn(hero, atan2(-x, -z), dt * 18);
  turn(a, atan2(x, z), dt * 13);
  a.stun = max(0, a.stun - dt);
  a.recover = max(0, a.recover - dt);
  const boss = a === captain,
    sweep = boss && a.n % 3 === 2;
  if (!attack && !evade && buffer > 0) {
    combo = (combo + 1) % 4;
    attack = moves[combo].duration;
    hitDone = false;
    buffer = guard = 0;
    tone(168, 0.21, 0.05, 0, 45);
  }
  if (attack > 0) {
    const m = moves[combo];
    attack = max(0, attack - dt);
    if (!hitDone && attack <= (1 - m.hit) * m.duration) {
      hitDone = true;
      if (d < m.reach) {
        const open = a.stun > 0 || a.recover > 0;
        a.hp = max(0, a.hp - (open ? m.power + 1 : 1));
        clang();
        freeze = reduced ? 0 : 0.047;
        if (open || (!boss && combo === 3)) {
          a.stun = 0.34;
          a.wind = 0;
        }
        a.p.z -= 0.12;
        if (!a.hp) {
          a.wind = 0;
          attack = evade = guard = 0;
          hero.blade.visible = false;
          state(boss ? 7 : 3);
          lines(
            boss
              ? "A voice beneath the arch. “Keshav! Over here!”"
              : "The watchman drops his blade. In his fist is a piece of bell rope.",
            4,
          );
          return;
        }
      }
    }
  }
  if (!a.stun && !a.recover) {
    if (a.wind > 0) {
      a.wind -= dt;
      if (a.wind <= 0) {
        a.recover = boss ? 0.49 : 0.81;
        a.wait = 0.19;
        a.n++;
        if (d < 2.83 && !(evade > 0.1 && evade < 0.6)) {
          if (guard > 0 && !sweep) {
            a.stun = 1.02;
            clang();
            lines("Deflected", 0.63);
          } else {
            wound = 0.52;
            health = max(
              0,
              health - (keys.has("KeyK") && !sweep ? 9 : boss ? 32 : 22),
            );
            tone(125, 0.32, 0.26, 0, 33);
            if (!health) {
              panel(
                "lost",
                "FALLEN",
                "The Third Bell",
                "Time your guard as the blade falls. Step aside when the captain lowers his sword.",
                "Retry duel",
              );
              return;
            }
          }
        }
      }
    } else if (d > 1.95) {
      const step = dt * (boss ? 3.9 : 3.2);
      a.p.x -= (x / d) * step;
      a.p.z -= (z / d) * step;
    } else if ((a.wait -= dt) <= 0)
      a.wind = a.span = sweep ? 0.96 : boss ? (a.hp < 6 ? 0.51 : 0.73) : 0.91;
  }
  if (d < 1.23) {
    p.x -= (x / d) * (1.23 - d);
    p.z -= (z / d) * (1.23 - d);
  }
}
function walk(dt) {
  const v = new V(
    +keys.has("KeyD") - keys.has("KeyA") + stick.x,
    0,
    +keys.has("KeyS") - keys.has("KeyW") + stick.z,
  );
  if (v.length() > 1) v.normalize();
  const speed = attack
    ? 1.4
    : fighting()
      ? 3.7
      : keys.has("ShiftLeft") || stick.length() > 0.88
        ? 6
        : 3.65;
  velocity.lerp(v.multiplyScalar(speed), 1 - Math.exp(-dt * 13));
  if (evade > 0) {
    p.x += dir * dt * 6.4 * sin((PI * evade) / 0.63);
    evade = max(0, evade - dt);
  } else p.addScaledVector(velocity, dt);
  const low = [0, 16, 9, 0, 2.08, 0, -25, -41, 0, -45][phase],
    high = [0, 41, 25, 0, 23, 0, -4, -12, 0, -30][phase];
  p.z = clamp(p.z, low, high);
  const width = [27, 1, -28, -49].some((z) => abs(p.z - z) < 1.78)
    ? 1.54
    : 4.86;
  p.x = clamp(p.x, -width, width);
  if (!fighting() && velocity.length() > 0.2)
    turn(hero, atan2(-velocity.x, -velocity.z), dt * 12);
  const old = stride;
  stride += velocity.length() * dt * 2.65;
  if (Math.floor(old / PI) !== Math.floor(stride / PI))
    tone(90, 0.12, 0.042, 0, 37);
}
function update(dt) {
  if (mode !== "story") return;
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  elapsed += dt;
  life -= dt;
  buffer = max(0, buffer - dt);
  guard = max(0, guard - dt);
  wound = max(0, wound - dt);
  if ([1, 2, 4, 6, 7, 9].includes(phase)) walk(dt);
  if (fighting()) combat(dt);
  else if (!phase) {
    if (elapsed < 3.2) lines("The first bell wakes the village.", 0.2);
    else if (elapsed < 6.6) lines("The second tells them to wait.", 0.2);
    else if (elapsed < 10.8)
      lines("One more and they’ll climb straight into an ambush.", 0.2);
    else if (!flag) {
      flag = 1;
      speak("missing");
      lines("TARA　 Wait! My brother is still up there!", 4);
    }
    if (elapsed > 15) skip();
  } else if (phase === 1 && p.z < 23) fight(watch, 2);
  else if (phase === 4) {
    hero.blade.visible = true;
    if (mercy && elapsed > 4.95 && !flag) {
      flag = 1;
      lines(
        "“The captain tied the boy to the bell. One more pull and the village walks into his trap.”",
        5,
      );
    }
    if (mercy && elapsed > 0.82) {
      watch.p.x = min(3, watch.p.x + dt * 1.4);
      watch.root.rotation.y = -PI / 2;
    }
  } else if (phase === 5) {
    const u = min(1, elapsed / 3.2);
    gate.position.y = 4 * u * u * (3 - 2 * u);
    wheel.rotation.z = u * PI * 3;
    p.lerp(new V(-2.78, 0, 3.28), min(1, dt * 7));
    turn(hero, 0, dt * 9);
    if (u >= 1) {
      state(11);
      hero.blade.visible = true;
      health = 100;
      lines("CAPTAIN　 One more bell, boy. Then you can go home.", 3.6);
    }
  } else if (phase === 11) {
    const u = min(1, elapsed / 2.55);
    p.x = -2.78 * (1 - min(1, u * 3));
    p.z = 3.28 - 7.28 * max(0, (u - 0.25) / 0.75);
    turn(hero, u < 0.24 ? -PI / 2 : 0, dt * 10);
    stride += dt * 9;
    velocity.set(0, 0, -3.6);
    if (u >= 1) fight(captain, 6);
  } else if (phase === 8) {
    turn(hero, atan2(p.x - 2, p.z + 34), dt * 7);
    if (elapsed > 5) {
      state(9);
      lines(
        "“The road is clear now. But if you can’t trust the bell, cut it. I’ll walk down at dawn.”",
        6,
      );
    }
  } else if (phase === 10) {
    if (!ally && elapsed > 1) rope.visible = false;
    if (elapsed > 3.2 && !flag) {
      flag = 1;
      speak("home");
      lines("TARA　 You came back, Keshav. I thought I’d lost you.", 4.6);
    }
    if (elapsed > 8.1 && flag === 1) {
      flag = 2;
      speak("answer");
      lines("KESHAV　 I promised you, Tara. Everyone goes home today.", 5);
    }
    if (elapsed > 13.4 && flag === 2) {
      flag = 3;
      if (ally && mercy) ring();
    }
    if (elapsed > 16) finish();
  }
}
function kneel(a, u) {
  const { body, arms, legs } = a.rig,
    k = baked.kneel;
  body.position.y -= sample(k.drop, u);
  body.rotation.x -= sample(k.tilt, u);
  legs[0][0].rotation.x += 1.48 * u;
  legs[0][1].rotation.x -= 1.49 * u;
  legs[1][1].rotation.x -= 1.92 * u;
  arms[0][0].rotation.x = sample(k.reach, u);
  a.head.rotation.x += 0.23 * u;
}
function pose(dt) {
  ties.visible = cordLine.visible =
    phase < 8 || (phase === 8 && elapsed < 1.86);
  const pace = min(1, velocity.length() / 5.4);
  hero.pose(
    clock,
    stride,
    pace,
    0,
    guard > 0 || (keys.has("KeyK") && !attack),
    false,
    fighting(),
  );
  drape(clock, pace);
  const { body, arms, legs } = hero.rig;
  if (hero.rig.dhal.parent === body) hero.rig.dhal.position.z = 0.257;
  if (wound > 0) {
    body.rotation.x += sample(baked.flinch.chest, 1 - wound / 0.52);
    hero.head.rotation.x += sample(baked.flinch.head, 1 - wound / 0.52);
  }
  if (evade > 0) {
    const u = 1 - evade / 0.63;
    body.position.y -= sample(baked.evade.dip, u);
    body.rotation.z = -dir * sample(baked.evade.lean, u);
    legs[dir > 0 ? 1 : 0][0].rotation.z = dir * sin(PI * u);
  } else for (let [l] of legs) l.rotation.z = 0;
  if (phase === 4 && mercy && elapsed < 1.6) {
    const u = sin((elapsed * PI) / 1.6);
    body.rotation.x -= 0.39 * u;
    arms[0][0].rotation.x += 1.16 * u;
    arms[0][1].rotation.x += 0.38 * u;
  }
  if (phase === 5 || (phase === 10 && elapsed < 2)) {
    const u =
      phase === 5 ? (elapsed / 1.6) % 1 : clamp((elapsed - 0.34) / 1.56, 0, 1);
    body.position.y -= sample(baked.pull.bend, u);
    for (let i = 0; i < 2; i++) {
      const t = phase === 5 ? (u + i * 0.5) % 1 : u;
      arms[i][0].rotation.x = sample(baked.pull.shoulder, t);
      arms[i][1].rotation.x = sample(baked.pull.elbow, t);
    }
  }
  if (phase === 10 && elapsed < 2 && !ally) {
    const u = clamp((elapsed - 0.34) / 1.56, 0, 1);
    arms[1][0].rotation.x = sample(baked.sever.blade, u);
    body.rotation.y = sample(baked.sever.twist, u);
    hero.blade.rotation.x = -1.27;
  }
  if (phase === 8) {
    p.lerp(new V(2, 0, -33.17), min(1, dt * 8));
  }
  if (phase === 8) kneel(hero, min(1, elapsed * 1.5, max(0, 5 - elapsed)));
  for (const a of [watch, captain]) {
    const live = a === foe && fighting(),
      wind = a.wind > 0 ? 1 - a.wind / a.span : 0;
    const blow =
      a.recover > 0 ? min(1, (a === watch ? 0.81 : 0.49) - a.recover) : 0;
    a.pose(
      clock,
      clock * 9,
      live && !a.wind && !a.stun && p.distanceTo(a.p) > 2 ? 0.7 : 0,
      wind,
      false,
      false,
      live,
      a === captain && a.n % 3 === 2,
      blow ? sin(blow * PI * 1.9) : 0,
    );
    if (live && a.recover > 0 && blow < 0.39 && !a.stun) {
      const u = blow / 0.39,
        swing = sin(PI * u);
      a.rig.body.rotation.y += 0.83 * swing;
      a.rig.arms[1][0].rotation.x += 1.15 * (1 - u);
      a.rig.arms[1][0].rotation.y += swing * 0.7;
      a.blade.rotation.x -= swing * 0.64;
      a.rig.body.position.z -= swing * 0.18;
    }
    if (a.stun > 0 && live) a.rig.body.rotation.x += 0.34;
    if (a.hp <= 0) {
      a.blade.visible = false;
      a.dead = min(1, a.dead + dt * 1.25);
      if (a === watch) {
        let u = phase === 3 ? a.dead : mercy ? max(0, 1 - elapsed * 1.3) : 1;
        kneel(a, u);
        if (phase === 4 && mercy && elapsed > 0.82 && elapsed < 2.3)
          a.pose(clock, clock * 7, 0.61, 0, false, false);
      } else {
        a.rig.body.position.y -= sample(baked.fall.sink, a.dead);
        a.rig.body.rotation.z = sample(baked.fall.roll, a.dead);
      }
    }
  }
  boy.pose(clock, 0, 0, 0, false, false);
  kneel(boy, phase < 8 ? 1 : phase === 8 ? clamp(4 - elapsed, 0, 1) : 0);
  tara.pose(
    clock,
    clock * 6,
    phase === 10 && elapsed < 3 ? 0.6 : 0,
    0,
    false,
    false,
  );
  if (phase === 10) {
    if (elapsed < 1) {
      p.lerp(new V(-0.16, 0, -41.43), min(1, dt * 14));
      turn(hero, 0, dt * 12);
    }
    tara.p.z = max(-40, -37 - elapsed);
    boy.p.lerp(new V(1, 0, -40), min(1, dt * 1.6));
    if (elapsed > 2) {
      turn(hero, PI, dt * 6);
      hero.blade.visible = false;
    }
  }
}
function cameraFrame(dt) {
  const eye = new V(),
    aim = new V(),
    t = elapsed;
  if (mode === "title" || (!phase && t < 6.6)) {
    const a = mode === "title" ? sin(clock * 0.15) * 0.5 : t * 0.53;
    eye.set(-1.7 + a, 1.6 + t * 0.11, -37.4);
    aim.set(-1.26, 2.56, -42);
  } else if (!phase) {
    eye.set(2.1, 1.7, 41.5);
    aim.set(-0.93, 1.45, 36);
  } else if (phase === 10 && t > 2.8) {
    eye.set(3.9 - 0.11 * t, 2.2 + (t - 3) * 0.22, -37.2 + t * 0.32);
    aim.set(0, 1.8, -41.3);
  } else if (phase === 3 || (phase === 4 && mercy && elapsed < 1.5)) {
    eye.set(p.x + 2.4, 1.46, p.z + 1.2);
    aim.set((watch.p.x + p.x) * 0.5, 1.04, (watch.p.z + p.z) * 0.5);
  } else if (phase === 8) {
    eye.set(-0.18, 1.19, -31.54);
    aim.set(2, 1, -33.8);
  } else if (phase === 5) {
    eye.set(0.15, 1.85, 5.6);
    aim.set(-2, 1.6, 2.2);
  } else {
    const duel = fighting(),
      target = duel ? foe.p : p;
    eye.set(
      p.x * 0.66 + 0.57,
      duel ? 2.73 : 2.09,
      max(p.z, target.z) + (duel ? 4.4 : 3.48),
    );
    aim.set(
      (p.x + target.x) / 2 + 0.22,
      duel ? 1.12 : 1.39,
      min(p.z, target.z) - 1.9,
    );
    for (let z of [27, 1, -28])
      if (p.z <= z + 1.65 && eye.z >= z - 1.55) {
        eye.x = clamp(eye.x, -1.22, 1.22);
        if (p.z < z - 1.5 && abs(p.x) > 1.7) {
          eye.z = z - 1.52;
          eye.y = 3.55;
          aim.z = p.z;
        }
      }
    if (!reduced)
      eye.y += 0.025 * sin(stride * 2) + wound * 0.11 * sin(clock * 58);
  }
  camera.position.lerp(
    eye,
    dt === 0 || camera.position.distanceTo(eye) > 6
      ? 1
      : 1 - Math.exp(-dt * 12),
  );
  camera.lookAt(aim);
  sky.position.copy(camera.position);
}
function weather(dt) {
  const t = clock,
    c = camera.position;
  for (const m of sparks)
    if (m.visible) {
      m.age -= dt;
      m.vel.y -= 12 * dt;
      m.position.addScaledVector(m.vel, dt);
      m.lookAt(m.position.clone().add(m.vel));
      m.visible = m.age > 0 && m.position.y > 0;
    }
  time.value = t;
  sky.material.uniforms.time.value = t;
  const sunrise =
    mode === "end" ? 1 : phase === 10 ? clamp((elapsed - 4) / 10, 0, 1) : 0;
  if (drizzle) drizzle.gain.value = 0.115 * (1 - sunrise);
  sky.material.uniforms.stormMix.value = 0.82 - 0.65 * sunrise;
  scene.fog.color.set(0x384955).lerp(new T.Color(0xba8967), sunrise);
  light.position.set(c.x + 15, 24, c.z - 21);
  light.target.position.set(c.x, 0, c.z - 6);
  light.color.set(0xb6daf9).lerp(new T.Color(0xffbd79), sunrise);
  light.intensity = 2.03 + sunrise * 1.8 + (!reduced && t % 15 < 0.14 ? 3 : 0);
  rain.position.set(c.x, 0, c.z);
  rain.material.opacity = (1 - sunrise) * 0.153;
  for (let i = 0; i < rainData.length; i += 6) {
    rainData[i + 1] = (rainData[i + 1] + 14 - 17 * dt) % 14;
    rainData[i + 3] = rainData[i] - 0.065;
    rainData[i + 4] = rainData[i + 1] + 0.39;
    rainData[i + 5] = rainData[i + 2];
  }
  rainGeo.attributes.position.needsUpdate = true;
  const order = fires
    .slice()
    .sort((a, b) => abs(a.position.z - c.z + 5) - abs(b.position.z - c.z + 5));
  lanterns.forEach((l, i) => {
    l.position.copy(order[i].position);
    l.position.y += 0.4;
    l.intensity = 10 + sin(t * 15 + i) + 0.72 * sin(t * 21);
  });
  for (let f of fires) {
    f.children[2].scale.y = 0.9 + 0.19 * sin(t * 16 + f.position.z);
    f.children[2].rotation.z = 0.18 * sin(t * 9 + f.position.z);
  }
  bell.rotation.z =
    mode === "title"
      ? 0.045 * sin(t * 1.6)
      : !phase
        ? 0.43 * sin(elapsed * 3.6) * Math.exp(-max(0, elapsed - 3) * 0.42)
        : phase === 10 && ally
          ? 0.52 *
            sin((elapsed - 0.95) * 3.3) *
            clamp(elapsed - 0.95, 0, 1) *
            Math.exp(-elapsed * 0.23)
          : 0;
}
function hud() {
  if (mode !== "story") return;
  const intro = !phase || phase === 10,
    active = fighting(),
    opts = prompt();
  $("skip").hidden = !intro;
  $("hp").hidden = intro;
  $("pause").hidden = intro;
  $("enemy").hidden = !active;
  $("touch").hidden = !mobile || ![1, 2, 4, 6, 7, 9].includes(phase);
  $("pad").hidden = !active;
  $("life").style.width = health + "%";
  $("action").hidden = !opts.length;
  $("alt").hidden = !opts[1];
  $("use").textContent = opts[0] || "";
  $("alt").textContent = opts[1] || "";
  $("line").hidden = life <= 0;
  $("line").textContent = caption;
  $("flash").style.opacity = wound;
  if (active) {
    $("foe").textContent =
      foe.wind > 0
        ? foe === captain && foe.n % 3 === 2
          ? "Low sweep · evade"
          : "Blade raised"
        : foe === captain
          ? "The captain"
          : "The watchman";
    $("blood").style.width = (100 * foe.hp) / foe.max + "%";
  }
  $("hint").textContent = opts.length
    ? ""
    : active
      ? mobile
        ? "Deflect just before impact"
        : "J cut   /   K deflect   /   Q evade"
      : {
          1: mobile
            ? "Push the stick up to follow the torchlight"
            : "WASD move   /   Shift run   /   Follow the torchlight",
          4: "Turn the brass wheel left of the gate",
          7: "Find Tara’s brother past the arch on the right",
          9: "Stand beneath the bell",
        }[phase] || "";
}
function frame(dt) {
  if (mode !== "pause" && mode !== "lost") {
    clock += dt;
    update(dt);
    pose(dt);
    cameraFrame(dt);
    weather(dt);
    hud();
  }
  renderer.render(scene, camera);
}
let last = 0;
function loop(t) {
  if(!reader.hidden){last=t;requestAnimationFrame(loop);return}
  let dt = min(0.06, (t - last) / 1000);
  last = t;
  frame(dt);
  requestAnimationFrame(loop);
}
init();
frame(0);
requestAnimationFrame(loop);
