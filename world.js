// 世界：空・海・地形・街・雲。各舞台はタイル状に繰り返すので、どこまでも飛べる。
THREE.ColorManagement.legacyMode = false; // 色は16進→リニアに変換して扱う
const V3 = THREE.Vector3, C = h => new THREE.Color(h);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// 舞台の設定。ここを変えると見た目が変わる
const STAGES = [
  { name: '夕焼けの海', tile: 12000, seed: 3, kind: 'sea', sun: [-0.35, 0.16, -0.92], zenith: '#2b4f86', horizon: '#e9a67c', glow: '#ff9a4a', sunCol: '#ffc083', sunI: 3.0, amb: '#8f9ec4', ambI: 0.75,
    fog: 1.45e-4, cloud: '#ffd9bd', cloudDark: '#80809f', cover: 0.5, low: '#4d6233', high: '#6d7440', rock: '#77695a', sand: '#c9ad82', snow: 9999, deep: '#1a5470', shallow: '#3f9a9c', stars: 0, lights: 0.55, alt: 620, exp: 1.0, city: 1, boss: 'goliath' },
  { name: '深緑の森', tile: 12000, seed: 41, kind: 'forest', sun: [0.62, 0.5, -0.6], zenith: '#2f6fb0', horizon: '#c4d9d6', glow: '#ffeec0', sunCol: '#fff0cf', sunI: 3.0, amb: '#a4c0c8', ambI: 0.8,
    fog: 1.3e-4, cloud: '#ffffff', cloudDark: '#9fb2bd', cover: 0.45, low: '#1f3a1c', high: '#33502a', rock: '#6a6455', sand: '#6f6a4a', snow: 9999, deep: '#123f3c', shallow: '#3c7a66', stars: 0, lights: 0, alt: 620, exp: 0.95, tree: 1, treeCol: '#27451f', boss: 'tanks' },
  { name: '雪の山岳', tile: 12000, seed: 11, kind: 'mountain', sun: [0.55, 0.52, -0.65], zenith: '#1d5aa6', horizon: '#a3c6e4', glow: '#e8dcc0', sunCol: '#fff3df', sunI: 3.1, amb: '#a9c6ea', ambI: 0.85,
    fog: 1.0e-4, cloud: '#ffffff', cloudDark: '#a9bccf', cover: 0.44, low: '#3c5530', high: '#5f6b42', rock: '#6b655f', sand: '#7d765f', snow: 760, deep: '#0c3d52', shallow: '#2f8a8c', stars: 0, lights: 0, alt: 1350, exp: 0.92, tree: 0.6, treeCol: '#2a4028', boss: 'squad' },
  { name: '雨の湾岸', tile: 12000, seed: 8, kind: 'sea', sun: [-0.4, 0.5, -0.7], zenith: '#48545f', horizon: '#8a979f', glow: '#4a5257', sunCol: '#c3ced6', sunI: 1.0, amb: '#a7b6c1', ambI: 0.95,
    fog: 2.6e-4, cloud: '#97a2aa', cloudDark: '#4c565f', cover: 0.95, low: '#33452f', high: '#48533a', rock: '#55534f', sand: '#7f7a69', snow: 9999, deep: '#1b3b49', shallow: '#3d6a70', stars: 0, lights: 1.0, alt: 520, exp: 0.95, city: 1, rain: 0.75, chop: 1.6, flash: 0.35, cb: 1100, boss: 'carrier' },
  { name: '霧の渓谷', tile: 12000, seed: 57, kind: 'canyon', sun: [0.5, 0.35, -0.78], zenith: '#9fb0ba', horizon: '#c3cbcb', glow: '#ffe9c4', sunCol: '#fff0d6', sunI: 1.7, amb: '#b5c3c8', ambI: 0.9,
    fog: 4.6e-4, cloud: '#eef0ee', cloudDark: '#b4bfc2', cover: 0.7, low: '#31442a', high: '#4c5637', rock: '#6e665b', sand: '#6c6a55', snow: 9999, deep: '#2a4a4c', shallow: '#5b8078', stars: 0, lights: 0, alt: 620, exp: 0.92, tree: 0.8, treeCol: '#2c4329', cb: 420, boss: 'base' },
  { name: '夜の都市', tile: 8000, seed: 23, kind: 'city', sun: [0.4, 0.42, -0.8], zenith: '#050b1c', horizon: '#2a3557', glow: '#7f93c8', sunCol: '#aebfe8', sunI: 0.55, amb: '#3c4c78', ambI: 0.5,
    fog: 2.1e-4, cloud: '#46527a', cloudDark: '#1b2340', cover: 0.4, low: '#14181c', high: '#1b2024', rock: '#22252b', sand: '#24272c', snow: 9999, deep: '#030a16', shallow: '#0b1c2c', stars: 1, lights: 1.6, alt: 640, exp: 1.25, city: 2, boss: 'nemesis' },
  { name: '吹雪の山脈', tile: 12000, seed: 29, kind: 'mountain', sun: [-0.5, 0.4, -0.7], zenith: '#8593a3', horizon: '#c0c9d2', glow: '#6d7276', sunCol: '#dfe7ef', sunI: 1.15, amb: '#b3c2d4', ambI: 0.95,
    fog: 2.5e-4, cloud: '#d5dce3', cloudDark: '#8d99a6', cover: 0.95, low: '#8a949c', high: '#a5aeb5', rock: '#5b5a5c', sand: '#9aa1a6', snow: -300, deep: '#1f3a4b', shallow: '#5a7f8c', stars: 0, lights: 0, alt: 1350, exp: 0.86, tree: 0.7, treeCol: '#5d6d6b', snowf: 1, wind: 7, boss: 'titan' },
  { name: '夜明けの砂漠', tile: 12000, seed: 63, kind: 'desert', sun: [0.3, 0.2, -0.93], zenith: '#46679c', horizon: '#f0c096', glow: '#ffb060', sunCol: '#ffd09a', sunI: 3.0, amb: '#b9aebc', ambI: 0.7,
    fog: 1.4e-4, cloud: '#ffe2cc', cloudDark: '#a8919d', cover: 0.3, low: '#b98a58', high: '#c99b66', rock: '#8a5237', sand: '#bd9160', snow: 9999, deep: '#1d5a62', shallow: '#4d9a8e', stars: 0, lights: 0, alt: 620, exp: 0.95, boss: 'missile' },
  { name: '台風の海', tile: 12000, seed: 74, kind: 'ocean', sun: [0.35, 0.4, -0.8], zenith: '#252d35', horizon: '#56626a', glow: '#2b3236', sunCol: '#98a8b0', sunI: 0.8, amb: '#7f909b', ambI: 0.85,
    fog: 3.3e-4, cloud: '#6b777f', cloudDark: '#2a3239', cover: 1.0, low: '#2a3828', high: '#3a4433', rock: '#45443f', sand: '#605d50', snow: 9999, deep: '#12303a', shallow: '#33595e', stars: 0, lights: 0, alt: 560, exp: 1.05, rain: 1, chop: 2.8, wind: 22, flash: 1, cb: 900, boss: 'rival' },
  { name: '成層圏の夜明け', tile: 12000, seed: 5, kind: 'cloud', sun: [-0.3, 0.13, -0.94], zenith: '#071230', horizon: '#8e78a6', glow: '#ff8a5a', sunCol: '#ffc9a0', sunI: 2.8, amb: '#8a8fc0', ambI: 0.75,
    fog: 1.0e-4, cloud: '#f5d5cf', cloudDark: '#6b6893', cover: 0.12, low: '#000000', high: '#000000', rock: '#000000', sand: '#000000', snow: 9999, deep: '#5f5c8c', shallow: '#f0cfc8', stars: 0.8, lights: 0, alt: 900, exp: 1.0, cb: 260, boss: 'orochi' },
];

