// 友達とのネット対戦（1対1、先に3回撃墜で勝ち）。2台の端末を直接つなぎ、自分の機体の位置は自分の端末が決める
const VS_WIN = 3, NET_HOME = 'https://naoki0518.github.io/souten-dogfight/', Q = new URLSearchParams(location.search);
const NET_OK = /github\.io$|^localhost$|^127\.|^game\.test$/.test(location.hostname), ID = 'souten-dogfight-v1-';
let VS = null, invited = /^\d{5}$/.test(Q.get('room') || '') ? Q.get('room') : '', vStage = store.get('vstage', 0) | 0;

// ---- 通信 ----
function loadPeer() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'; s.onload = ok; s.onerror = () => no(Error('load')); document.head.append(s); }); }
// on = { ready(), open(), msg(data), close(), err(種類) } を受け取り、{ send, end } を返す
function netLocal(code, host, on) { // 確認用：同じブラウザの2つのタブをつなぐ
  const c = new BroadcastChannel('souten' + code); let up = false; c.onmessage = e => { const d = e.data; if (d.to === (host ? 'h' : 'g')) { if (!up) { up = true; if (host) c.postMessage({ to: 'g', hi: 1 }); on.open(); } if (d.m) on.msg(d.m); if (d.bye) on.close(); } }; setTimeout(() => { on.ready(); if (!host) c.postMessage({ to: 'h', hi: 1 }); }, 50); return { send: m => c.postMessage({ to: host ? 'g' : 'h', m }), end() { c.postMessage({ to: host ? 'g' : 'h', bye: 1 }); c.close(); } };
}
function netPeer(code, host, on) {
  let peer, conn, dead = false; const opt = Q.get('sig') && NET_OK && !/github/.test(location.hostname) ? { host: 'localhost', port: +Q.get('sig'), path: '/', secure: false } : {};
  const take = c => { conn = c; let up = false; c.on('open', () => { up = true; on.open(); }); c.on('data', d => { if (up) on.msg(d); }); c.on('close', () => { if (!dead && up) on.close(); }); c.on('error', () => { if (!dead) on.err('conn'); }); };
  loadPeer().then(() => { if (dead) return; peer = host ? new Peer(ID + code, opt) : new Peer(opt);
    peer.on('open', () => { on.ready(); if (!host) take(peer.connect(ID + code, { serialization: 'json', reliable: false })); });
    peer.on('connection', c => { if (conn && conn.open) { c.on('open', () => { c.send({ full: 1 }); setTimeout(() => c.close(), 500); }); return; } take(c); });
    peer.on('disconnected', () => { if (!dead && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 1500); });
    peer.on('error', e => { if (!dead) on.err(e.type); }); }).catch(() => { if (!dead) on.err('load'); });
  return { send: m => { if (conn && conn.open) conn.send(m); }, end() { dead = true; try { if (conn) conn.close(); if (peer) peer.destroy(); } catch (e) {} } };
}

