// 機体。機首は −Z、右翼は +X。断面をつないで形を作る。
class Hull {
  constructor() { this.b = {}; }
  add(m, pos, idx, uv) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const b = this.b[m] || (this.b[m] = { p: [], n: [], u: [], i: [] }), o = b.p.length / 3;
    for (const v of pos) b.p.push(v); for (const v of g.attributes.normal.array) b.n.push(v); for (const v of idx) b.i.push(v + o); for (let k = 0; k < pos.length; k += 3) uv ? b.u.push(...uv(pos[k], pos[k + 1], pos[k + 2])) : b.u.push(pos[k] / 16 + 0.5, pos[k + 2] / 16 + 0.5); return this; }
  // 胴体：s = [z, y, 半幅, 半高, 角ばり, x]
  loft(m, s, x0 = 0, seg = 20) {
    const p = [], ix = []; for (const [z, y, w, h, n = 2, x = 0] of s) for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); p.push(x0 + x + w * Math.sign(c) * Math.abs(c) ** (2 / n), y + h * Math.sign(d) * Math.abs(d) ** (2 / n), z); }
    const W = seg + 1; for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < seg; k++) { const a = i * W + k; ix.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } return this.add(m, p, ix);
  }
  // 翼：a, b = [x, y, 前縁z, 翼弦長, 厚さ]
  wing(m, a, b, mirror = true) {
    const c = [0, .03, .12, .32, .62, 1], t = [0, .45, .82, 1, .66, .04]; const vert = Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]);
    for (const s of mirror ? [1, -1] : [1]) { const p = [], ix = [], L = []; for (let k = 0; k < 6; k++) L.push([c[k], t[k]]); for (let k = 5; k >= 0; k--) L.push([c[k], -t[k]]);
      for (const q of [a, b]) for (const [u, v] of L) p.push(s * (q[0] + (vert ? v * q[4] : 0)), q[1] + (vert ? 0 : v * q[4]), q[2] + u * q[3]);
      const W = L.length; for (let k = 0; k < W - 1; k++) ix.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); for (let k = 1; k < W - 2; k++) ix.push(W, W + k, W + k + 1);
      this.add(m, p, ix, vert ? (x, y, z) => [y / 16 + 0.52, z / 16 + 0.5] : null); }
    return this;
  }
  mesh(mats) { const g = new THREE.Group(); for (const k in this.b) { const b = this.b[k], e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); e.setIndex(b.i); g.add(new THREE.Mesh(e, mats[k])); } return g; }
}
function paint(a, b, line, fn) {
  const n = 1024, hi = fn && fn.hi ? 2 : 1, c = document.createElement('canvas'); c.width = c.height = n * hi; const g = c.getContext('2d'); g.scale(hi, hi); g.fillStyle = a; g.fillRect(0, 0, n, n); g.fillStyle = b;
  for (let k = 0; k < 26; k++) { const x = rnd() * n, y = rnd() * n; g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * 6.283, r = 45 + 45 * (0.5 + 0.5 * Math.sin(t * 3 + k)) + 14 * Math.sin(t * 5 + k * 2); g.lineTo(x + Math.cos(t) * r * 1.5, y + Math.sin(t) * r); } g.fill(); }
  for (let k = 0; k < 1500; k++) { g.fillStyle = k % 2 ? '#ffffff07' : '#0000000b'; g.fillRect(rnd() * n, rnd() * n, 2 + rnd() * 5, 12 + rnd() * 46); }
  g.strokeStyle = line; g.lineWidth = 1.5; for (let y = 20; y < n; y += 58) { g.beginPath(); g.moveTo(0, y); g.lineTo(n, y); g.stroke(); } for (let x = 32; x < n; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, n); g.stroke(); }
  for (let k = 0; k < 190; k++) { const x = Math.floor(rnd() * 32) * 32, y = Math.floor(rnd() * 35) * 29 + 20; g.fillStyle = k % 2 ? '#ffffff0d' : '#00000014'; g.fillRect(x, y, 32 + (k % 3) * 32, 29); }
  if (fn) fn(g, m => (m / 16 + 0.5) * n, n / 16);
  g.fillStyle = '#00000030'; for (let y = 20; y < n; y += 29) for (let x = 4; x < n; x += 8) { g.fillRect(x, y + 3, 1, 1); } g.fillStyle = '#ffffff12'; for (let x = 32; x < n; x += 64) for (let y = 4; y < n; y += 8) g.fillRect(x + 3, y, 1, 1);
  for (let k = 0; k < 110; k++) { const x = rnd() * n, y = rnd() * n, l = 20 + rnd() * 70, q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, '#0000001e'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(x, y, 2 + rnd() * 5, l); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.flipY = false; t.anisotropy = 8; return t;
}
const std = o => new THREE.MeshStandardMaterial(Object.assign({ metalness: 0.25, roughness: 0.5, side: THREE.DoubleSide }, o));
const flameMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: G.uT, uP: { value: 1 } }, vertexShader: `varying vec2 vU; varying float vF; void main(){ vU=uv; vec4 v=modelViewMatrix*vec4(position,1.); vF=abs(dot(normalize(normalMatrix*normal),normalize(v.xyz))); gl_Position=projectionMatrix*v; }`,
  fragmentShader: `precision highp float; varying vec2 vU; varying float vF; uniform float uT,uP; void main(){ float l=vU.y; float ab=clamp((uP-.85)*1.6,0.,1.); float d=mix(.75+.25*sin(l*38.-uT*30.),.5+1.3*pow(.5+.5*cos(l*44.),5.)*(1.-l),ab)+.1*sin(uT*71.+l*9.); float a=pow(1.-l,1.6)*pow(vF,1.4)*uP; vec3 c=mix(vec3(.55,.75,1.6),vec3(1.8,.75,.25),smoothstep(.0,.5,l)); gl_FragColor=vec4(c*a*d*(1.5+2.2*ab),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}` });
function flame(r, len) { const g = new THREE.ConeGeometry(r, len, 18, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, len / 2); return new THREE.Mesh(g, flameMat()); }