function makeNoise(seed) {
  const T = new Float32Array(65536); let s = seed * 7919 + 1;
  for (let i = 0; i < 65536; i++) { s = (s * 16807) % 2147483647; T[i] = s / 2147483647; }
  const at = (i, j, p) => T[((((i % p) + p) % p) * 157 + (((j % p) + p) % p) * 7841 + p * 31) & 65535];
  const n = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10);
    return lerp(lerp(at(i, j, p), at(i + 1, j, p), u), lerp(at(i, j + 1, p), at(i + 1, j + 1, p), u), v) * 2 - 1; };
  const fbm = (x, y, p, o) => { let r = 0, a = 0.5; for (let k = 0; k < o; k++) { r += a * n(x * p + k * 0.37, y * p + k * 0.71, p); p *= 2; a *= 0.5; } return r; };
  const ridge = (x, y, p, o) => { let r = 0, a = 0.55, w = 1; for (let k = 0; k < o; k++) { let v = 1 - Math.abs(n(x * p + k * 0.31, y * p + k * 0.53, p)); v *= v * w; w = clamp(v * 1.6, 0, 1); r += v * a; p *= 2; a *= 0.48; } return r; };
  return { fbm, ridge };
}
let rs = 5; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const HN = 512, MESHN = 256, CH = 4; // 高さの解像度、地形メッシュの細かさ、分割数
const torus = d => d - Math.round(d); // 0〜1 で繰り返す座標での差

function heightAt(st, N, x, y) { // x, y は 0〜1
  if (st.ext) return extHeight(st, N, x, y);
  if (st.kind === 'sea') {
    let h = (N.fbm(x, y, 3, 7) - 0.07) * 1150; if (h > 0) h = h * (0.35 + 0.0021 * h); 
    const d = Math.hypot(torus(x - 0.5), torus(y - 0.2)) * 12000, m = 1 - sstep(1500, 2500, d + 500 * N.fbm(x, y, 8, 3));
    return clamp(lerp(h, 9, m), -90, 620);
  }
  if (st.kind === 'mountain') {
    const r = N.ridge(x, y, 4, 7), v = N.fbm(x, y, 3, 3); return clamp((r - 0.24) * 1750 * (0.8 + v * 0.8) + 10, -60, 1500);
  }
  if (st.kind === 'cloud') return -80;
  if (st.kind === 'ocean') { const h = (N.fbm(x, y, 3, 7) - 0.3) * 1500; return clamp(h > 0 ? h * 1.1 : h, -90, 420); }
  if (st.kind === 'forest') { const h = (N.fbm(x, y, 3, 7) + 0.36) * 520, r = Math.abs(torus(y - 0.5 - 0.11 * Math.sin(x * 6.2832 + 1) - 0.05 * Math.sin(x * 18.85))) * 12000; return clamp(lerp(-14, h, sstep(90, 700, r)), -30, 560); }
  if (st.kind === 'canyon') { const r = N.ridge(x, y, 3, 5) + N.fbm(x, y, 12, 4) * 0.1, m = sstep(0.42, 0.6, r); return clamp(-12 + sstep(0.24, 0.42, r) * 42 + m * (330 + 300 * N.fbm(x, y, 4, 3)) + N.fbm(x, y, 16, 4) * 40 * (0.3 + m), -30, 640); }
  if (st.kind === 'desert') { const d = 1 - Math.abs(N.fbm(x + 0.03 * N.fbm(x, y, 5, 2), y, 13, 2) * 2), e = N.fbm(x, y, 5, 5), k = sstep(0.17, 0.21, e) * 0.62 + sstep(0.26, 0.29, e) * 0.38; return clamp(24 + d * d * 38 * (1 - k) + 40 * N.fbm(x, y, 3, 3) + k * (270 + 30 * N.fbm(x, y, 24, 3)), 4, 520); }
  const river = Math.abs(torus(y - 0.5 - 0.09 * Math.sin(x * 6.2832) - 0.04 * Math.sin(x * 12.566 + 1))) * 8000;
  const bay = Math.hypot(torus(x - 0.1), torus(y - 0.1) * 1.4) * 8000;
  return lerp(-30, 8, sstep(150, 215, river) * sstep(1150, 1300, bay));
}

function tex(data, n, srgb) { const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
function makeNoiseTex() { // R: 雲や地表のむら  G: 細かいむら  BA: 傾き（波と凹凸）
  const n = 256, N = makeNoise(77), a = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) a[j * n + i] = N.fbm(i / n, j / n, 6, 6);
  const at = (i, j) => a[((j + n) % n) * n + ((i + n) % n)];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4; d[o] = clamp(128 + at(i, j) * 200, 0, 255); d[o + 1] = clamp(128 + N.fbm(i / n, j / n, 32, 3) * 190, 0, 255); d[o + 2] = clamp(128 + (at(i + 1, j) - at(i - 1, j)) * 700, 0, 255); d[o + 3] = clamp(128 + (at(i, j + 1) - at(i, j - 1)) * 700, 0, 255); }
  return tex(d, n);
}

const G = { // 全シェーダーで共有する値
  uT: { value: 0 }, uSun: { value: new V3() }, uSunC: { value: C(0) }, uAmb: { value: C(0) }, uZen: { value: C(0) }, uHor: { value: C(0) }, uGlow: { value: C(0) }, uFog: { value: 1e-4 }, uN: { value: null }, uH: { value: null }, uTile: { value: 12000 }, uCsh: { value: 0 }, uLow0: { value: 0 },
};
const FOGF = `uniform float uT,uFog,uTile,uCsh,uLow0; uniform vec3 uSun,uSunC,uAmb,uZen,uHor,uGlow; uniform sampler2D uN,uH;
vec3 fogCol(vec3 d){ float s=max(dot(normalize(vec3(d.x,max(d.y,0.)*.5,d.z)),normalize(vec3(uSun.x,uSun.y*.4,uSun.z))),0.); return uHor+uGlow*(pow(s,5.)*.35+pow(s,28.)*.45); }
vec3 fog(vec3 c,vec3 w){ vec3 v=w-cameraPosition; float l=length(v),d=l*uFog; float lo=exp(-max(w.y,0.)*.011)*(1.-exp(-l*.00022))*uLow0; return mix(c,fogCol(v/max(l,1.)),1.-exp(-d*d*1.9-d*.12)*(1.-lo)); }
float csh(vec3 w){ vec2 p=(w.xz+uSun.xz/max(uSun.y,.25)*(900.-w.y))/uTile*2.; float a=texture2D(uN,p+uT*.0007).r*.7+texture2D(uN,p*3.+uT*.0012).r*.3; return 1.-uCsh*smoothstep(.46,.6,a); }`;
const OUT = `\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n`;
const mat = (o, vs, fs, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, G, o), vertexShader: 'precision highp float;\n' + vs, fragmentShader: 'precision highp float;\n' + FOGF + fs }, extra));