// ---- ロビー ----
const vsText = (a, b = '') => { $('vsA').textContent = a; $('vsB').textContent = b; };
// 機体選びの欄を、いま開いている画面へ移す
const pickTo = id => { const e = $('pick'); id ? $(id).append(e) : $('load').before(e); };
function vsOpen() { if (!NET_OK) { window.open(NET_HOME, '_blank', 'noopener'); return; } Snd.on(); $('menu').hidden = true; $('vs').hidden = false; pickTo('vsPick'); vsLobby('idle'); if (invited) { $('vsNum').value = invited; vsText('対戦に参加', '使う機体を選んで「参加する」を押してください。'); $('vsNew').hidden = true; } }
function vsLobby(m) { $('vsNew').hidden = $('vsIn').hidden = m !== 'idle'; $('vsWait').hidden = m !== 'wait'; if (m === 'idle') vsText('友達と対戦', '使う機体を選んでください。1対1で、先に3回撃ち落とした人の勝ちです。山や海に落ちても1回と数えます。'); $('bVsStage').textContent = `舞台：${STAGES[vStage].name}`; }
function vsBegin(code, host) {
  vsEnd(); const v = VS = { code, host, ph: 'wait', deaths: 0, D: 0, M: 0, seq: 0, tt: 0, op: null, got: 0, safe: 0, lock: 0, mcd: 6, rtt: 80 };
  const on = { ready() { if (VS !== v) return; if (host) { $('vsCode').textContent = code; vsLobby('wait'); vsText('相手を待っています', 'このリンクか合言葉を友達に送ってください。つながると、すぐに始まります。'); } else v.to = setTimeout(() => { if (VS === v && v.ph === 'wait') vsFail('つながりませんでした。合言葉を確かめるか、片方がWi-Fiかモバイル通信に切り替えて、もう一度試してください。'); }, 20000); },
    open() { if (VS === v) v.tx.send({ hi: 1, plane }); },
    msg(d) { if (VS === v) vsMsg(d); }, close() { if (VS === v) vsLost('相手が対戦をやめました'); },
    err(t) { if (VS !== v) return; if (t === 'unavailable-id' && host) return vsHost(); if (v.ph !== 'wait') return; vsFail(t === 'peer-unavailable' ? '部屋が見つかりません。合言葉を確かめて、相手が待っている画面のままかを聞いてください。' : '通信を始められませんでした。電波を確かめて、もう一度試してください。'); } };
  v.tx = (Q.get('net') === 'local' && NET_OK ? netLocal : netPeer)(code, host, on);
}
function vsHost() { vsText('部屋を作っています'); $('vsNew').hidden = $('vsIn').hidden = true; vsBegin(String(10000 + Math.floor(Math.random() * 90000)), true); }
function vsJoin(code) { if (!/^\d{5}$/.test(code)) { vsText('友達と対戦', '合言葉は5けたの数字です。'); return; } $('vsNew').hidden = $('vsIn').hidden = true; vsText('相手につないでいます', `合言葉 ${code}`); vsBegin(code, false); }
function vsFail(t) { vsEnd(); invited = ''; vsLobby('idle'); vsText('友達と対戦', t); }
function vsEnd() { if (VS) { clearTimeout(VS.to); try { VS.tx.end(); } catch (e) {} if (VS.op) { scene.remove(VS.op.m); foes = foes.filter(f => f !== VS.op); } VS = null; } }
function vsQuit() { vsEnd(); pickTo(); $('vs').hidden = $('vsend').hidden = $('pause').hidden = true; toMenu(); }
function vsLost(t) { const v = VS; if (v.ph === 'wait') return vsFail(t); vsResult('対戦終了', t, false); vsEnd(); }