// 選べる機体。hp 体力、turn 旋回、dmg 弾の威力、spd 速さ
const PLANES = [
  { id: 'f2', name: 'F-2', note: '洋上迷彩の支援戦闘機。癖がなく扱いやすい', hp: 100, turn: 1.05, dmg: 1, spd: 1, tip: [5.4, 3.4] },
  { id: 'f15', name: 'F-15J', note: '双発の主力戦闘機。速くて頑丈、火力も高い', hp: 115, turn: 0.95, dmg: 1.2, spd: 1.1, tip: [5.9, 3.2] },
  { id: 'f35', name: 'F-35A', note: 'ステルス機。数秒ごとに追尾ミサイルを自動で撃つ', hp: 90, turn: 1.0, dmg: 0.95, spd: 1.03, tip: [5.1, 2.6], auto: 1 },
  { id: 'zero', name: '零戦', note: 'とても小回りが利くが、機体は弱い', hp: 75, turn: 1.4, dmg: 1, spd: 0.86, tip: [6.2, -0.6], prop: 1 },
  { id: 'shinden', name: '震電', note: '翼が前後逆の局地戦闘機。30ミリ砲の威力が高い', hp: 85, turn: 1.12, dmg: 1.55, spd: 0.93, tip: [5.5, 3], prop: 1 },
  { id: 'f22', name: 'F-22', note: 'アメリカのステルス機。速くて曲がりも鋭いが、機体は軽い', hp: 82, turn: 1.13, dmg: 1, spd: 1.12, tip: [5.5, 2.6] },
  { id: 'f14', name: 'F-14', note: 'アメリカの艦上戦闘機。加速で翼をたたみ、追尾ミサイルを自動で撃つ', hp: 110, turn: 0.92, dmg: 0.95, spd: 1.06, tip: [7.3, 1.6], auto: 1 },
  { id: 'su57', name: 'Su-57', note: 'ロシアのステルス機。大柄で頑丈、曲がりもよい', hp: 106, turn: 1.07, dmg: 0.95, spd: 1.05, tip: [5.9, 2.9] },
  { id: 'typhoon', name: 'タイフーン', note: 'ヨーロッパ共同開発。三角の翼と前の小さな翼で小回りが利く', hp: 88, turn: 1.2, dmg: 1, spd: 1.04, tip: [5.2, 3.9] },
  { id: 'j20', name: 'J-20', note: '中国の大型ステルス機。直線が速く、火力も高い', hp: 100, turn: 0.95, dmg: 1.18, spd: 1.1, tip: [5.5, 4.1] },
  { id: 'spit', name: 'スピットファイア', note: 'イギリスの名機。だ円の翼で軽やかに曲がる', hp: 80, turn: 1.32, dmg: 1.12, spd: 0.89, tip: [6, -0.4], prop: 1 },
  { id: 'b2', name: 'B-2', note: 'アメリカの全翼爆撃機。とても頑丈で火力も高いが、曲がりは重い', hp: 135, turn: 0.88, dmg: 1.4, spd: 0.97, tip: [7.9, 2.4], auto: 1 },
];
function hinomaru(g, p, s, x, z, r, ring) { for (const m of [-x, x]) { if (ring) { g.fillStyle = '#e9e6dc'; g.beginPath(); g.arc(p(m), p(z), (r + .1) * s, 0, 7); g.fill(); } g.fillStyle = '#c4162a'; g.beginPath(); g.arc(p(m), p(z), r * s, 0, 7); g.fill(); } }
const roundel = (g, p, s, x, z, r, cs) => { for (const m of [-x, x]) cs.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(p(m), p(z), r * s * (1 - i / cs.length), 0, 7); g.fill(); }); };
const starOn = (g, p, s, x, z, r, c, disc, bar) => { for (const m of [-x, x]) { const X = p(m), Y = p(z), q = r * s; if (bar) { g.fillStyle = bar; g.fillRect(X - q * 1.9, Y - q * .28, q * 3.8, q * .56); } if (disc) { g.fillStyle = disc; g.beginPath(); g.arc(X, Y, q, 0, 7); g.fill(); } g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, k = (i % 2 ? .38 : .96) * q; g.lineTo(X + Math.cos(a) * k, Y + Math.sin(a) * k); } g.fill(); } };
const paintHi = (a, b, l, fn) => { const w = (...q) => fn(...q); w.hi = 1; return paint(a, b, l, w); };
function hullOf(id, rival) {
  const h = new Hull(); let skin, fl = [], prop = null;
  if (id === 'f2') {
    skin = rival ? paintHi('#23252b', '#15161a', '#0009', (g, p, s) => { g.fillStyle = '#a3131f'; g.fillRect(0, 0, 1024, p(-5.6)); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(p(m * 3.6), p(-1)); g.lineTo(p(m * 5.6), p(1)); g.lineTo(p(m * 5.6), p(5)); g.lineTo(p(m * 4.6), p(5)); g.fill(); } }) : paintHi('#3a6a98', '#22456f', '#0d203a55', (g, p, s) => { g.fillStyle = '#8b98a3'; g.fillRect(0, 0, 1024, p(-6.1)); hinomaru(g, p, s, 3.75, 2.15, .72); });
    h.loft('skin', [[-8, -.12, .02, .02], [-7.7, -.11, .12, .11], [-7, -.08, .29, .26], [-6, -.03, .45, .42], [-4.9, .02, .57, .57], [-3.6, .05, .66, .68], [-2, .05, .8, .76, 2.2], [0, .05, 1.0, .8, 2.4], [2, .05, 1.08, .8, 2.4], [4, .06, .98, .78, 2.3], [5.8, .07, .78, .7], [6.9, .08, .62, .62]])
      .loft('skin', [[-3.3, -.98, .6, .36, 3], [-2.6, -.98, .66, .42, 3], [-.5, -.9, .72, .46, 2.8], [2, -.62, .7, .4, 2.5], [4, -.3, .5, .3]]).loft('hole', [[-3.28, -.98, .01, .01], [-3.31, -.98, .54, .3, 3]])
      .loft('skin', [[-2.1, .62, .36, .4], [-.8, .68, .4, .36], [1.5, .62, .4, .34], [4, .5, .34, .3], [6.2, .35, .2, .2]]).loft('glass', [[-5.5, .36, .03, .03], [-5.1, .42, .24, .2], [-4.4, .5, .37, .4], [-3.5, .56, .42, .52], [-2.6, .6, .41, .5], [-1.9, .62, .36, .4]])
      .loft('metal', [[6.8, .08, .64, .64], [7.3, .08, .62, .62], [8, .08, .5, .5], [8, .08, .46, .46], [7.2, .08, .5, .5]], 0, 26)
      .wing('skin', [.6, .02, -4.3, 4.6, .05], [1.35, .02, -1.5, 5.6, .1]).wing('skin', [.85, .02, -1.9, 5.9, .15], [5.35, -.02, 1.75, 1.45, .045]).wing('skin', [.65, -.02, 4.7, 2.9, .09], [3.05, -.18, 6.6, 1.15, .035]).wing('skin', [0, .6, 2.7, 4.5, .12], [0, 3.55, 5.9, 1.65, .05], false).wing('skin', [.5, -.5, 4.3, 1.7, .05], [.85, -1.35, 5, .9, .03]);
    for (const x of [-5.45, 5.45]) h.loft('white', [[-.1, 0, .01, .01], [.35, 0, .075, .075], [3.1, 0, .075, .075], [3.12, 0, .01, .01]], x, 8); fl = [[0, .08, 7.6, .45, 6.5]];
  }
  if (id === 'f15') {
    skin = paintHi('#8d99a5', '#7a8793', '#26303a66', (g, p, s) => { g.fillStyle = '#5c666f'; g.fillRect(0, 0, 1024, p(-6.6)); hinomaru(g, p, s, 4.1, 2.5, .72); });
    h.loft('skin', [[-8, -.1, .02, .02], [-7.6, -.08, .16, .14], [-6.8, -.04, .36, .32], [-5.6, .04, .55, .52], [-4.2, .08, .68, .66], [-2.6, .08, .78, .7, 2.3], [-.8, .06, .9, .66, 2.6], [1.5, .05, .8, .5, 3], [4, .05, .5, .35]])
      .loft('glass', [[-6, .42, .03, .03], [-5.5, .52, .28, .26], [-4.7, .64, .43, .5], [-3.8, .7, .46, .58], [-2.8, .68, .42, .46], [-1.9, .56, .26, .24]]);
    for (const m of [-1, 1]) { h.loft('skin', [[-3.5, -.12, .4, .62, 4], [-1.5, -.14, .5, .64, 4], [1.5, -.08, .62, .56, 3.4], [4.5, 0, .64, .56, 2.8], [6.3, .02, .58, .56]], m * 1.12, 20).loft('hole', [[-3.46, -.12, .01, .01], [-3.52, -.12, .33, .54, 4]], m * 1.12).loft('metal', [[6.2, .02, .58, .56], [7.4, .02, .5, .5], [7.4, .02, .45, .45], [6.7, .02, .46, .46]], m * .72, 24); fl.push([m * .72, .02, 7, .4, 5.8]); }
    h.wing('skin', [1.3, .22, -2.1, 6.3, .16], [5.9, .16, 2.3, 1.5, .05]).wing('skin', [1.45, .05, 4.7, 3, .1], [3.9, .05, 6.5, 1.35, .04]);
    for (const m of [-1, 1]) { const w = new Hull(); w.wing('skin', [0, .35, 3.3, 3.1, .1], [0, 3.7, 5.7, 1.2, .04], false); const b = w.b.skin; for (let q = 0; q < b.p.length; q += 3) b.p[q] += m * 1.62; h.add('skin', b.p, b.i, (x, y, z) => [y / 16 + .52, z / 16 + .5]); }
  }
  if (id === 'b2') {
    skin = paintHi('#4a5058', '#424850', '#14181f77', (g, p, s) => { g.fillStyle = '#383d44'; g.beginPath(); g.moveTo(p(0), p(-4)); g.lineTo(p(8), p(1.4)); g.lineTo(p(8), p(1.9)); g.lineTo(p(0), p(-3.3)); g.lineTo(p(-8), p(1.9)); g.lineTo(p(-8), p(1.4)); g.fill(); g.globalAlpha = .5; starOn(g, p, s, 4.9, .9, .5); g.globalAlpha = 1; });
    const Q = [[0, -3.9, 7.1, .5], [1.75, -2.72, 4.65, .42], [3.35, -1.62, 4.72, .3], [4.75, -.68, 2.85, .2], [7.35, 1.07, 2.75, .1], [8, 1.55, 1.3, .03]]; for (let i = 0; i < 5; i++) { const a = Q[i], b = Q[i + 1]; h.wing('skin', [a[0], .04 * i * .5, a[1], a[2], a[3]], [b[0], .04 * (i + 1) * .5, b[1], b[2], b[3]]); }
    h.loft('skin', [[-3.7, .02, .08, .06], [-3, .14, .7, .34], [-1.9, .3, 1, .52, 2.4], [-.4, .34, 1, .56, 2.4], [1.2, .26, .8, .44], [2.7, .1, .3, .2]]).loft('glass', [[-3.05, .36, .1, .05], [-2.8, .42, .5, .18], [-2.35, .52, .66, .26], [-1.95, .6, .66, .24], [-1.7, .64, .5, .14]]);
    for (const m of [-1, 1]) { h.loft('skin', [[-1.6, .3, .62, .24, 3], [-.9, .38, .68, .34, 3], [.4, .36, .66, .34, 2.6], [1.7, .2, .58, .2, 2.4]], m * 1.95); h.loft('hole', [[-1.6, .31, .01, .01], [-1.63, .31, .54, .17, 3]], m * 1.95); h.loft('metal', [[1.5, .2, .5, .15, 3], [2.3, .12, .46, .09, 3]], m * 1.95); } fl = [[-1.95, .16, 2, .24, 4.4], [1.95, .16, 2, .24, 4.4]];
  }
  if (id === 'f35') {
    skin = paintHi('#5d656c', '#555d64', '#1a202766', (g, p, s) => { g.fillStyle = '#4c5359'; g.fillRect(0, 0, 1024, p(-5.9)); g.globalAlpha = .75; hinomaru(g, p, s, 3.5, 1.9, .55); g.globalAlpha = 1; });
    h.loft('skin', [[-7.4, -.05, .02, .02], [-7, -.04, .24, .16], [-6, 0, .52, .38, 2.2], [-4.8, .02, .8, .55, 2.4], [-3.2, .02, 1.25, .68, 2.7], [0, 0, 1.5, .74, 3], [3.4, .02, 1.36, .68, 2.8], [5.4, .04, .9, .62], [6.4, .05, .64, .6]]).loft('skin', [[-2.6, .5, .4, .4], [-.8, .6, .6, .4], [2, .5, .5, .34], [4.6, .4, .3, .24]])
      .loft('glass', [[-5.3, .36, .03, .03], [-4.9, .44, .27, .22], [-4.2, .54, .43, .42], [-3.4, .6, .46, .5], [-2.5, .62, .4, .42]]).loft('metal', [[6.3, .05, .64, .62], [7.4, .05, .5, .5], [7.4, .05, .45, .45], [6.7, .05, .5, .5]], 0, 26);
    for (const m of [-1, 1]) h.loft('hole', [[-3.3, -.08, .01, .01], [-3.45, -.08, .26, .42, 4]], m * 1.22);
    h.wing('skin', [1.2, .05, -2.4, 6, .18], [5.1, .02, 1.4, 1.7, .05]).wing('skin', [.95, .02, 4.4, 3, .1], [3.4, .02, 6.1, 1.5, .04]).wing('skin', [.95, .3, 3, 3.2, .1], [1.95, 2.7, 4.7, 1.5, .04]); fl = [[0, .05, 7, .46, 6.2]];
  }
  if (id === 'zero') {
    skin = paintHi('#3b5234', '#34492e', '#1a261766', (g, p, s) => { hinomaru(g, p, s, 4.2, -.7, .82, 1); g.fillStyle = '#d9a521'; for (const m of [-1, 1]) g.fillRect(p(m * 2.4) - s * 1.2, p(-2.15), s * 2.4, s * .16); });
    h.loft('dark', [[-4.7, 0, .28, .28], [-4.62, 0, .6, .6], [-4.1, 0, .72, .74], [-3.2, 0, .74, .76]]).loft('skin', [[-3.2, 0, .7, .73], [-1.5, 0, .72, .82], [.5, .02, .64, .78], [3, .08, .4, .52], [5.2, .16, .16, .26], [6, .2, .03, .06]]).loft('metal', [[-5.5, 0, .02, .02], [-5.2, 0, .16, .16], [-4.7, 0, .25, .25]])
      .loft('glass', [[-2.1, .7, .2, .05], [-1.6, .8, .33, .34], [-.4, .86, .36, .4], [.8, .8, .33, .3], [1.9, .66, .12, .08]]).wing('skin', [.5, -.45, -2.35, 2.9, .2], [4.6, -.1, -2, 2.1, .1]).wing('skin', [4.6, -.1, -2, 2.1, .1], [6.2, .06, -1.35, .7, .03]).wing('skin', [.1, .22, 4, 1.5, .08], [2.4, .22, 4.4, .75, .03]).wing('skin', [0, .3, 4, 1.8, .08], [0, 1.95, 4.9, .75, .03], false);
    for (const x of [-2.2, 2.2]) h.loft('dark', [[-3.1, -.3, .05, .05], [-2.2, -.3, .05, .05]], x, 8); prop = [-4.95, 1.75, 3];
  }
  if (id === 'shinden') {
    skin = paintHi('#44573a', '#3a4c33', '#1a261766', (g, p, s) => { hinomaru(g, p, s, 3.4, 2.2, .75, 1); g.fillStyle = '#d9a521'; for (const m of [-1, 1]) g.fillRect(p(m * 2.2) - s * .9, p(.75), s * 1.8, s * .16); });
    h.loft('skin', [[-6.2, 0, .03, .03], [-5.7, 0, .22, .22], [-4.2, .03, .42, .46], [-2, .05, .58, .68], [.5, .05, .7, .8], [3, .05, .7, .76], [4.7, .05, .5, .52]]).loft('metal', [[4.7, .05, .3, .3], [5.3, .05, .2, .2], [5.6, .05, .02, .02]]).loft('glass', [[-2.6, .6, .2, .05], [-2.1, .72, .32, .34], [-1.2, .78, .34, .38], [-.2, .74, .28, .24]])
      .wing('skin', [.3, 0, -5.1, 1.1, .08], [2.1, 0, -4.7, .7, .03]).wing('skin', [.55, -.15, .2, 4, .22], [5.5, -.05, 3.2, 1.4, .06]).wing('skin', [2.9, -1, 2.3, 1.9, .07], [2.92, 1.6, 3.4, 1.1, .04]);
    for (const [x, y] of [[-.16, .2], [.16, .2], [-.16, -.12], [.16, -.12]]) h.loft('dark', [[-6.2, y, .04, .04], [-5.2, y, .04, .04]], x, 8); for (const m of [-1, 1]) h.loft('hole', [[-.4, .1, .01, .01], [-.5, .1, .12, .34, 3]], m * .72); prop = [5.05, 1.8, 6];
  }
  if (id === 'f22') {
    skin = paintHi('#808a92', '#68727b', '#1a202766', (g, p, s) => { g.fillStyle = '#59626a'; g.fillRect(0, 0, 1024, p(-6.5)); g.globalAlpha = .8; starOn(g, p, s, 3.6, 2, .55, '#c9d0d5', '#4a535b', '#5a636b'); g.globalAlpha = 1; });
    h.loft('skin', [[-8, -.08, .02, .02], [-7.6, -.07, .2, .13], [-6.6, -.02, .45, .33, 1.8], [-5.2, .02, .68, .5, 1.9], [-3.6, .02, .95, .6, 2.2], [-2.2, 0, 1.45, .6, 2.8], [1, 0, 1.62, .58, 3.2], [4, .02, 1.5, .5, 3.4], [6.2, .04, 1.2, .36, 3.6]])
      .loft('skin', [[-2.6, .45, .4, .35], [-.8, .5, .6, .3], [2, .42, .6, .22], [5, .3, .3, .12]]).loft('glass', [[-5.9, .32, .03, .03], [-5.4, .42, .3, .26], [-4.5, .54, .45, .5], [-3.6, .58, .46, .56], [-2.5, .55, .38, .4], [-1.8, .5, .2, .2]]);
    for (const m of [-1, 1]) { h.loft('hole', [[-3.1, -.12, .01, .01], [-3.3, -.12, .33, .44, 5]], m * 1.28).loft('skin', [[-3.45, -.12, .4, .5, 5], [-1.5, -.1, .46, .52, 5], [.5, -.05, .4, .4, 4]], m * 1.22).loft('metal', [[5.9, .04, .5, .38, 5], [7.3, .04, .46, .2, 6], [7.3, .04, .42, .16, 6], [6.4, .04, .42, .3, 5]], m * .62); fl.push([m * .62, .04, 6.9, .36, 6.4]); }
    h.wing('skin', [1.3, .02, -2.3, 6.6, .18], [5.5, -.02, 2.5, 1.5, .04]).wing('skin', [1.2, .02, 4.6, 3.3, .1], [3.9, 0, 6.4, 1.3, .04]).wing('skin', [1.3, .3, 3, 3.5, .12], [2.5, 2.85, 5, 1.6, .04]);
  }
  let swing = null;
  if (id === 'f14') {
    skin = paintHi('#98a1a7', '#87919a', '#26303a66', (g, p, s) => { g.fillStyle = '#4a5055'; g.fillRect(0, 0, 1024, p(-6.9)); starOn(g, p, s, 4.4, .9, .6, '#eef1f3', '#2b3c5e', '#eef1f3'); g.fillStyle = '#2a2f38'; g.fillRect(p(.3), 0, 0, 0); });
    h.loft('skin', [[-8.6, -.08, .02, .02], [-8.1, -.07, .18, .16], [-7.1, -.02, .4, .38], [-5.8, .05, .56, .58], [-4, .08, .64, .68], [-2.4, .06, .75, .6, 2.4], [-.5, .1, .9, .42, 3], [3, .1, .85, .26, 3.4], [6.6, .08, .6, .1, 3]])
      .loft('glass', [[-6.9, .4, .03, .03], [-6.4, .52, .28, .26], [-5.4, .64, .42, .5], [-4.2, .7, .44, .56], [-3, .66, .42, .46], [-2, .54, .26, .22]]);
    for (const m of [-1, 1]) { h.loft('skin', [[-3.4, -.16, .42, .58, 5], [-1.5, -.18, .5, .6, 4], [1.5, -.14, .58, .56, 3], [4.5, -.06, .58, .56], [6.2, -.04, .56, .56]], m * 1.55, 20).loft('hole', [[-3.36, -.16, .01, .01], [-3.43, -.16, .35, .5, 5]], m * 1.55).loft('metal', [[6.1, -.04, .57, .57], [7.3, -.04, .46, .46], [7.3, -.04, .41, .41], [6.6, -.04, .44, .44]], m * 1.55, 24); fl.push([m * 1.55, -.04, 6.9, .4, 6]); }
    h.wing('skin', [.7, .14, -4.1, 7.8, .14], [2.35, .16, -1.3, 4.6, .16]).wing('skin', [1.9, -.02, 4.5, 2.9, .1], [4.5, -.1, 6.5, 1.3, .04]).wing('skin', [1.55, .4, 3.2, 3.3, .11], [1.72, 3.05, 5.2, 1.4, .04]).wing('skin', [1.7, -.5, 4.6, 1.5, .05], [1.85, -1.2, 5.2, .8, .03]);
    swing = [2, .16, .2]; h.sw = new Hull().wing('skin', [0, 0, -1.3, 2.9, .13], [5.3, -.04, .9, 1.15, .04], false);
  }
  if (id === 'su57') {
    skin = paintHi('#9aabb8', '#54687a', '#1d2a3855', (g, p, s) => { g.fillStyle = '#3c4b59'; for (let k = 0; k < 15; k++) { const x = (k * 311) % 1024, y = (k * 197) % 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 110, y + 34); g.lineTo(x + 74, y + 120); g.lineTo(x - 30, y + 88); g.fill(); } g.fillStyle = '#c5ced5'; g.fillRect(0, 0, 1024, p(-7.1)); starOn(g, p, s, 4, 3, .58, '#c41f2c', '#e9ecee'); });
    h.loft('skin', [[-8.2, -.05, .02, .02], [-7.7, -.04, .2, .15], [-6.5, .02, .46, .38], [-5, .08, .66, .54], [-3.4, .1, .78, .58, 2.3], [-1.5, .06, 1.1, .46, 2.8], [2, .04, 1.1, .36, 3], [5.5, .06, .55, .28], [8, .1, .16, .14]])
      .loft('glass', [[-6.1, .36, .03, .03], [-5.6, .46, .29, .26], [-4.7, .6, .44, .5], [-3.8, .66, .45, .54], [-2.7, .6, .36, .38], [-1.9, .5, .2, .16]]);
    for (const m of [-1, 1]) { h.loft('skin', [[-3, -.3, .44, .42, 5], [-1, -.28, .54, .5, 4], [2, -.18, .6, .52, 3], [5, -.04, .58, .54], [6.3, 0, .54, .54]], m * 1.5, 20).loft('hole', [[-2.96, -.3, .01, .01], [-3.04, -.3, .37, .35, 5]], m * 1.5).loft('metal', [[6.2, 0, .55, .55], [7.3, .02, .46, .46], [7.3, .02, .41, .41], [6.6, .02, .44, .44]], m * 1.5, 24); fl.push([m * 1.5, .02, 6.9, .4, 6.4]); }
    h.wing('skin', [.6, .06, -4.2, 3.6, .07], [2, .06, -1.7, 1.6, .07]).wing('skin', [1, .06, -2.3, 7.7, .2], [5.9, -.02, 2.9, 1.5, .04]).wing('skin', [1.9, .02, 4.8, 2.9, .1], [4.1, 0, 6.6, 1.3, .04]).wing('skin', [1.85, .35, 4, 2.3, .1], [2.75, 2.35, 5.5, 1.2, .04]);
  }
  if (id === 'typhoon') {
    skin = paintHi('#9aa5ac', '#8b969e', '#26303a66', (g, p, s) => { g.fillStyle = '#737e87'; g.fillRect(0, 0, 1024, p(-6.3)); roundel(g, p, s, 3.2, 2.9, .6, ['#2d4775', '#d8dde0', '#b33440']); });
    h.loft('skin', [[-7.9, -.05, .02, .02], [-7.5, -.04, .15, .14], [-6.6, 0, .34, .32], [-5.3, .05, .5, .5], [-3.8, .08, .6, .62], [-2, .06, .78, .68, 2.4], [1, .04, .98, .7, 2.8], [4, .04, .98, .62, 2.8], [6, .04, .9, .52, 2.6]])
      .loft('skin', [[-3.2, -.78, .72, .34, 5], [-2.2, -.78, .76, .38, 4], [0, -.62, .76, .4, 3.4], [2.5, -.4, .6, .3, 3]]).loft('hole', [[-3.17, -.78, .01, .01], [-3.24, -.78, .64, .27, 5]]).loft('skin', [[-3.26, -.78, .04, .33, 3], [-2.9, -.78, .04, .33, 3]])
      .loft('skin', [[-2, .6, .32, .36], [0, .62, .34, .34], [3, .5, .28, .28], [5.6, .4, .16, .16]]).loft('glass', [[-5.8, .34, .03, .03], [-5.3, .44, .25, .23], [-4.4, .56, .38, .45], [-3.5, .62, .4, .54], [-2.6, .62, .37, .48], [-1.9, .58, .3, .36]]);
    for (const m of [-1, 1]) { h.loft('metal', [[5.9, .04, .46, .48], [7.2, .04, .38, .38], [7.2, .04, .34, .34], [6.3, .04, .36, .38]], m * .47, 22); fl.push([m * .47, .04, 6.8, .33, 5.8]); h.loft('white', [[3.3, -.02, .01, .01], [3.7, -.02, .1, .1], [5.6, -.02, .1, .1], [5.8, -.02, .02, .02]], m * 5.25, 8); }
    h.wing('skin', [.7, -.08, -1.7, 7.6, .16], [5.2, -.02, 3.9, 1.5, .04]).wing('skin', [.5, .18, -5.3, 1.5, .07], [2.2, 0, -3.9, .6, .03]).wing('skin', [0, .6, 1.9, 4.4, .12], [0, 3.35, 5.3, 1.5, .04], false);
  }
  if (id === 'j20') {
    skin = paintHi('#4e565a', '#434b4f', '#14191d66', (g, p, s) => { g.fillStyle = '#3a4145'; g.fillRect(0, 0, 1024, p(-6.9)); starOn(g, p, s, 3.5, 3.5, .55, '#d9443a', null, null); });
    h.loft('skin', [[-8.6, -.06, .02, .02], [-8.1, -.05, .22, .15], [-6.9, 0, .48, .38, 1.9], [-5.3, .03, .7, .54, 2], [-3.6, .03, .95, .6, 2.3], [-1.8, 0, 1.45, .62, 2.9], [2, 0, 1.55, .6, 3.2], [5, .02, 1.3, .5, 3], [6.5, .04, 1.05, .46, 2.8]])
      .loft('skin', [[-2.8, .46, .4, .35], [-.8, .52, .55, .3], [3, .42, .5, .22], [5.8, .34, .22, .12]]).loft('glass', [[-6.4, .32, .03, .03], [-5.9, .42, .3, .25], [-5, .55, .45, .5], [-4, .6, .46, .56], [-2.9, .56, .4, .42], [-2, .5, .22, .2]]);
    for (const m of [-1, 1]) { h.loft('skin', [[-3.9, -.1, .36, .5, 4], [-2, -.08, .44, .54, 4], [0, -.05, .38, .44, 4]], m * 1.2).loft('hole', [[-3.6, -.1, .01, .01], [-3.95, -.1, .3, .42, 4]], m * 1.24).loft('metal', [[6.4, .04, .5, .48], [7.5, .04, .42, .42], [7.5, .04, .37, .37], [6.8, .04, .4, .4]], m * .58, 22); fl.push([m * .58, .04, 7.1, .36, 6.2]); }
    h.wing('skin', [1.2, .1, -4.3, 2, .08], [3.5, .32, -2.5, .9, .03]).wing('skin', [1.2, .02, -1.2, 7.2, .18], [5.5, -.02, 4.1, 1.4, .04]).wing('skin', [1.05, .3, 4.3, 2.4, .1], [1.95, 2.3, 5.8, 1.2, .04]).wing('skin', [1, -.35, 4.9, 1.6, .06], [1.5, -1.25, 5.7, .9, .03]);
  }
  if (id === 'spit') {
    skin = paintHi('#4d5636', '#6f5a3c', '#1a1f1566', (g, p, s) => { roundel(g, p, s, 4.1, -.5, .85, ['#22345e', '#22345e', '#b0303a']); });
    h.loft('skin', [[-5.2, -.05, .3, .32], [-4.5, -.02, .42, .5], [-3, .02, .5, .64, 2.3], [-1.5, .02, .54, .74, 2.2], [.5, .03, .5, .74], [2.6, .08, .34, .52], [5, .16, .16, .28], [6.1, .2, .03, .08]]).loft('metal', [[-6, -.05, .02, .02], [-5.75, -.05, .17, .17], [-5.2, -.05, .29, .31]])
      .loft('glass', [[-1.7, .66, .16, .05], [-1.25, .78, .3, .32], [-.4, .84, .33, .38], [.3, .8, .3, .32], [1.1, .66, .14, .1]]).loft('skin', [[.2, .68, .28, .3], [1.6, .55, .2, .24], [3, .4, .1, .12]])
      .wing('skin', [.4, -.42, -2.3, 3, .19], [2.6, -.26, -2.25, 2.85, .15]).wing('skin', [2.6, -.26, -2.25, 2.85, .15], [4.4, -.1, -2, 2.3, .1]).wing('skin', [4.4, -.1, -2, 2.3, .1], [5.5, 0, -1.6, 1.5, .06]).wing('skin', [5.5, 0, -1.6, 1.5, .06], [6.05, .05, -1, .45, .02])
      .wing('skin', [.1, .24, 3.9, 1.7, .08], [1.7, .24, 4.1, 1.3, .05]).wing('skin', [1.7, .24, 4.1, 1.3, .05], [2.3, .24, 4.6, .5, .02]).wing('skin', [0, .3, 3.9, 1.9, .08], [0, 1.45, 4.5, 1.25, .05], false).wing('skin', [0, 1.45, 4.5, 1.25, .05], [0, 1.9, 5, .5, .02], false);
    for (const m of [-1, 1]) { h.loft('dark', [[-3.1, -.28, .05, .05], [-2.1, -.28, .05, .05]], m * 2, 8).loft('skin', [[-.9, -.52, .01, .01], [-.8, -.52, .3, .16, 5], [.6, -.45, .26, .1, 4]], m * 1.8); for (let i = 0; i < 6; i++) h.loft('metal', [[-4.5 + i * .3, .2, .05, .05], [-4.3 + i * .3, .2, .06, .05]], m * (.47 + i * .012), 8); } prop = [-5.45, 1.75, 4];
  }
  return { h, skin, fl, prop, swing };
}
let roughT = null; function roughTex() { if (roughT) return roughT; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#8f8f8f'; g.fillRect(0, 0, n, n); for (let k = 0; k < 900; k++) { const v = 100 + rnd() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.22)`; g.fillRect(rnd() * n, rnd() * n, 3 + rnd() * 34, 3 + rnd() * 60); } roughT = new THREE.CanvasTexture(c); roughT.wrapS = roughT.wrapT = THREE.RepeatWrapping; roughT.flipY = false; return roughT; }
function makePlayer(k = 0, rival) {
  const { h, skin, fl, prop, swing } = hullOf(PLANES[k].id, rival);
  const mats = { skin: std({ map: skin, metalness: 0.28, roughness: 0.82, roughnessMap: roughTex(), bumpMap: skin, bumpScale: .012, envMapIntensity: 1.15 }), dark: std({ color: '#1b1f25', roughness: 0.6 }), metal: std({ color: '#6d6a68', metalness: 0.95, roughness: 0.35 }), glass: std({ color: '#1a1408', metalness: 0.9, roughness: 0.05, envMapIntensity: 1.6 }), white: std({ color: '#cfd5da', roughness: 0.4 }), hole: new THREE.MeshBasicMaterial({ color: '#050607' }) };
  gear(h, PLANES[k].id); const g = h.mesh(mats); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = !rival; } }); let sw = null; if (swing) { sw = []; for (const m of [1, -1]) { const q = new THREE.Group(), w = h.sw.mesh(mats); w.scale.x = m; w.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = !rival; if (m < 0) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } } }); q.add(w); q.position.set(m * swing[0], swing[1], swing[2]); q.sg = -m; g.add(q); sw.push(q); } }
  const flames = fl.map(([x, y, z, r, l]) => { const f = flame(r, l); f.position.set(x, y, z); g.add(f); return f; }); let spin = null;
  if (prop) { spin = new THREE.Group(); spin.position.z = prop[0]; const bm = std({ color: '#2b2622', roughness: .5 }); for (let i = 0; i < prop[2]; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, prop[1], .04), bm), a = new THREE.Group(); b.position.y = prop[1] / 2; b.rotation.y = .5; a.rotation.z = i / prop[2] * 6.283; a.add(b); spin.add(a); } const d = new THREE.Mesh(new THREE.CircleGeometry(prop[1], 40), new THREE.MeshBasicMaterial({ color: '#c8c2b4', transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false })); spin.add(d); spin.disc = d; g.add(spin); }
  // コックピット視点の内装
  const ck = new Hull(); const cm = { a: std({ color: '#15181c', roughness: 0.85, envMapIntensity: 0.35 }), b: std({ color: '#2a2f35', roughness: 0.6, envMapIntensity: 0.4 }) };
  ck.loft('a', [[-1.15, -.6, .50, .2, 4], [-.95, -.53, .56, .22, 3.5], [-.88, -.54, .57, .2, 3.5]], 0, 24).loft('a', [[-1.1, -.75, .18, .3, 5], [.5, -.7, .18, .25, 5]], -.68).loft('a', [[-1.1, -.75, .18, .3, 5], [.5, -.7, .18, .25, 5]], .68).loft('b', [[-1.02, -.3, .16, .05, 4], [-.9, -.3, .16, .05, 4]]);
  const cg = ck.mesh(cm); cg.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); const bow = new THREE.Mesh(new THREE.TorusGeometry(.8, .022, 8, 40, Math.PI), cm.a); bow.position.set(0, -.42, -.95); bow.rotation.x = -.42; bow.scale.y = 1.1; cg.add(bow);
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 384; { const c = pc.getContext('2d'); c.fillStyle = '#1a1e22'; c.fillRect(0, 0, 512, 384);
    for (const [x, k] of [[26, 0], [326, 1]]) { c.fillStyle = '#30363c'; c.fillRect(x - 8, 82, 176, 176); c.fillStyle = '#041410'; c.fillRect(x, 90, 160, 160); c.strokeStyle = '#4fd6a0'; c.lineWidth = 2; for (const r of [26, 50, 74]) { c.beginPath(); c.arc(x + 80, k ? 170 : 240, k ? r * .9 : r * 1.8, k ? 0 : 3.6, k ? 7 : 5.8); c.stroke(); } c.beginPath(); c.moveTo(x + 80, 100); c.lineTo(x + 80, 244); c.stroke(); }
    for (let i = 0; i < 3; i++) { const y = 118 + i * 66; c.fillStyle = '#0a0c0e'; c.beginPath(); c.arc(256, y, 28, 0, 7); c.fill(); c.strokeStyle = '#c9d2d8'; c.lineWidth = 2; c.stroke(); for (let a = 0; a < 10; a++) { const t = a * .63; c.beginPath(); c.moveTo(256 + Math.cos(t) * 21, y + Math.sin(t) * 21); c.lineTo(256 + Math.cos(t) * 26, y + Math.sin(t) * 26); c.stroke(); } c.strokeStyle = '#ffb060'; c.beginPath(); c.moveTo(256, y); c.lineTo(256 + Math.cos(i * 2 + 4) * 20, y + Math.sin(i * 2 + 4) * 20); c.stroke(); } }
  const pt = new THREE.CanvasTexture(pc); pt.encoding = THREE.sRGBEncoding; const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .84), new THREE.MeshBasicMaterial({ map: pt, fog: false })); panel.position.set(0, -.74, -.86); panel.rotation.x = -.2; cg.add(panel);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(.34, .3), new THREE.MeshBasicMaterial({ color: '#7fe0b0', transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide })); gl.position.set(0, -.1, -.98); gl.rotation.x = -.35; cg.add(gl);
  const root = new THREE.Group(); root.add(g, cg); cg.position.set(0, 1.02, -3.55); cg.visible = false; root.rotation.order = 'YXZ'; return { root, body: g, cockpit: cg, flames, spin, swing: sw, info: PLANES[k] };
}
// 翼の下のミサイル、レール、風防の枠、アンテナなど、形を細かくする部品
function gear(h, id) {
  const aam = (x, y, z, r = .09, l = 2.9) => { h.loft('white', [[z - .02, y, .01, .01], [z + .28, y, r * .8, r * .8], [z + .5, y, r, r], [z + l, y, r, r], [z + l + .01, y, .01, .01]], x, 10).loft('dark', [[z + .5, y, r * 1.05, r * 1.05], [z + .62, y, r * 1.05, r * 1.05]], x, 10); for (const [a, c] of [[z + .7, .3], [z + l - .55, .55]]) for (const q of [[1, 0], [-1, 0], [0, 1], [0, -1]]) h.wing('white', [x + q[0] * r * .6, y + q[1] * r * .6, a, c, .02], [x + q[0] * (r + .24), y + q[1] * (r + .24), a + c * .5, c * .5, .01], false); };
  const pylon = (x, y0, y1, z, c) => h.wing('skin', [x, y0, z, c, .07], [x, y1, z + .2, c * .85, .05], false);
    if (id === 'f2') { for (const m of [-1, 1]) { pylon(m * 2.5, 0, -.42, .5, 1.9); aam(m * 2.5, -.55, -.4, .11, 3.3); pylon(m * 3.9, 0, -.36, 1.2, 1.3); aam(m * 3.9, -.46, .2, .08, 2.7); } h.loft('dark', [[-3.52, .56, .435, .535], [-3.44, .565, .44, .54]]).loft('dark', [[-8.9, -.12, .015, .015], [-7.9, -.12, .03, .03]], 0, 6); for (let i = 0; i < 9; i++) h.loft('dark', [[7.35 + i * .07, .08, .628 - i * .014, .628 - i * .014], [7.37 + i * .07, .08, .628 - i * .014, .628 - i * .014]], 0, 26); }
  if (id === 'f15') { for (const m of [-1, 1]) { pylon(m * 3, .1, -.5, .2, 2.1); for (const s of [-1, 1]) aam(m * 3 + s * .3, -.38, 0, .08, 2.7); for (const z of [-2.2, 1.6]) aam(m * 1.78, -.6, z, .11, 3.2); } h.loft('dark', [[-3.84, .7, .47, .6], [-3.76, .7, .47, .6]]); }
  if (id === 'f35') { for (const m of [-1, 1]) { pylon(m * 3.5, 0, -.3, .7, 1.2); aam(m * 3.5, -.38, -.2, .08, 2.6); } for (let i = 0; i < 6; i++) h.loft('dark', [[6.5 + i * .14, .05, .65 - i * .022, .63 - i * .02], [6.53 + i * .14, .05, .65 - i * .022, .63 - i * .02]], 0, 26); }
  if (id === 'f14') { for (const m of [-1, 1]) { aam(m * 2.55, -.55, -2.2, .1, 3.3); aam(m * .45, -.55, -1.6, .15, 3.9); aam(m * .45, -.55, 2.4, .15, 3.6); } for (const z of [-5.7, -4.1]) h.loft('dark', [[z, .68, .45, .55], [z + .07, .68, .45, .55]]); }
  if (id === 'typhoon') { for (const m of [-1, 1]) { pylon(m * 2.1, -.1, -.5, 1.3, 2); aam(m * 2.1, -.62, .6, .11, 3.2); pylon(m * 3.6, -.05, -.4, 2.8, 1.3); aam(m * 3.6, -.5, 1.9, .08, 2.7); } h.loft('dark', [[-3.5, .62, .415, .555], [-3.43, .62, .415, .555]]); }
  if (id === 'spit') { h.loft('dark', [[1.3, .8, .02, .02], [1.35, 1.35, .012, .012]], 0, 6); for (const z of [-1.1, -.1]) h.loft('dark', [[z - .02, .82, .325, .375], [z + .02, .82, .325, .375]], 0, 18); }
  if (id === 'zero') { h.loft('dark', [[1.05, 1.1, .02, .02], [1.1, 1.6, .012, .012]], 0, 6).loft('skin', [[-2.6, -1.05, .03, .03], [-2.1, -1.06, .3, .28], [-.8, -1.04, .36, .34], [.7, -1, .2, .2], [1.3, -.96, .02, .02]], 0, 16); for (const z of [-1.5, -1, -.5, 0, .5, 1]) h.loft('dark', [[z - .02, .84, .355 - Math.abs(z) * .02, .385 - Math.max(0, z) * .09], [z + .02, .84, .355 - Math.abs(z) * .02, .385 - Math.max(0, z) * .09]], 0, 18); for (let i = 0; i < 7; i++) { const a = -2.6 + i * .87; h.loft('metal', [[-3.3, Math.sin(a) * .74, .05, .05], [-2.9, Math.sin(a) * .78, .06, .06]], Math.cos(a) * .72, 8); } }
  if (id === 'shinden') { for (const z of [-2.1, -1.6, -1.1, -.6]) h.loft('dark', [[z - .02, .75, .345, .385], [z + .02, .75, .345, .385]], 0, 18); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; h.loft('metal', [[3.6, .05 + Math.sin(a) * .72, .06, .06], [4.1, .05 + Math.sin(a) * .68, .06, .06]], Math.cos(a) * .66, 8); } }
}
let enemyParts = null;
function makeEnemy(heavy, ace, drone) { // 架空の敵機。小型機と大型機
  if (!enemyParts) {
    const t = paint('#4a4644', '#312e2e', '#0006', (g, p, s) => { g.fillStyle = '#b3541e'; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(p(m * 4.1), p(-1)); g.lineTo(p(m * 6), p(-1)); g.lineTo(p(m * 6), p(7)); g.lineTo(p(m * 4.7), p(7)); g.fill(); } });
    const mats = { skin: std({ map: t, roughness: 0.48 }), glass: std({ color: '#120a04', metalness: 0.9, roughness: 0.08 }), metal: std({ color: '#57524e', metalness: 0.9, roughness: 0.4 }), hole: new THREE.MeshBasicMaterial({ color: '#050505' }) };
    const a = new Hull(); a.loft('skin', [[-8, 0, .02, .02], [-7, 0, .28, .24], [-5.4, .02, .5, .5], [-3, .03, .8, .62, 2.6], [0, 0, 1.35, .58, 3], [3, 0, 1.5, .55, 3.2], [6.2, 0, 1.3, .48, 3]])
      .loft('glass', [[-5.6, .35, .03, .03], [-4.8, .45, .3, .3], [-3.6, .52, .36, .42], [-2.2, .52, .28, .28], [-1.2, .48, .05, .1]]).loft('metal', [[6, 0, .52, .5], [7.2, 0, .42, .42], [6.5, 0, .36, .36]], .68).loft('metal', [[6, 0, .52, .5], [7.2, 0, .42, .42], [6.5, 0, .36, .36]], -.68)
      .wing('skin', [.8, 0, -3, 8.6, .14], [5.3, 0, 3.6, 1.6, .04]).wing('skin', [.55, .2, -4.9, 1.7, .06], [2.4, .3, -3.6, .7, .03]).wing('skin', [1.25, .35, 2.8, 3.5, .08], [2.1, 2.7, 5.2, 1.6, .04]);
    const b = new Hull(); b.loft('skin', [[-7.5, 0, .05, .05], [-6.5, 0, .7, .45, 2.5], [-3.5, .05, 1.35, .85, 2.6], [1, .05, 1.6, .95, 2.6], [5, .1, 1.1, .7, 2.4], [7.8, .2, .3, .3]]).loft('glass', [[-6.7, .3, .1, .05], [-6, .42, .5, .3], [-5, .6, .6, .35], [-4.2, .7, .3, .15]])
      .wing('skin', [1, .4, -3, 5.6, .3], [7.9, .55, 1.6, 2, .08]).wing('skin', [.4, .4, 4.8, 2.8, .1], [3.4, .6, 6.4, 1.3, .05]).wing('skin', [0, .5, 3.8, 3.8, .14], [0, 3.6, 6.2, 1.8, .06], false);
    for (const x of [-4.3, -2.7, 2.7, 4.3]) b.loft('skin', [[-2.6, -.15, .4, .42], [-1, -.15, .48, .5], [1.8, -.15, .4, .4]], x, 14).loft('hole', [[-2.6, -.15, .01, .01], [-2.62, -.15, .34, .36]], x, 14);
    b.loft('metal', [[-1.2, -1.1, .1, .1], [-.9, -1.15, .5, .35], [0, -1.15, .5, .35], [.3, -1.1, .1, .1]]);
    const red = paint('#8c2026', '#5b1318', '#0007', (g, p, s) => { g.fillStyle = '#e8e2d4'; for (const m of [-1, 1]) g.fillRect(p(m * 4.4) - 10, 0, 20, 1024); }); enemyParts = [a.mesh(mats), b.mesh(mats), a.mesh(Object.assign({}, mats, { skin: std({ map: red, roughness: 0.45 }) }))];
  }
  const g = new THREE.Group(), m = enemyParts[ace ? 2 : heavy ? 1 : 0].clone(); g.add(m); for (const x of heavy ? [-4.3, -2.7, 2.7, 4.3] : [-.68, .68]) { const f = flame(.34, heavy ? 2.6 : 4.2); f.position.set(x, heavy ? -.15 : 0, heavy ? 1.6 : 6.8); g.add(f); }
  g.rotation.order = 'YXZ'; g.scale.setScalar(heavy ? 3.1 : drone ? 1.25 : 2.3); return g;
}