function makeSky() {
  const m = mat({ uCl: { value: C(0) }, uCd: { value: C(0) }, uCov: { value: 0.5 }, uStar: { value: 0 } },
    `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    `varying vec3 vD; uniform vec3 uCl,uCd; uniform float uCov,uStar;
    float cl(vec2 p){ return texture2D(uN,p).r*.56+texture2D(uN,p*2.7+.3).r*.26+texture2D(uN,p*7.1).r*.12+texture2D(uN,p*19.).r*.06; }
    void main(){ vec3 d=normalize(vD); float e=max(d.y,0.); float s=max(dot(d,uSun),0.);
      vec3 c=mix(fogCol(d),uZen,1.-exp(-e*3.6));
      if(uStar>0.){ vec3 q=floor(d*190.); float h=fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5); vec3 f=fract(d*190.)-.5; c+=step(.9965,h)*smoothstep(.45,.0,length(f))*uStar*smoothstep(.05,.3,e)*vec3(.8,.9,1.); }
      c+=uGlow*pow(s,90.)*.55; c+=uSunC*smoothstep(.9998,.99992,s)*(uStar>0.?3.:9.);
      if(d.y>.015){ vec2 p=d.xz/(d.y+.09)*.085+uT*.0006; float a=cl(p), b=cl(p+uSun.xz*.012);
        float k=smoothstep(1.-uCov,1.-uCov+.2,a); float lit=clamp(.5+(a-b)*7.-(a-1.+uCov)*.55,0.,1.);
        vec3 cc=mix(uCd,uCl*1.06,lit)+uGlow*pow(s,10.)*.5+uSunC*pow(s,24.)*(1.-k)*k*1.1; c=mix(c,cc,k*smoothstep(.015,.2,d.y)*.88); }
      gl_FragColor=vec4(c,1.);${OUT}}`, { side: THREE.BackSide, depthWrite: false });
  const s = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), m); s.frustumCulled = false; s.renderOrder = 5; return s;
}

function makeWater() {
  const m = mat({ uDeep: { value: C(0) }, uShal: { value: C(0) }, uCity: { value: 0 }, uChop: { value: 1 }, uSea: { value: 0 } },
    `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    `varying vec3 vW; uniform vec3 uDeep,uShal; uniform float uCity,uChop,uSea;
    vec2 sl(vec2 p){ return texture2D(uN,p).ba-.5; }
    void main(){ vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; vec2 p=vW.xz/uTile;
      float k=1./(1.+dist*.0011);
      if(uSea>.5){ vec2 q=p*5.+uT*.0011; vec4 a=texture2D(uN,q),b=texture2D(uN,q*3.1+.2),e=texture2D(uN,q*9.7+uT*.002); vec2 g=(a.ba-.5)*1.5+(b.ba-.5)*1.2+(e.ba-.5)*.7*k; float h=a.r*.6+b.r*.28+e.r*.12; vec3 N=normalize(vec3(-g.x*2.2,1.,-g.y*2.2)); float L=clamp(dot(N,uSun)*1.5+.25,0.,1.); vec3 c=mix(uDeep,uShal,smoothstep(.3,.68,h)*(.35+.65*L))*(uAmb*.75+uSunC*L*.42); c+=uGlow*pow(max(dot(-V,uSun),0.),5.)*.35; gl_FragColor=vec4(fog(c,vW),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n return; }
      vec2 g=sl(p*48.+uT*vec2(.011,.007))*.9+sl(p*17.-uT*vec2(.004,.006))*.8+sl(p*160.+uT*vec2(-.03,.026))*.7*k;
      if(uChop>1.) g+=(sl(p*7.+uT*vec2(.0035,.002))*1.5+sl(p*11.-uT*vec2(.002,.0045)))*(uChop-1.)*.8;
      vec3 N=normalize(vec3(-g.x*.42,1.,-g.y*.42)*vec3(mix(.35,1.,k),1.,mix(.35,1.,k)));
      vec4 h=texture2D(uH,p); float depth=h.a;
      float F=.02+.98*pow(1.-max(dot(N,V),0.),5.); F=min(F,.82);
      vec3 R=reflect(-V,N); R.y=abs(R.y);
      vec3 sky=mix(fogCol(R),uZen,1.-exp(-R.y*3.2));
      vec3 c=mix(uShal,uDeep,smoothstep(.0,.55,depth))*(uAmb*.95+uSunC*max(uSun.y,.2)*.5);
      c=mix(c,sky,F);
      float sp=max(dot(R,uSun),0.); float sh=csh(vW); c*=.72+.28*sh; c+=uSunC*sh*(pow(sp,420.)*7.+pow(sp,60.)*.22);
      float w=texture2D(uN,p*90.+uT*.01).r; float foam=smoothstep(.13,.0,depth+(w-.42)*.5); c=mix(c,(uAmb+uSunC*.3)*.6,foam*.5*(1.-uCity));
      if(uChop>1.){ float q=texture2D(uN,p*vec2(95.,42.)+uT*vec2(.02,.008)).r*.55+texture2D(uN,p*vec2(260.,150.)-uT*vec2(.03,.01)).g*.45; c=mix(c,(uAmb+uSunC*.3)*.7,smoothstep(.70-.035*uChop,.82-.035*uChop,q)*.8*k); }
      c+=vec3(1.,.62,.3)*uCity*smoothstep(.75,.0,depth)*(.04+.14*pow(max(w,0.),3.));
      gl_FragColor=vec4(fog(c,vW),1.);${OUT}}`);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2), m); w.frustumCulled = false; return w;
}