// ---- 対戦の進行 ----
function vsMsg(d) {
  const v = VS; if (!d || typeof d !== 'object') return; v.got = 0;
  if (Array.isArray(d)) { if (d.length >= 19 && d.every(Number.isFinite)) vsState(d); return; }
  if (d.full) return vsFail('この部屋は、もう2人で対戦中です。');
  if (d.hi) { v.opPlane = clamp(d.plane | 0, 0, PLANES.length - 1); if (v.host && v.ph === 'wait') vsGo(); return; }
  if (d.rdy) { v.opRdy = 1; if (Number.isInteger(d.plane)) v.opPlane = clamp(d.plane, 0, PLANES.length - 1); $('vsEnd2').textContent = '相手がもう一度対戦したいそうです。'; if (v.host && v.rdy) vsGo(); return; }
  if (d.go && !v.host && Number.isInteger(d.stage) && STAGES[d.stage] && Array.isArray(d.at) && d.at.length === 4 && d.at.every(Number.isFinite)) { v.opPlane = clamp(d.plane | 0, 0, PLANES.length - 1); const [x, y, z, a] = d.at; vsStart(d.stage, [x - Math.sin(a) * 2800, y, z - Math.cos(a) * 2800, wrapA(a + Math.PI)], d.g); }
}
function vsGo() { const v = VS; v.game = (v.game || 0) + 1; world.set(vStage); const at = vsSpot(vStage); v.tx.send({ go: 1, stage: vStage, at, plane, g: v.game }); vsStart(vStage, at, v.game); }
// 向かい合う2機の間に山やビルがない場所を選ぶ
function vsSpot(k) { const a = STAGES[k].alt, T = STAGES[k].tile; let b = null, bs = 1e9; for (let i = 0; i < 90 && bs > 0; i++) { const x = Math.random() * T, z = Math.random() * T, y = Math.random() * 6.28; let h = 0; for (let d = -900; d <= 3700; d += 140) h = Math.max(h, world.ground(x - Math.sin(y) * d, z - Math.cos(y) * d) + 150 - a); if (h < bs) { bs = h; b = [x, a + h, z, y]; } } return b; }
function vsPlace([x, y, z, a]) { P.pos.set(x, y, z); P.yaw = P.cy = a; P.pitch = P.roll = P.cp = P.cr = P.om = P.warn = P.dead = 0; P.hp = P.max; P.inv = 3; P.ab = 1; P.abLock = P.boost = 0; P.v0 = P.spd = baseSpeed() * P.info.spd; trail.clear(); for (const m of [...msls, ...pmsls]) scene.remove(m.m); msls = []; pmsls = []; VS.safe = 3; VS.lock = 0; stick = null; }
function vsStart(k, at, g) {
  const v = VS; clearTimeout(v.to); if (v.op) scene.remove(v.op.m); v.game = g; v.ph = 'play'; v.deaths = v.D = v.M = v.seen = v.seenM = v.opD = 0; v.rdy = v.opRdy = 0; v.mcd = 6; v.ms = 0; v.res = 0; v.last = -1;
  $('vs').hidden = $('vsend').hidden = true; start(k); vsPlace(at); Music.play('ace');
  const q = makePlayer(v.opPlane), op = v.op = { net: 1, m: q.root, pl: q, pos: new V3(), vel: new V3(), raw: null, yaw: 0, pitch: 0, roll: 0, spd: 200, hp: 1e9, hit: 0, snd: 1.5, st: 'attack', r: 15, age: 0, up: 0 }; q.root.traverse(o => o.castShadow = o.receiveShadow = false); q.root.scale.setScalar(1.9); q.root.visible = false; op.pos.set(0, -9999, 0); scene.add(q.root);
  say('対戦開始', `${STAGES[k].name}　先に${VS_WIN}回撃ち落とした人の勝ち`, 2.8);
}
function vsSend() { const v = VS, T = world.st.tile, m = a => ((a % T) + T) % T, n = (x, k = 100) => Math.round(x * k) / k, now = Math.round(performance.now()); v.tx.send([v.game, ++v.seq, n(m(P.pos.x)), n(P.pos.y), n(m(P.pos.z)), n(P.yaw, 1000), n(P.pitch, 1000), n(P.roll, 1000), n(P.spd), n(P.om || 0, 1000), n(P.boost), P.tgt && state === 'play' ? 1 : 0, Math.ceil(P.hp), v.deaths, n(v.D), v.M, (state === 'play' ? 1 : 0) + (v.safe > 0 ? 2 : 0), now, v.opNow ? v.opNow + Math.round(performance.now() - v.opAt) : 0]); }
function vsState(d) {
  const v = VS, o = v.op; if (v.ph !== 'play' || !o || d[0] !== v.game) return; if (d[1] <= v.last) return; v.last = d[1]; v.opNow = d[17]; v.opAt = performance.now(); if (d[18]) v.rtt += (clamp(performance.now() - d[18], 5, 900) - v.rtt) * .15;
  const first = !o.raw; o.raw = [d[2], d[3], d[4]]; o.age = -v.rtt / 2000; o.ty = d[5]; o.tp = d[6]; o.tr = d[7]; o.spd = clamp(d[8], 0, 900); o.om = d[9]; o.boost = d[10]; o.fire = d[11]; o.life = d[12]; const alive = d[16] & 1; o.safe = d[16] & 2;
  if (alive && (!o.up || first)) { o.up = 1; o.snap = 1; o.yaw = o.ty; o.pitch = o.tp; o.roll = o.tr; if (!foes.includes(o)) foes.push(o); } if (!alive && o.up) { o.up = 0; foes = foes.filter(f => f !== o); o.m.visible = false; }
  if (d[13] > v.opD) { v.opD = d[13]; boom(o.pos, 2.2, o.vel); Snd.boom(o.pos, 1.8); pops.push({ hud: 1, t: -1.2, s: '撃墜！', c: '#ffe9a8' }); if (v.opD >= VS_WIN) vsResult(v.deaths >= VS_WIN ? '引き分け' : '勝ち！', '', true); else say(`${v.opD} - ${v.deaths}`, '撃墜。相手が戻ってくる', 2); }
  if (d[14] > v.seen) { const h = d[14] - v.seen; v.seen = d[14]; if (v.safe <= 0 && state === 'play') vsHit(h); }
  if (d[15] > v.seenM) { v.seenM = d[15]; if (state === 'play') homing(o.pos, dirOf(o.yaw, o.pitch)); }
}
function vsHit(h) { P.hp -= Math.min(h, 60); P.shake = Math.max(P.shake, .5); $('red').style.opacity = Math.min(.8, +$('red').style.opacity + .25); Snd.hit(900, .2, .6); add(v1.copy(P.pos), { x: P.pos.x + R(4, -4), y: P.pos.y + R(2, -2), z: P.pos.z + R(4, -4), s: 2, g: 20, life: .15, c: [6, 4, 1.8], add: 1, vx: -Math.sin(P.yaw) * P.spd, vz: -Math.cos(P.yaw) * P.spd }); if (P.hp <= 0) { P.hp = 0; over('撃墜された'); } }
// 自分が落ちたとき。3秒後に、相手から離れた場所で復活する
function vsDown(why) {
  const v = VS; state = 'over'; P.dead = .01; v.deaths++; v.back = 3; boom(P.pos, 2.2); Snd.boom(null, 1.8); pl.root.visible = false; stick = null; abHold = 0; vsSend();
  if (v.deaths >= VS_WIN) { v.res = 1; setTimeout(() => { if (VS === v && v.ph === 'play') vsResult(v.opD >= VS_WIN ? '引き分け' : '負け', '', true); }, 1500); } else say(`${v.opD} - ${v.deaths}`, `${why.replace(/ました$/, 'た')}。まもなく復活`, 2.6);
}
function vsBack() { const o = VS.op, k = o.raw ? o.pos : P.pos; let b = null, bs = 1e9; for (let i = 0; i < 40 && bs > 0; i++) { const a = R(6.28), x = k.x + Math.sin(a) * 2500, z = k.z + Math.cos(a) * 2500, al = Math.max(world.st.alt, Math.min(k.y, 1500)); let h = 0; for (let d = 0; d <= 2200; d += 140) h = Math.max(h, world.ground(x - Math.sin(a) * d, z - Math.cos(a) * d) + 150 - al); if (h < bs) { bs = h; b = [x, al + h, z, a]; } } state = 'play'; vsPlace(b); }
function vsResult(a, b, again) { const v = VS; v.ph = 'end'; for (let i = 0; i < 3; i++) setTimeout(() => { if (VS === v) vsSend(); }, i * 200); setTimeout(() => { if (VS && VS !== v) return; if (v.ph !== 'end') return; state = 'menu'; stick = null; abHold = 0; if (v.op) { scene.remove(v.op.m); foes = foes.filter(f => f !== v.op); } for (const m of [...msls, ...pmsls]) scene.remove(m.m); msls = []; pmsls = []; P.pos.y = Math.max(P.pos.y, world.ground(P.pos.x, P.pos.z) + 200); $('bar').hidden = $('hpbox').hidden = $('bAb').hidden = $('pause').hidden = true; $('vsend').hidden = false; pickTo('vsPick2'); $('vsEnd0').textContent = a; $('vsEnd1').textContent = `${v.opD || 0} - ${v.deaths}`; $('vsEnd2').textContent = b || (v.opRdy ? '相手がもう一度対戦したいそうです。' : ''); $('bVsAgain').hidden = !again || !VS; $('bVsAgain').disabled = false; Music.play('menu'); }, again ? 1400 : 0); }
function vsStep(dt) { // 毎コマ：送信、相手の位置の補間、当たりの集計、ミサイル
  const v = VS, o = v.op; v.got += dt; if (v.ph !== 'play' && v.ph !== 'end') return; v.tt -= dt; if (v.tt <= 0) { v.tt = .04; if (v.ph === 'play') vsSend(); else if (v.seq % 1 === 0) v.tt = .5, v.tx.send({ ka: 1 }); }
  if (v.got > 12) return vsLost('相手との通信が切れました'); if (v.ph !== 'play') return; P.st = 0; P.score = 0; v.safe -= dt; if (state === 'over' && !v.res && (v.back -= dt) <= 0) vsBack();
  if (o.raw) { o.age += dt; const T = world.st.tile, a = Math.min(o.age, .7), near = (c, r) => r + Math.round((c - r) / T) * T; o.ty += o.om * dt * (o.age < .7 ? 1 : 0); dirOf(o.ty - o.om * a * .5, o.tp, v2); const tx = near(P.pos.x, o.raw[0]) + v2.x * o.spd * a, ty = o.raw[1] + v2.y * o.spd * a, tz = near(P.pos.z, o.raw[2]) + v2.z * o.spd * a; dirOf(o.ty, o.tp, o.vel).multiplyScalar(o.age < .7 ? o.spd : 0);
    v1.set(tx, ty, tz); if (o.snap || v1.distanceTo(o.pos) > 500) { o.pos.copy(v1); o.snap = 0; } else o.pos.addScaledVector(o.vel, dt).lerp(v1, Math.min(1, dt * 7)); const s = Math.min(1, dt * 10); o.yaw = wrapA(o.yaw + wrapA(o.ty - o.yaw) * s); o.pitch += (o.tp - o.pitch) * s; o.roll += (o.tr - o.roll) * s; o.hit = Math.max(0, o.hit - dt * 6);
    o.m.visible = !!o.up && !(o.safe && time * 8 % 1 < .4); o.m.position.copy(o.pos); o.m.rotation.set(o.pitch, o.yaw, o.roll); for (const q of o.pl.flames) { q.material.uniforms.uP.value = .7 + o.boost * .9; q.scale.set(1, 1, .7 + o.boost * .8); } if (o.pl.spin) { o.pl.spin.rotation.z += dt * 47; for (const c of o.pl.spin.children) c.visible = c === o.pl.spin.disc; }
    if (o.life < 35 && o.up && Math.random() < dt * 25) add(o.pos, { life: 1.3, s: 3, g: 9, c: [.13, .12, .12], a: .65 });
    if (o.up && o.fire && (o.ft = (o.ft || 0) - dt) <= 0) { o.ft = TUNE.rate; const d = dirOf(o.yaw, o.pitch); if (d.dot(v1.copy(P.pos).sub(o.pos).normalize()) > .9) { d.copy(v1).addScaledVector(v2.set(R(1, -1), R(1, -1), R(1, -1)), .012).normalize(); } shots.push({ p: o.pos.clone().addScaledVector(d, 14), v: d.multiplyScalar(o.spd + 950), t: 0, vis: 1 }); Snd.hit(1900, .07, 1.2, 'bandpass', 600, o.pos); } }
  if (o.hp < 1e9) { if (!o.safe) v.D += (1e9 - o.hp) * 2.1; o.hp = 1e9; }
  // ミサイル：相手を1.3秒ねらい続けると自動で撃つ
  v.mcd = Math.max(0, v.mcd - dt); const f = dirOf(P.yaw, P.pitch, v2), to = v1.copy(o.pos).sub(P.pos), L = to.length(), ok = o.up && !o.safe && state === 'play' && L < 1700 && L > 200 && to.dot(f) / L > .93; v.lock = ok && !v.mcd ? v.lock + dt : Math.max(0, v.lock - dt * 2);
  if (v.lock > 1.3) { v.lock = 0; v.mcd = P.info.auto ? 9 : 14; v.M++; const m = mslBody(); m.scale.setScalar(1.1); scene.add(m); pmsls.push({ m, pos: P.pos.clone(), dir: f.clone(), spd: P.spd + 60, t: 0, tgt: o, vis: 1 }); Snd.hit(1500, .9, .5, 'bandpass', 400); pops.push({ hud: 1, t: 0, s: 'ミサイル発射', c: '#fff' }); }
}
$('bVs').onclick = vsOpen; $('bVsNew').onclick = vsHost; $('bVsStage').onclick = () => { vStage = (vStage + 1) % STAGES.length; store.set('vstage', vStage); vsLobby('idle'); }; $('vsForm').onsubmit = e => { e.preventDefault(); vsJoin($('vsNum').value.trim().replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248))); }; $('bVsBack').onclick = $('bVsQuit').onclick = vsQuit;
$('bVsAgain').onclick = () => { const v = VS; if (!v) return; v.rdy = 1; $('bVsAgain').disabled = true; $('vsEnd2').textContent = '相手の返事を待っています。'; v.tx.send({ rdy: 1, plane }); if (v.host && v.opRdy) vsGo(); };
$('bShare').onclick = async () => { const url = `${/github/.test(location.hostname) ? location.origin + location.pathname : NET_HOME}?room=${VS.code}`, text = `蒼天ドッグファイトで対戦しよう。合言葉は ${VS.code}`; try { if (navigator.share) await navigator.share({ title: '蒼天ドッグファイト', text, url }); else { await navigator.clipboard.writeText(`${text}\n${url}`); $('bShare').textContent = 'コピーしました'; setTimeout(() => $('bShare').textContent = '招待リンクを送る', 1800); } } catch (e) { if (e.name !== 'AbortError') $('vsB').textContent = `このリンクを送ってください： ${url}`; } };
if (invited && NET_OK) { $('bVs').textContent = '招待された対戦に参加'; $('bVs').classList.add('go'); $('bStart').classList.remove('go'); $('how').textContent = `友達から対戦に招待されています（合言葉 ${invited}）。機体を選んで参加してください。`; }
setInterval(() => { if (VS && document.hidden && VS.tx && VS.ph !== 'wait') VS.tx.send({ ka: 1 }); }, 1000);
