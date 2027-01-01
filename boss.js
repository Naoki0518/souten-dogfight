// ボス3種。弱点（赤く光る部分）をすべて壊すと、中心の弱点が現れる
const BOSSES = {
  goliath: { name: '巨大爆撃機 ゴライアス', k: 0, S: 13, core: [0, -.9, 1.2], parts: [[-5.6, -.35, 2.1], [-3.2, -.45, 1.6], [3.2, -.45, 1.6], [5.6, -.35, 2.1]], shots: ['burst', 'ring'] },
  tanks: { name: '重戦車隊 アイアンホーン', ground: 1, shots: ['cannon', 'cannon', 'flak'] },
  squad: { name: '精鋭編隊 ブラックスワン', shots: ['volley', 'burst', 'volley', 'fan'] },
  carrier: { name: '空母 レヴィアタン', ground: 1, shots: ['flak', 'cannon', 'homing', 'spray'] },
  base: { name: '敵基地 グレイフォート', ground: 1, shots: ['homing', 'spray', 'flak', 'cannon'] },
  nemesis: { name: '黒い翼 ネメシス', k: 2, S: 13, core: [0, .2, 4], parts: [[-6.6, 0, 3.4], [-2.6, .4, 3.8], [2.6, .4, 3.8], [6.6, 0, 3.4]], shots: ['spiral', 'ring', 'homing', 'cross'] },
  titan: { name: '空中要塞 タイタン', k: 1, S: 14, core: [0, 1.5, 3], parts: [[-3.4, 1, 4.2], [3.4, 1, 4.2], [-3.4, -1.2, 1], [3.4, -1.2, 1], [0, -1.3, 4.4]], shots: ['wall', 'spiral', 'cross', 'homing', 'burst'] },
  missile: { name: '巨大ミサイル 天雷', k: 3, S: 12, core: [0, 0, 6.4], parts: [[-1.9, 0, 5.4], [1.9, 0, 5.4], [0, 1.9, 5.4], [0, -1.9, 5.4]], shots: ['homing', 'ring', 'fan', 'homing', 'wall'], limit: 75 },
  rival: { name: 'ライバル機 クリムゾン', shots: [] },
  orochi: { name: '空中戦艦 オロチ', k: 4, S: 19, core: [0, 2.1, 4.2], parts: [[-5.4, .1, 3.6], [5.4, .1, 3.6], [-2.6, .9, 5.6], [2.6, .9, 5.6], [-3.6, -1, 1.6], [3.6, -1, 1.6], [0, -1.4, 5.4]], shots: ['laser', 'spiral', 'homing', 'wall', 'laser', 'cross', 'fan'], want: 800 },
};
const bossCache = [];
function makeBossBody(type) {
  const d = BOSSES[type], k = d.k;
  if (!bossCache[k]) {
    const cols = [['#5c5a52', '#47463f'], ['#6b5647', '#4e3e34'], ['#1d1f26', '#14161b'], ['#8b8f91', '#7b7f82'], ['#3c3238', '#2a2328']][k], trim = ['#a5521f', '#c08a2a', '#7a1020', '#c02a1c', '#b8862b'][k];
    const t = paint(...cols, '#000a', (g, p, s) => { g.strokeStyle = '#0007'; g.lineWidth = 1; for (let y = 0; y < 1024; y += 19) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? '#0003' : '#ffffff12'; g.fillRect(Math.floor(rnd() * 80) * 13, Math.floor(rnd() * 54) * 19, 13 * (1 + Math.floor(rnd() * 3)), 19); } g.fillStyle = trim; for (const m of [-1, 1]) g.fillRect(p(m * 6.9) - 8, 0, 18, 1024); g.fillRect(p(-.25), 0, s * .5, 1024); });
    const M = { skin: std({ map: t, roughness: .55, metalness: .3 }), dark: std({ color: '#15171b', roughness: .7 }), metal: std({ color: '#5a5550', metalness: .9, roughness: .4 }), lamp: new THREE.MeshBasicMaterial({ color: C('#ffd08a').multiplyScalar(3) }), red: new THREE.MeshBasicMaterial({ color: C('#ff2a1c').multiplyScalar(4) }) }, h = new Hull();
    const pod = (x, y, z, r = .5, l = 3) => h.loft('skin', [[z - l * .7, y, r * .8, r * .8], [z - l * .4, y, r, r], [z, y, r * .95, r * .95]], x, 16).loft('dark', [[z - l * .7, y, .01, .01], [z - l * .72, y, r * .7, r * .7]], x, 16).loft('metal', [[z - .1, y, r * .95, r * .95], [z + .5, y, r * .75, r * .75], [z + .1, y, r * .6, r * .6]], x, 16);
    if (k === 0) { h.loft('skin', [[-7.5, 0, .05, .05], [-6.8, 0, .7, .5], [-4.5, .05, 1.3, .95, 2.4], [0, .05, 1.5, 1.05, 2.5], [4, .15, 1.1, .8], [7.6, .4, .3, .3]]).wing('skin', [1, .2, -3.4, 6, .42], [8, .5, 1.4, 2.2, .1]).wing('skin', [.3, .5, 4.9, 2.8, .12], [3.6, .7, 6.4, 1.3, .05]).wing('skin', [2.6, .6, 4.9, 2.4, .1], [3, 2.7, 6.2, 1.3, .05]); for (const x of [-5.6, -3.2, 3.2, 5.6]) pod(x, -.35, 1.6, .55, 4);
      h.loft('dark', [[-6.9, .28, .1, .05], [-6.3, .5, .5, .22, 3], [-5.6, .75, .6, .25, 3], [-5, .9, .3, .1]]); for (let z = -4; z < 4; z += .55) for (const x of [-1.42, 1.42]) h.loft('lamp', [[z, .25, .06, .07], [z + .2, .25, .06, .07]], x, 6); }
    if (k === 1) { for (const x of [-3.4, 3.4]) { h.loft('skin', [[-7, 0, .1, .1], [-6.3, 0, .8, .7, 3], [-3, 0, 1.05, 1, 3.5], [3.6, 0, 1.05, 1, 3.5], [5.2, 0, .7, .7, 3]], x); pod(x - .5, .1, 5.2, .42, 2); pod(x + .5, .1, 5.2, .42, 2); h.loft('skin', [[2.6, 1, .5, .5, 3], [4, 1, .5, .4, 3]], x); }
      h.loft('skin', [[-4.6, .1, .8, .35, 4], [-3.6, .1, 2.6, .8, 5], [3.4, .1, 2.6, .8, 5], [4.4, .1, 2.2, .4, 5]]).loft('skin', [[-1.5, 1.1, .5, .3, 4], [-.8, 1.4, .9, .8, 4], [1.6, 1.4, .9, .8, 4], [2.6, 1.2, .7, .5, 4]]).loft('dark', [[-1.3, 1.75, .7, .16, 4], [-.7, 1.8, .95, .18, 4], [.4, 1.8, .95, .18, 4]]).wing('skin', [4.2, 0, -2, 4.6, .3], [8.2, -.5, .8, 2.4, .1]).wing('skin', [3.4, .8, 2.8, 2.8, .14], [3.9, 3.4, 4.6, 1.4, .06]);
      for (let z = -3.2; z < 3.2; z += .7) for (const x of [-4.47, 4.47, -2.33, 2.33]) h.loft('lamp', [[z, .3, .05, .08], [z + .3, .3, .05, .08]], x, 6); }
    if (k === 2) { h.loft('skin', [[-8, 0, .05, .03], [-6, .05, .7, .35, 2.4], [-2, .1, 1.6, .7, 2.6], [2.5, .1, 2, .65, 3], [5, 0, 1.4, .3, 3]]).wing('skin', [.8, .05, -5, 9.6, .5], [8, -.1, 1.8, 3, .07]).wing('skin', [7.8, -.1, 1.8, 3, .08], [8.6, 1.6, 3.8, 1.8, .04]).wing('skin', [2, .4, 2, 3.6, .12], [3.1, 2.6, 4.6, 1.6, .05]).loft('dark', [[-5.8, .3, .05, .04], [-5, .42, .32, .2], [-3.6, .62, .4, .24], [-2.4, .75, .2, .1]]);
      for (const x of [-2.6, 2.6]) pod(x, .1, 4.4, .48, 3); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) h.loft('red', [[-3.6 + i * .72, .34 - i * .03, .05, .02], [-3.1 + i * .72, .33 - i * .03, .05, .02]], s * (1.5 + i * .62), 6); }
    if (k === 3) { h.loft('skin', [[-8.4, 0, .02, .02], [-7.8, 0, .4, .4], [-6.6, 0, .85, .85], [-5, 0, 1.15, 1.15], [5, 0, 1.15, 1.15], [6, 0, .95, .95]]).loft('metal', [[6, 0, .95, .95], [7, 0, 1.1, 1.1], [6.3, 0, .8, .8]]); for (const z of [-4.6, -1.5, 1.8]) h.loft('red', [[z, 0, 1.18, 1.18], [z + .16, 0, 1.18, 1.18]]); for (const [x, y] of [[-1.9, 0], [1.9, 0], [0, 1.9], [0, -1.9]]) h.loft('skin', [[.6, y, .05, .05], [1.8, y, .52, .52], [5.2, y, .55, .55]], x, 16).loft('metal', [[5.1, y, .5, .5], [5.8, y, .6, .6], [5.3, y, .4, .4]], x, 16);
      h.wing('skin', [1, 0, -3.4, 2.6, .1], [3.2, 0, -1.8, 1.1, .04]).wing('skin', [0, 1, -3.4, 2.6, .1], [0, 3.2, -1.8, 1.1, .04], false).wing('skin', [0, -1, -3.4, 2.6, .1], [0, -3.2, -1.8, 1.1, .04], false).wing('skin', [2.2, 0, 3.4, 2.4, .1], [4, 0, 4.8, 1.2, .04]); }
    if (k === 4) { h.loft('skin', [[-9, -.3, .1, .1], [-8, -.2, .8, .7, 3], [-5, 0, 1.7, 1.1, 3.4], [2, 0, 2.2, 1.3, 3.6], [5.6, 0, 1.9, 1.1, 3.4], [6.6, .1, 1.2, .8, 3]]).loft('dark', [[-8.2, -.8, .3, .2, 4], [-5, -1.25, 1, .2, 4], [4, -1.4, 1.2, .2, 4]]).loft('skin', [[.8, 1.2, .6, .3, 4], [1.6, 1.9, 1, .9, 4], [3.6, 2, 1, .95, 4], [4.4, 1.6, .7, .5, 4]]).loft('lamp', [[1.5, 2.35, .85, .09, 5], [1.42, 2.35, .85, .09, 5]]).loft('skin', [[2.2, 2.9, .35, .3, 4], [3.2, 3.3, .3, .7, 4]])
        .wing('skin', [1.8, 0, -3.6, 8.4, .5], [6.6, .2, 1.6, 3.2, .14]).wing('skin', [6.5, -.3, 1.2, 3.8, .16], [6.9, 2.3, 3, 1.7, .06]).wing('skin', [1.4, .4, -6.4, 2, .14], [3.6, .3, -5, 1, .05]);
      for (const x of [-5.4, 5.4]) pod(x, .1, 3.4, .7, 5); for (const x of [-2.6, 2.6]) { pod(x, .9, 5.4, .6, 5); pod(x * 1.4, -1, 1.4, .45, 3); } for (const [x, z, y] of [[0, -4, 1.25], [0, -1.6, 1.45], [-1.5, 3, 1.35], [1.5, 3, 1.35]]) { h.loft('dark', [[z - .5, y, .4, .2, 4], [z + .5, y, .45, .28, 4]], x, 12); for (const d of [-.16, .16]) h.loft('metal', [[z - 1.8, y + .05, .05, .05], [z - .4, y + .05, .07, .07]], x + d, 8); }
      for (let z = -6; z < 5; z += .5) for (const s of [-1, 1]) h.loft('lamp', [[z, .35, .04, .06], [z + .16, .35, .04, .06]], s * (z < -4 ? 1.5 : 2.08), 6); }
    bossCache[k] = h.mesh(M);
  }
  const g = new THREE.Group(), S = d.S; g.add(bossCache[k].clone()); g.scale.setScalar(S); g.rotation.order = 'YXZ';
  const mk = (p, r) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), new THREE.MeshBasicMaterial({ color: '#f00' })); m.position.set(...p); g.add(m); return m; };
  const fl = [d.parts, [[-3.9, .1, 5.4], [-2.9, .1, 5.4], [2.9, .1, 5.4], [3.9, .1, 5.4]], [[-2.6, .1, 4.4], [2.6, .1, 4.4]], [[0, 0, 6.6], ...d.parts], d.parts.slice(0, 4)][k];
  for (const [x, y, z] of fl) { const f = flame(k === 3 && !x && !y ? .95 : .45, k === 3 ? 6 : 3.4); f.position.set(x, y, z + .2); g.add(f); }
  return { g, parts: d.parts.map(p => mk(p, .52)), core: mk(d.core, .85) };
}