function groundMat() {
  const o = { uLow: { value: C(0) }, uHigh: { value: C(0) }, uRock: { value: C(0) }, uSand: { value: C(0) }, uSnow: { value: 9999 }, uLight: { value: 0 } };
  return mat(o, `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    `varying vec3 vW; uniform vec3 uLow,uHigh,uRock,uSand; uniform float uSnow,uLight;
    void main(){ if(vW.y<-12.) discard; vec2 p=vW.xz/uTile; float dist=length(cameraPosition-vW);
      vec4 h=texture2D(uH,p); vec2 n=(h.rg-.5)*4.; vec4 d1=texture2D(uN,p*24.), d2=texture2D(uN,p*150.); float near=exp(-dist*.0006);
      vec2 dn=(d1.ba-.5)*.55+(d2.ba-.5)*.75*near; float sl=length(n);
      float rk=smoothstep(.5,.95,sl+(d1.r-.5)*.5);
      vec3 N=normalize(vec3(-n.x-dn.x*(.35+rk),1.,-n.y-dn.y*(.35+rk)));
      float m=texture2D(uN,p*7.).r; vec3 d3=texture2D(uN,p*620.).rgb; float mac=texture2D(uN,p*3.).g; vec3 c=mix(uLow,uHigh,smoothstep(.35,.65,m+(d1.r-.5)*.4)); c*=.82+.36*mac; c=mix(c,c*vec3(1.16,1.06,.72),smoothstep(.55,.72,texture2D(uN,p*11.+.4).r)*.7); c*=mix(1.,.62+.76*d3.g,near*near);
      c*=mix(1.,.55+.9*d2.g,.35+.5*near); c*=.75+.5*d1.g;
      float str=texture2D(uN,vec2(vW.y*.011+d1.r*.35,p.x*3.)).g; c=mix(c,uRock*(.5+.55*d2.r+.5*str)*(.8+.4*d3.r),rk); c=mix(uSand,c,smoothstep(3.,11.,vW.y+(d1.r-.5)*8.)); c*=mix(.55,1.,smoothstep(-1.,3.5,vW.y+(d1.r-.5)*2.));
      float sn=smoothstep(uSnow-120.,uSnow+160.,vW.y+(m-.5)*380.+(d1.r-.5)*160.)*(1.-smoothstep(.75,1.35,sl+(d2.r-.5)*.4)); c=mix(c,vec3(.86,.9,.96),sn);
      if(h.b>.02){ vec2 q=vW.xz/100.; vec2 f=abs(fract(q)-.5); float aa=clamp(dist*.0006,.006,.4), ln=.5-max(f.x,f.y); vec3 as=mix(vec3(.15,.15,.155),vec3(.34,.33,.31),step(.5,d2.r)*.5+.2)*(.75+.5*d2.g); float rd=smoothstep(.085+aa,.085-aa*.5,ln); as=mix(as,vec3(.085,.088,.095),rd); float mk=smoothstep(.006+aa*.5,.003,ln)*step(.45,fract((vW.x+vW.z)*.06)); as+=mk*.35*near; as=mix(as,c*.9,step(.62,d1.g)*(1.-rd)*.8); c=mix(c,as,smoothstep(.1,.5,h.b+(d1.r-.5)*.5)*smoothstep(5.,7.5,vW.y)); }
      float sh=csh(vW); float L=max(dot(N,uSun),0.)*sh; vec3 col=c*(uSunC*L+uAmb*(.55+.45*N.y)*(1.-.25*rk)+uSunC*uHor*.05*(1.-N.y));
      if(uLight>0.){ vec2 q=vW.xz/100.; vec2 f=abs(fract(q)-.5); float aa=clamp(dist*.0009,.02,.5); float ln=.5-max(f.x,f.y); 
        vec2 id=floor(q+.5); float big=max(step(.5,1.-mod(id.x,5.)),0.)*step(.5-.06,f.x)+max(step(.5,1.-mod(id.y,5.)),0.)*step(.5-.06,f.y);
        float road=smoothstep(.05+aa,.03,ln); float dots=smoothstep(.62,.8,d2.g+.15*d1.g);
        col+=uLight*smoothstep(4.,8.,vW.y)*(vec3(1.,.55,.22)*road*(.10+.35*dots)+vec3(1.,.72,.42)*big*.32+vec3(.5,.7,1.)*dots*.02); }
      gl_FragColor=vec4(fog(col,vW),1.);${OUT}}`);
}

function buildingMat() {
  return mat({ uLight: { value: 1 }, uNight: { value: 0 } }, `attribute vec3 iP,iS; attribute float iR; uniform float uTile; varying vec3 vW,vN,vL; varying float vR; varying vec3 vS;
    void main(){ vec2 r=mod(iP.xz-cameraPosition.xz+uTile*.5,uTile)-uTile*.5; float e=max(abs(r.x),abs(r.y))/(uTile*.5); vec3 s=iS; s.y*=1.-smoothstep(.88,1.,e);
      vec3 w=position*s+vec3(r.x+cameraPosition.x,iP.y,r.y+cameraPosition.z); vW=w; vN=normal; vL=position*s; vS=s; vR=iR; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    `varying vec3 vW,vN,vL,vS; varying float vR; uniform float uLight,uNight;
    float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+vR*91.7)*43758.5453); }
    void main(){ vec3 N=vN; float dist=length(cameraPosition-vW); vec3 V=(cameraPosition-vW)/dist; vec3 base=mix(vec3(.34,.33,.33),vec3(.16,.2,.26),step(.5,fract(vR*7.)))*(.7+.6*vR); base=mix(base,vec3(.42,.33,.27),step(.78,fract(vR*17.))*.6); vec3 em=vec3(0.); vec3 col; float wr=step(1.,vR); float ao=.45+.55*smoothstep(0.,26.,vL.y); float sh=csh(vW);
      float L=max(dot(N,uSun),0.)*sh; 
      if(abs(N.y)<.5){ float u=abs(N.x)>.5?vL.z:vL.x; vec2 q=vec2(u/4.2+50.,vL.y/3.9); vec2 id=floor(q), f=fract(q); float aa=clamp(dist*.0011,.02,.5);
        float win=smoothstep(.12-aa*.2,.12+aa,f.x)*smoothstep(.12-aa*.2,.12+aa,1.-f.x)*smoothstep(.25-aa*.2,.25+aa,f.y)*smoothstep(.1-aa*.2,.1+aa,1.-f.y); float fade=smoothstep(700.,2600.,dist); win=mix(win,.42,fade);
        float r=h2(id+N.xz*17.), fl=h2(vec2(id.y,3.)); float on=mix(step(1.-.42*(.5+fl),r),.24,fade*.85);
        vec3 wc=mix(vec3(1.,.72,.4),vec3(.72,.86,1.),step(.62,fract(vR*13.)));
        vec3 R=reflect(-V,N); vec3 sky=mix(fogCol(R),uZen,clamp(R.y,0.,1.)); 
        vec3 glass=sky*.6+uSunC*sh*pow(max(dot(R,uSun),0.),90.)*3.; float band=step(.93,f.y)*(1.-fade)*.35; col=mix(base*(1.-band)*(uSunC*L+uAmb*.8),glass,win*.75); col*=ao; em=wc*win*on*uLight*(.55+.6*r)*(1.-.35*fade); em+=vec3(1.,.5,.2)*uNight*exp(-vL.y*.05)*.22; }
      else { vec2 rq=vL.xz/5.; vec2 rid=floor(rq); float rb=step(.8,h2(rid)); vec2 re=abs(vL.xz)-vS.xz*.5+1.6; float par=step(0.,max(re.x,re.y)); base=mix(vec3(.3,.3,.29),base,.4)*(.8+.4*h2(floor(vL.xz*.5))); base*=1.-.45*rb; base=mix(base,base*1.5,par); col=base*(uSunC*L+uAmb); if(vS.y>130.){ vec2 k=abs(vL.xz)-vS.xz*.5+3.; em=vec3(1.,.06,.04)*step(0.,min(k.x,k.y))*(.5+.5*sin(uT*2.6+vR*20.))*4.*uLight; } }
      if(wr>.5){ vec4 q=texture2D(uN,vW.xz*.006+vW.y*.011),q2=texture2D(uN,vW.xz*.031+.3); col=mix(col,vec3(.1,.092,.085)*(uSunC*L+uAmb)*(.25+q.r*q2.r*3.2),.94); em*=0.; em+=vec3(1.,.3,.06)*pow(clamp((q.r*.5+q2.g*.5-.52+.05*sin(uT*.9+vR*40.))*4.,0.,1.),2.)*1.6*fract(vR*5.); } gl_FragColor=vec4(fog(col+em,vW),1.);${OUT}}`);
}

// 木：自機のまわりだけに描き、高さは地形の画像から読む
function makeTrees(round) {
  const g = new THREE.InstancedBufferGeometry(), p = [], ix = [], n = 7; if (round) { for (const [x, y, z, r, lv] of [[0, .6, 0, 1.2, 1], [.85, .5, .35, .85, 0], [-.7, .46, -.55, .9, 0], [-.2, .5, .9, .8, 0], [.3, .8, -.5, .75, 0]]) { const b = new THREE.IcosahedronGeometry(1, lv).attributes.position, seen = {}; for (let i = 0; i < b.count; i++) { const X = b.getX(i), Y = b.getY(i), Z = b.getZ(i), k = [X, Y, Z].map(v => Math.round(v * 50)).join(); if (seen[k] == null) { seen[k] = p.length / 3; const w = 1 + .13 * Math.sin(X * 9 + Z * 13 + Y * 7); p.push(x + X * r * w, y + Y * r * .32 * w, z + Z * r * w); } ix.push(seen[k]); } } } else for (const [r, y0, y1] of [[1, .1, .5], [.8, .3, .72], [.55, .54, 1]]) { const o = p.length / 3; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y0; const rr = r * (i % 2 ? .78 : 1.08); p.push(Math.cos(a) * rr, y0 - (i % 2 ? 0 : .035), Math.sin(a) * rr); } p.push(0, y1, 0); for (let i = 0; i < n; i++) ix.push(o + i, o + n, o + (i + 1) % n); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const N = round ? 7000 : 11000, a = []; for (let i = 0; i < N; i++) a.push(rnd(), rnd(), rnd()); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(a), 3)); g.instanceCount = N;
  const m = mat({ uHT: { value: null }, uD: { value: 1 }, uCol: { value: C(0) }, uTop: { value: 9999 }, uSz: { value: round ? .74 : 1 }, uClr: { value: new V3(0, 0, 0) } }, `attribute vec3 iP; uniform sampler2D uHT,uH,uN; uniform float uTile,uD,uTop,uSz; uniform vec3 uClr; varying vec3 vW,vN; varying float vS,vY;
    void main(){ float B=2800.; vec2 r=mod(iP.xy*B-cameraPosition.xz+B*.5,B)-B*.5; vec2 w=r+cameraPosition.xz, q=w/uTile; float h=texture2D(uHT,q).r; vec2 sl=(texture2D(uH,q).rg-.5)*4.; float d=texture2D(uN,q*7.).r;
      float ok=step(uClr.z,length(w-uClr.xy))*step(9.,h)*step(h,uTop)*step(length(sl),.75)*step(1.-uD,d*.8+iP.z*.35+.1)*(1.-smoothstep(.42,.5,length(r)/B)); float s=(13.+iP.z*15.)*ok*uSz; vS=iP.z; vY=position.y; vN=normalize(vec3(position.x,.55,position.z)); vW=vec3(w.x,h-3.,w.y)+position*vec3(s*.36,s*1.5,s*.36); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); if(ok<.02) gl_Position=vec4(2.,2.,2.,1.); }`,
    `varying vec3 vW,vN; varying float vS,vY; uniform vec3 uCol; void main(){ vec3 N=normalize(vN); vec3 V=normalize(cameraPosition-vW); vec3 c=uCol*(.6+.8*vS)*mix(vec3(1.),vec3(1.25,1.05,.7),step(.7,fract(vS*9.))*.7); float ao=.3+.9*vY; c*=.55+.95*texture2D(uN,vec2(vW.x+vW.y*.7,vW.z-vW.y*.5)*.045).g; float back=pow(max(dot(-V,uSun),0.),3.)*.5; c*=ao; vec3 col=c*(uSunC*csh(vW)*(max(dot(N,uSun)*.75+.25,0.)+back)+uAmb*.85); gl_FragColor=vec4(fog(col,vW),1.);${OUT}}`, { side: round ? THREE.FrontSide : THREE.DoubleSide });
  const t = new THREE.Mesh(g, m); t.frustumCulled = false; t.visible = false; return t;
}
// 雨と雪：カメラのまわりの箱の中をくり返し降らせる
function makeRain() {
  const n = 2600, a = [], e = []; for (let i = 0; i < n; i++) { const p = [rnd(), rnd(), rnd()]; a.push(...p, ...p); e.push(0, 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: G.uT, uV: { value: new V3() }, uO: { value: new V3() }, uA: { value: 0 }, uC: { value: C('#cfdbe2') } }, vertexShader: `attribute float e; uniform vec3 uV,uO; uniform float uA; varying float a; void main(){ vec3 b=vec3(70.); vec3 r=mod(position*b+uO-cameraPosition,b)-b*.5; float d=length(r); a=uA*smoothstep(2.,9.,d)*(1.-smoothstep(22.,35.,d))*(1.-e*.8); gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+r+uV*e,1.); }`, fragmentShader: `precision highp float; varying float a; uniform vec3 uC; void main(){ gl_FragColor=vec4(uC,a); }` })); m.frustumCulled = false; m.renderOrder = 14; m.visible = false; return m;
}
function makeSnow() {
  const g = quad(), n = 4200, a = []; for (let i = 0; i < n * 3; i++) a.push(rnd()); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(a), 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: G.uT, uO: { value: new V3() }, uV: { value: new V3() } }, vertexShader: `attribute vec3 iP; uniform vec3 uO,uV; uniform float uT; varying vec2 u; varying float a; void main(){ vec3 b=vec3(90.); vec3 r=mod(iP*b+uO+vec3(sin(uT*1.3+iP.y*40.),0.,cos(uT*1.1+iP.x*40.))*1.5-cameraPosition,b)-b*.5; float d=length(r); u=position.xy; a=smoothstep(2.,8.,d)*(1.-smoothstep(30.,45.,d))*.85; vec4 v=viewMatrix*vec4(cameraPosition+r+uV*(position.y*.5),1.); v.xy+=position.xy*(.09+.12*iP.z); gl_Position=projectionMatrix*v; }`, fragmentShader: `precision highp float; varying vec2 u; varying float a; void main(){ gl_FragColor=vec4(vec3(.95),a*smoothstep(1.,.3,length(u))); }` })); m.frustumCulled = false; m.renderOrder = 14; m.visible = false; return m;
}

function puffTex() {
  const n = 128, N = makeNoise(9), d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * 2 - 1, y = j / n * 2 - 1, r = Math.hypot(x, y), f = N.fbm(i / n, j / n, 5, 5), a = clamp((1 - r) * 1.7 + f * 1.5 * (1 - r * r) - 0.18, 0, 1) * sstep(1, 0.75, r), o = (j * n + i) * 4; d[o] = clamp(255 * (0.72 + f * 0.9 + (y) * 0.22), 0, 255); d[o + 1] = 255 * Math.pow(clamp(1 - r, 0, 1), 2.2); d[o + 2] = 0; d[o + 3] = a * a * (3 - 2 * a) * 255; }
  const t = tex(d, n); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function quad() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }
function makeClouds(puff) {
  const g = quad(), n = 110, p = [], s = [];
  while (p.length < n * 3) { const x = rnd() * 14000, z = rnd() * 14000, y = rnd(), w = 420 + rnd() * 420; for (let k = 0; k < 5 && p.length < n * 3; k++) { p.push(x + (rnd() - 0.5) * w * 2.6, y * 500 + (rnd() - 0.5) * 120, z + (rnd() - 0.5) * w * 2); s.push(w * (0.6 + rnd() * 0.6), rnd() * 6.28); } }
  g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(p), 3)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(s), 2)); g.instanceCount = n;
  const m = mat({ uP: { value: puff }, uCl: { value: C(0) }, uCd: { value: C(0) }, uBase: { value: 1500 } }, `attribute vec3 iP; attribute vec2 iS; uniform float uBase; varying vec2 vU; varying vec3 vW; varying float vA,vY;
    void main(){ vec2 r=mod(iP.xz-cameraPosition.xz+7000.,14000.)-7000.; vec3 c=vec3(r.x+cameraPosition.x,iP.y+uBase,r.y+cameraPosition.z); float d=length(c-cameraPosition); vA=smoothstep(150.,900.,d)*(1.-smoothstep(5200.,6900.,length(r)));
      float a=sin(iS.y)*.35; vec2 q=position.xy; vU=q*.5+.5; if(fract(iS.y*3.)>.5) vU.x=1.-vU.x; vY=q.y; q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*iS.x*vec2(1.25,.62);
      vec4 v=viewMatrix*vec4(c,1.); vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; vec3 rt=normalize(cross(up,vec3(0.,0.,1.))+vec3(1e-4,0.,0.)); v.xyz+=rt*q.x+up*q.y; vW=c; gl_Position=projectionMatrix*v; }`,
    `varying vec2 vU; varying vec3 vW; varying float vA,vY; uniform sampler2D uP; uniform vec3 uCl,uCd; void main(){ vec4 t=texture2D(uP,vU); float a=t.a*vA*.8; if(a<.004) discard; vec3 d=normalize(vW-cameraPosition); vec3 c=mix(uCd,uCl,clamp(t.r*.7+vY*.35+.12,0.,1.))+uGlow*pow(max(dot(d,uSun),0.),6.)*.4*(1.3-t.a); gl_FragColor=vec4(fog(c,vW),a);${OUT}}`, { transparent: true, depthWrite: false });
  const c = new THREE.Mesh(g, m); c.frustumCulled = false; c.renderOrder = 10; return c;
}