// ---- 地上・海上の標的。1単位＝1メートル ----
let gm = null; const gmats = () => gm || (gm = { hull: std({ map: paint('#6d7478', '#646b6f', '#0006'), roughness: .7, metalness: .2 }), arm: std({ map: paint('#4d5138', '#3d412d', '#0008'), roughness: .8, metalness: .15 }), conc: std({ color: '#8b8a84', roughness: .95, metalness: 0 }), dark: std({ color: '#1c1e21', roughness: .7 }), deck: std({ color: '#3b4044', roughness: .9, metalness: 0 }), line: std({ color: '#d8d4c4', roughness: .9, metalness: 0 }), red: new THREE.MeshBasicMaterial({ color: C('#ff2a1c').multiplyScalar(4) }), lamp: new THREE.MeshBasicMaterial({ color: C('#ffd08a').multiplyScalar(3) }) });
Hull.prototype.box = function (m, x, y, z, w, h, d) { return this.loft(m, [[z - d / 2, y + h / 2, .01, .01, 30], [z - d / 2, y + h / 2, w / 2, h / 2, 30], [z + d / 2, y + h / 2, w / 2, h / 2, 30], [z + d / 2, y + h / 2, .01, .01, 30]], x, 16); };
function turret(s = 1, two = 1) { const h = new Hull(); h.loft('arm', [[-4 * s, 3 * s, 2 * s, 1.2 * s, 5], [-2 * s, 3.2 * s, 3 * s, 2 * s, 5], [3 * s, 3.2 * s, 3 * s, 2 * s, 5], [4 * s, 3 * s, 2.4 * s, 1.4 * s, 5]]); for (const x of two ? [-.9, .9] : [0]) h.loft('dark', [[-13 * s, 5.2 * s, .32 * s, .32 * s], [-3 * s, 3.8 * s, .45 * s, .45 * s]], x * s, 10); const g = h.mesh(gmats()); return g; }
function makeTank(big) { const h = new Hull(), g = new THREE.Group(); h.loft('arm', [[-9, 4, 4.4, 1, 6], [-7, 3.8, 5.4, 1.9, 6], [7, 3.8, 5.4, 1.9, 6], [8.6, 4, 5, 1.4, 6]]); for (const x of [-5.4, 5.4]) h.loft('dark', [[-8.6, 2.4, 1.3, .8, 3], [-6.6, 2, 1.4, 2, 3], [6.6, 2, 1.4, 2, 3], [8.4, 2.4, 1.3, .8, 3]], x); g.add(h.mesh(gmats())); const t = turret(big ? 1.35 : 1, big); t.position.y = big ? 1.6 : 2.6; g.add(t); g.turret = t; g.scale.setScalar(big ? 2.6 : 1.7); return g; }
function makeCarrier() {
  const h = new Hull(); h.loft('hull', [[-165, 12, 1, 9, 3], [-150, 9, 10, 12, 3], [-110, 7, 17, 14, 4], [120, 7, 18, 14, 5], [150, 8, 16, 12, 5]]).box('deck', 0, 21, 0, 62, 3, 318).box('deck', -30, 20.5, 25, 26, 3, 170); for (let z = -145; z < 145; z += 18) h.box('line', 4, 24, z, .9, .15, 9); h.box('line', -16, 24, 0, .7, .15, 290).box('line', 24, 24, -20, .7, .15, 230);
  h.box('hull', 25, 24, 20, 12, 16, 46).box('hull', 25, 40, 16, 10, 9, 28).box('dark', 25, 42, 15, 11, 2.4, 29).box('hull', 25, 49, 20, 4, 16, 6).box('dark', 25, 62, 20, 14, 1.2, 1.2); const g = new THREE.Group(); g.add(h.mesh(gmats()));
  for (const [x, z] of [[-12, 120], [-20, 104], [10, 128], [-22, 80], [8, 100]]) { const p = makeEnemy(false).children[0].clone(); p.scale.setScalar(1.3); p.position.set(x, 26, z); p.rotation.y = .4; g.add(p); }
  return g;
}
function baseBlock(k) { const h = new Hull(); 
  if (k === 'hangar') h.loft('hull', [[-26, 0, .1, .1, 2.6], [-26, 0, 20, 17, 2.6], [26, 0, 20, 17, 2.6], [26, 0, .1, .1, 2.6]]).box('dark', 0, 0, -26.2, 26, 12, .6);
  if (k === 'tank') for (const [x, z] of [[-11, 0], [11, 0], [0, 19]]) { h.box('conc', x, -8, z, 18, 9, 18); for (let i = 0; i < 1; i++) { const g = new THREE.CylinderGeometry(8.5, 8.5, 14, 24).translate(x, 8, z); h.add('line', [...g.attributes.position.array], [...g.index.array]); } }
  if (k === 'radar') h.box('conc', 0, -8, 0, 12, 24, 12).loft('line', [[-9, 23, .1, .1], [-7.8, 23, 4.5, 4.5], [-4.5, 23, 7.8, 7.8], [0, 23, 9, 9], [4.5, 23, 7.8, 7.8], [7.8, 23, 4.5, 4.5], [9, 23, .1, .1]]);
  if (k === 'launcher') { h.box('conc', 0, -8, 0, 20, 10, 20); for (const x of [-4, 0, 4]) h.loft('line', [[-9, 11, .1, .1], [-7, 10, 1.3, 1.3], [7, 4, 1.4, 1.4]], x, 12); }
  if (k === 'pad') h.box('conc', 0, -8, 0, 18, 10, 18);
  if (k === 'bunker') h.box('conc', 0, -10, 0, 58, 22, 44).box('conc', 0, 12, 0, 40, 10, 30).box('dark', 0, 15, -15.2, 32, 3, .6).box('hull', 0, 22, 4, 5, 26, 5).box('red', 0, 48, 4, 1.6, 1.6, 1.6).box('lamp', 0, 6, -22.3, 36, 1.2, .5);
  const g = new THREE.Group(); g.add(h.mesh(gmats())); if (k === 'pad') { const t = turret(1.6); t.position.y = 1; g.add(t); g.turret = t; } return g; }