class World {
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer; G.uN.value = makeNoiseTex(); this.puff = puffTex();
    this.sky = makeSky(); this.water = makeWater(); this.gm = groundMat(); this.bm = buildingMat(); this.clouds = makeClouds(this.puff); this.trees = makeTrees(); this.trees2 = makeTrees(1); scene.add(this.trees2); this.rain = makeRain(); this.snow = makeSnow(); this.planet = makePlanet(); scene.add(this.planet); this.fall = new V3(); this.flash = 0; this.ft = 3; scene.add(this.sky, this.water, this.clouds, this.trees, this.rain, this.snow);
    this.sunL = new THREE.DirectionalLight(0xffffff, 1); this.hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1); scene.add(this.sunL, this.sunL.target, this.hemi); { const s = this.sunL; s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.0012; s.shadow.normalBias = .03; const c = s.shadow.camera; c.left = c.bottom = -9.5; c.right = c.top = 9.5; c.near = 1; c.far = 60; }
    this.chunks = []; for (let i = 0; i < 81; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), this.gm); m.visible = false; m.matrixAutoUpdate = true; scene.add(m); this.chunks.push(m); }
    this.data = []; this.pm = new THREE.PMREMGenerator(renderer); this.envs = [];
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); this.box = box;
    const n = MESHN / CH; this.idx = [1, 2, 4].map(s => { const r = [-1]; for (let i = 0; i <= n; i += s) r.push(i); r.push(n + 1); const W = n + 3, a = []; for (let j = 0; j < r.length - 1; j++) for (let i = 0; i < r.length - 1; i++) { const p = (i, j) => (r[j] + 1) * W + r[i] + 1; a.push(p(i, j), p(i, j + 1), p(i + 1, j), p(i + 1, j), p(i, j + 1), p(i + 1, j + 1)); } return new THREE.BufferAttribute(new Uint16Array(a), 1); });
  }
  // 舞台 k の地形と街を作る。重いので少しずつ進められる形にしてある
  prep(k, ms) { if (this.data[k]) return true; if (!this.job || this.job.k !== k) this.job = { k, g: this.build(k) }; const t = performance.now(); do { if (this.job.g.next().done) { this.job = null; return true; } } while (performance.now() - t < ms); return false; }
  drop(k) { const D = this.data[k]; if (!D) return; D.geos.forEach(a => a.forEach(g => g.dispose())); D.tex.dispose(); D.ht.dispose(); if (D.bg) D.bg.dispose(); D.ext.objs.forEach(o => o.g.dispose()); this.data[k] = null; }
  *build(k) {
    if (STAGES[k].ext) extPrep(STAGES[k]); const st = STAGES[k], N = makeNoise(st.seed), H = new Float32Array(HN * HN), d = new Uint8Array(HN * HN * 4), cell = st.tile / HN;
    for (let j = 0; j < HN; j++) { for (let i = 0; i < HN; i++) H[j * HN + i] = heightAt(st, N, i / HN, j / HN); if (j % 3 === 2) yield; }
    const at = (i, j) => H[((j + HN) % HN) * HN + ((i + HN) % HN)];
    for (let j = 0; j < HN; j++) { if (j % 32 === 0) yield; for (let i = 0; i < HN; i++) { const o = (j * HN + i) * 4; d[o] = clamp(127.5 + (at(i + 1, j) - at(i - 1, j)) / (2 * cell) * 63.75, 0, 255); d[o + 1] = clamp(127.5 + (at(i, j + 1) - at(i, j - 1)) / (2 * cell) * 63.75, 0, 255); d[o + 2] = 0; d[o + 3] = clamp(-at(i, j) / 45 * 255, 0, 255); } }
    const n = MESHN / CH, W = n + 3, s = HN / MESHN, mc = st.tile / MESHN, geos = [];
    for (let cj = 0; cj < CH; cj++) for (let ci = 0; ci < CH; ci++) { yield;
      const p = new Float32Array(W * W * 3); let o = 0, lo = 1e9, hi = -1e9;
      for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const x = clamp(i, 0, n), z = clamp(j, 0, n), h = at((ci * n + x) * s, (cj * n + z) * s); lo = Math.min(lo, h); hi = Math.max(hi, h); p[o++] = x * mc; p[o++] = h - (x !== i || z !== j ? 70 : 0); p[o++] = z * mc; }
      const pa = new THREE.BufferAttribute(p, 3), c = n * mc / 2, bs = new THREE.Sphere(new V3(c, (lo + hi) / 2, c), Math.hypot(c, c, (hi - lo) / 2 + 70));
      geos.push(this.idx.map(ix => { const g = new THREE.BufferGeometry(); g.setAttribute('position', pa); g.setIndex(ix); g.boundingSphere = bs; return g; }));
    }
    yield; const top = new Float32Array(H), blds = new Map(); let bg = null;
    if (st.city) {
      const P = [], S = [], R = [], nb = Math.round(st.tile / 100), night = st.city === 2;
      for (let j = 0; j < nb; j++) for (let i = 0; i < nb; i++) {
        const x = i * 100, z = j * 100, fx = x / st.tile, fz = z / st.tile, h = at(Math.round(fx * HN), Math.round(fz * HN));
        let dens, tall;
        if (night) { const a = Math.hypot(torus(fx - 0.42), torus(fz - 0.24)) * 8000, b = Math.hypot(torus(fx - 0.72), torus(fz - 0.78)) * 8000; tall = Math.exp(-a * a / 9e5) + 0.75 * Math.exp(-b * b / 7e5); dens = 0.86; }
        else { const a = Math.hypot(torus(fx - 0.5), torus(fz - 0.2)) * 12000; if (a > 1900) continue; tall = Math.exp(-a * a / 5e5) * 0.9; dens = 0.9; }
        if (h < 7.5 || h > 14 || rnd() > dens || i % 5 === 0 && rnd() < 0.3) continue;
        const hh = 14 + rnd() * 34 + tall * (40 + rnd() * rnd() * 330), w = 34 + rnd() * 38, dd = 34 + rnd() * 38;
        // 街区は100 m角、道路の線の間に置く
        P.push(x, h - 3, z); S.push(w, hh, dd); R.push(rnd()); blds.set(j * nb + i, [w / 2, dd / 2, h - 3 + (hh > 90 ? hh * 1.2 : hh)]);
        if (hh > 90) { P.push(x, h - 3, z); S.push(w * 0.62, hh * (1.12 + rnd() * 0.15), dd * 0.62); R.push(rnd()); }
        const ci = Math.round(fx * HN), cj = Math.round(fz * HN), rr = Math.ceil(90 / cell); if (!night) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) d[(((cj + b + HN) % HN) * HN + ((ci + a + HN) % HN)) * 4 + 2] = 255; for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const q = ((cj + b + HN) % HN) * HN + ((ci + a + HN) % HN); top[q] = Math.max(top[q], h + hh * 1.2); }
      }
      bg = new THREE.InstancedBufferGeometry(); bg.index = this.box.index; bg.setAttribute('position', this.box.attributes.position); bg.setAttribute('normal', this.box.attributes.normal);
      bg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(P), 3)); bg.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(S), 3)); bg.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(R), 1)); bg.instanceCount = R.length;
    }
    const ext = st.ext ? yield* extBuild(st, H, top) : { objs: [], cols: new Map(), rocks: [] };
    yield; const hf = new Uint16Array(HN * HN); for (let i = 0; i < HN * HN; i++) hf[i] = THREE.DataUtils.toHalfFloat(ext.mask && ext.mask.has(i) ? 0 : H[i]);
    const ht = new THREE.DataTexture(hf, HN, HN, THREE.RedFormat, THREE.HalfFloatType); ht.wrapS = ht.wrapT = THREE.RepeatWrapping; ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true;
    this.data[k] = { st, top, H, geos, tex: tex(d, HN), ht, bg, blds, ext };
  }
  set(k) {
    this.prep(k, 1e9); this.data.forEach((d, i) => { if (d && i !== k && i !== (k + 1) % STAGES.length) this.drop(i); });
    const D = this.D = this.data[k], st = this.st = D.st, u = (m, o) => { for (const n in o) { const v = m.uniforms[n]; if (typeof o[n] === 'string') v.value.set(o[n]); else v.value = o[n]; } };
    G.uSun.value.set(...st.sun).normalize(); G.uSunC.value.set(st.sunCol).multiplyScalar(st.sunI); G.uAmb.value.set(st.amb).multiplyScalar(st.ambI); G.uZen.value.set(st.zenith); G.uHor.value.set(st.horizon); G.uGlow.value.set(st.glow); G.uFog.value = st.fog; G.uCsh.value = st.cover > .8 || st.stars > .5 ? .12 : .62; G.uLow0.value = st.kind === 'city' ? .12 : st.kind === 'mountain' || st.kind === 'forest' ? .5 : .28; G.uTile.value = st.tile; G.uH.value = D.tex;
    u(this.sky.material, { uCl: st.cloud, uCd: st.cloudDark, uCov: st.cover, uStar: st.stars }); u(this.clouds.material, { uCl: st.cloud, uCd: st.cloudDark, uBase: st.cb || (st.kind === 'mountain' ? 1900 : 1350) });
    u(this.water.material, { uDeep: st.deep, uShal: st.shallow, uCity: st.kind === 'city' ? 1 : 0, uChop: st.chop || 1, uSea: st.kind === 'cloud' ? 1 : 0 });
    const tv = st.treeKind ? this.trees2 : this.trees; this.trees.visible = this.trees2.visible = false; tv.visible = !!st.tree; u(tv.material, { uHT: D.ht, uD: st.tree || 0, uCol: st.treeCol || '#000000', uTop: st.kind === 'mountain' ? 1000 : st.kind === 'japan' ? 700 : st.top || 9999 }); this.rain.visible = !!st.rain; this.rain.material.uniforms.uA.value = (st.rain || 0) * .5; this.snow.visible = !!st.snowf; this.flash = 0;
    u(this.gm, { uLow: st.low, uHigh: st.high, uRock: st.rock, uSand: st.sand, uSnow: st.snow, uLight: st.kind === 'city' ? st.lights : 0 });
    if (this.bmesh) this.scene.remove(this.bmesh); this.bmesh = null;
    if (D.bg) { this.bmesh = new THREE.Mesh(D.bg, this.bm); this.bmesh.frustumCulled = false; this.scene.add(this.bmesh); u(this.bm, { uLight: st.lights, uNight: st.stars }); }
    if (this.objs) this.objs.forEach(o => this.scene.remove(o)); this.objs = D.ext.objs.map(o => { const m = new THREE.Mesh(o.g, archMat); m.userData = o; m.rotation.order = 'YXZ'; m.rotation.set(o.rx || 0, o.ry || 0, 0); m.position.set(o.x, o.y || 0, o.z); this.scene.add(m); return m; }); archMat.uniforms.uNt.value = st.stars > .5 || st.night ? 1 : 0;
    if (this.rmesh) { this.scene.remove(this.rmesh); this.rmesh.geometry.dispose(); this.rmesh = null; } const rk = D.ext.rocks; if (rk.length) { if (!this.rg) { this.rg = rockGeo(); this.rmat = rockMat(); } const g = new THREE.InstancedBufferGeometry(); g.index = this.rg.index; g.setAttribute('position', this.rg.attributes.position); g.setAttribute('normal', this.rg.attributes.normal); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(rk.flatMap(q => q.slice(0, 4))), 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(rk.flatMap(q => q.slice(4))), 4)); g.instanceCount = rk.length; this.rmesh = new THREE.Mesh(g, this.rmat); this.rmesh.frustumCulled = false; u(this.rmat, { uCol: st.rock }); this.scene.add(this.rmesh); }
    this.water.visible = st.kind !== 'space'; this.clouds.visible = st.kind !== 'space' && !st.noair; const pq = st.planet; this.planet.visible = !!pq; if (pq) { const m = this.planet.material.uniforms; m.uDir.value.set(...pq.dir).normalize(); m.uR.value = pq.r; m.uA.value.set(pq.a); m.uB.value.set(pq.b); m.uTy.value = pq.ty; m.uRing.value = pq.ring || 0; m.uTilt.value.set(...(pq.tilt || [0, 1, 0])).normalize(); }
    this.sunL.color.set(st.sunCol); this.sunL.intensity = st.sunI * 0.7; this.hemi.color.set(st.amb); this.hemi.groundColor.set(st.low); this.hemi.intensity = st.ambI * 0.5;
    this.scene.fog = new THREE.FogExp2(new THREE.Color(st.horizon), st.fog * 1.2); this.renderer.toneMappingExposure = st.exp;
    if (!this.envs[k]) { const sc = new THREE.Scene(), s = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), this.sky.material.clone()); Object.assign(s.material.uniforms, this.sky.material.uniforms); s.material.vertexShader = `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`; s.frustumCulled = false; sc.add(s); this.envs[k] = this.pm.fromScene(sc, 0.01, 0.1, 200).texture; }
    this.scene.environment = this.envs[k];
  }
  // 実際の地面の高さと、ビルに当たったかどうか
  land(x, z) { const t = this.st.tile, H = this.D.H, a = (x / t - Math.floor(x / t)) * HN, b = (z / t - Math.floor(z / t)) * HN, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, g = (i, j) => H[(j % HN) * HN + (i % HN)]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }
  building(p, r) { const n = Math.round(this.st.tile / 100), i = Math.round(p.x / 100), j = Math.round(p.z / 100), b = this.D.blds.get((((j % n) + n) % n) * n + (((i % n) + n) % n)); return !!b && Math.abs(p.x - i * 100) < b[0] + r && Math.abs(p.z - j * 100) < b[1] + r && p.y < b[2] + r * .5; }
  // 名所の建物や小惑星に当たったか
  solid(p, r) { const e = this.D.ext; if (e.hard && e.hard(p, r)) return true; if (e.cols.size) { const i = Math.floor(p.x / 200), j = Math.floor(p.z / 200), L = e.cols.get(((j % 60) + 60) % 60 * 60 + ((i % 60) + 60) % 60); if (L) for (const c of L) { if (p.y > c.y1 + r || p.y < c.y0 - r) continue; let x = p.x - c.x, z = p.z - c.z; x -= Math.round(x / 12000) * 12000; z -= Math.round(z / 12000) * 12000; const a = Math.abs(x * c.c - z * c.s), b = Math.abs(x * c.s + z * c.c), t = clamp((p.y - c.y0) / (c.y1 - c.y0), 0, 1); if (a < c.w * lerp(1, c.tx, t) + r && b < c.d * lerp(1, c.tz, t) + r) return true; } }
    for (const q of e.rocks) { const y = p.y - q[1], R = q[3] * 1.05 + r; if (y > R || y < -R) continue; let x = p.x - q[0], z = p.z - q[2]; x -= Math.round(x / 12000) * 12000; z -= Math.round(z / 12000) * 12000; if (x * x + y * y + z * z < R * R) return true; } return false; }
  hits(p, r = 3) { const k = this.st.kind; return k === 'space' ? this.solid(p, r) : k !== 'cloud' && (p.y < Math.max(0, this.land(p.x, p.z)) + r * .8 || this.building(p, r) || this.st.ext && this.solid(p, r)); }
  ground(x, z) { // 地面・ビルの高さ（自機と敵が避けるための値）
    const t = this.st.tile, H = this.D.top, a = (x / t - Math.floor(x / t)) * HN, b = (z / t - Math.floor(z / t)) * HN, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, g = (i, j) => H[(j % HN) * HN + (i % HN)];
    return Math.max(0, lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v));
  }
  update(cam, dt, vel) {
    const st = this.st, w = st.wind || 0; if (st.rain || st.snowf) { const f = this.fall.set(w * .9, st.rain ? -62 : -6, w * .3), o = (st.rain ? this.rain : this.snow).material.uniforms; o.uO.value.addScaledVector(f, dt); for (const c of 'xyz') o.uO.value[c] %= 6300; o.uV.value.copy(vel).multiplyScalar(st.rain ? .018 : .012).addScaledVector(f, st.rain ? -.03 : -.01); }
    if (st.flash) { this.ft -= dt; if (this.ft < 0) { this.ft = (2 + Math.random() * 9) / st.flash; this.flash = 1; if (this.onFlash) this.onFlash(); } this.flash = Math.max(0, this.flash - dt * 2.6); const k = this.flash * (Math.sin(this.flash * 40) > -.3 ? 1 : .2); G.uAmb.value.set(st.amb).multiplyScalar(st.ambI + k * 2.2); this.sky.material.uniforms.uCl.value.set(st.cloud).multiplyScalar(1 + k * 3); this.sky.material.uniforms.uCd.value.set(st.cloudDark).multiplyScalar(1 + k * 4); }
    G.uT.value += dt; this.water.position.set(cam.x, 0, cam.z); this.sunL.position.copy(cam).addScaledVector(G.uSun.value, 100); this.sunL.target.position.copy(cam); 
    for (const o of this.objs) { const u = o.userData, T = st.tile; o.position.x = u.x + Math.round((cam.x - u.x) / T) * T; o.position.z = u.z + Math.round((cam.z - u.z) / T) * T; }
    const cs = this.st.tile / CH, cx = Math.floor(cam.x / cs), cz = Math.floor(cam.z / cs); let n = 0;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const m = this.chunks[n++], X = cx + i, Z = cz + j, d = Math.hypot((X + 0.5) * cs - cam.x, (Z + 0.5) * cs - cam.z); m.visible = d < 11500 && st.kind !== 'space'; if (!m.visible) continue;
      m.position.set(X * cs, 0, Z * cs); m.geometry = this.D.geos[(((Z % CH) + CH) % CH) * CH + (((X % CH) + CH) % CH)][d < 3600 ? 0 : d < 6500 ? 1 : 2];
    }
  }
}
