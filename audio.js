// 音。敵の音はヘッドホンで方向がわかるよう、頭の周りの立体的な位置（HRTF）から鳴らす
const Snd = {
  voices: [], f: new V3(0, 0, -1), q: new V3(), sound: 2,
  on() {
    if (this.x) { this.x.resume(); return; }
    try {
      const x = this.x = new (window.AudioContext || window.webkitAudioContext)(), sr = x.sampleRate, m = this.m = x.createGain(), cp = x.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; m.connect(cp); cp.connect(x.destination);
      const buf = (s, f) => { const b = x.createBuffer(1, sr * s, sr); f(b.getChannelData(0)); return b; };
      this.b = buf(2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
      this.br = buf(4, d => { let v = 0; for (let i = 0; i < d.length; i++) { v = v * .985 + (Math.random() * 2 - 1) * .06; d[i] = v * 2.4; } for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[d.length - 2000 + i] * (1 - k); } });
      // アフターバーナーのバリバリという不規則な破裂音
      this.cr = buf(3, d => { let e = 0; for (let i = 0; i < d.length; i++) { if (Math.random() < 95 / sr) e = .35 + Math.random() * .65; e *= .9972; d[i] = e * (Math.random() * 2 - 1); } });
      const loop = (b, type, f, q, dst) => { const s = x.createBufferSource(), l = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l); l.connect(g); g.connect(dst); s.start(0, Math.random()); return { s, l, g }; };
      const osc = (type, f, dst) => { const o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(dst); o.start(); return { o, g }; };
      const e = this.e = { bus: x.createGain() }; e.lp = x.createBiquadFilter(); e.lp.type = 'lowpass'; e.lp.frequency.value = 9000; e.bus.connect(e.lp); e.lp.connect(m); e.bus.gain.value = 0;
      e.low = loop(this.br, 'lowpass', 220, .5, e.bus); e.roar = loop(this.b, 'bandpass', 700, .5, e.bus); e.hiss = loop(this.b, 'highpass', 3600, .4, e.bus); e.crk = loop(this.cr, 'lowpass', 1700, .5, e.bus); e.w1 = osc('sawtooth', 2100, e.bus); e.w2 = osc('sine', 3170, e.bus);
      const pf = x.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 620; pf.connect(e.bus); e.p1 = osc('sawtooth', 118, pf); e.p2 = osc('square', 59, pf); e.p3 = osc('sawtooth', 121, pf);
      for (let i = 0; i < 5; i++) { const p = this.pan(), g = x.createGain(); g.gain.value = 0; g.connect(p); p.connect(m); const a = loop(this.b, 'bandpass', 620, .7, g), b = loop(this.br, 'lowpass', 300, .5, g), w = osc('sawtooth', 1500, g); a.g.gain.value = .55; b.g.gain.value = .9; w.g.gain.value = .035; this.voices.push({ p, g, a, b, w, e: null, d: 0 }); }
      Music.init(x, m, this.b); this.vol();
    } catch (err) { this.x = null; console.error(err); }
  },
  pan() { const p = this.x.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 180; p.rolloffFactor = 1.15; p.maxDistance = 6000; return p; },
  place(p, v) { if (p.positionX) { const t = this.x.currentTime; p.positionX.setTargetAtTime(v.x - this.o.x, t, .02); p.positionY.setTargetAtTime(v.y - this.o.y, t, .02); p.positionZ.setTargetAtTime(v.z - this.o.z, t, .02); } else p.setPosition(v.x - this.o.x, v.y - this.o.y, v.z - this.o.z); },
  o: new V3(),
  vol() { if (this.x) this.m.gain.value = this.sound ? .8 : 0; Music.level(this.sound === 2 ? .62 : 0); },
  // 聞き手は自機。位置は自機からの差で渡すので、向きだけを更新する
  listen(pos, f, u) { if (!this.x) return; this.o.copy(pos); this.f.set(f.x, f.y, f.z); const l = this.x.listener; if (l.forwardX) { l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = u.x; l.upY.value = u.y; l.upZ.value = u.z; } else l.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); },
  // 近い敵から順に5機ぶんのエンジン音を割り当てる。近づくと高く、遠ざかると低く聞こえる
  others(list, dt) {
    if (!this.x) return; const t = this.x.currentTime, near = list.map(e => [e, e.pos.distanceTo(this.o)]).filter(a => a[1] < 2600).sort((a, b) => a[1] - b[1]).slice(0, 5), used = new Set();
    for (const v of this.voices) { const n = near.find(a => a[0] === v.e); if (n) { used.add(v.e); v.n = n[1]; } else if (v.e) { v.e = null; v.g.gain.setTargetAtTime(0, t, .06); } }
    for (const v of this.voices) if (!v.e) { const n = near.find(a => !used.has(a[0])); if (!n) continue; used.add(n[0]); v.e = n[0]; v.n = v.d = n[1]; }
    for (const v of this.voices) if (v.e) { const rv = dt > 0 ? clamp((v.n - v.d) / dt, -500, 500) : 0; v.d = v.n; v.rv = (v.rv || 0) * .85 + rv * .15; const k = clamp(1 - v.rv / 620, .55, 1.8), z = v.e.snd || 1; this.place(v.p, v.e.pos); v.g.gain.setTargetAtTime((v.e.quiet ? .5 : 1) * .4 * Math.sqrt(z), t, .05); v.a.s.playbackRate.setTargetAtTime(k, t, .05); const bk = this.q.copy(v.e.pos).sub(this.o).normalize().dot(this.f), mf = bk < 0 ? 1 + bk * .5 : 1; /* 後ろの音はこもらせて、前後を聞き分けやすくする */ v.a.l.frequency.setTargetAtTime(700 * k / z * mf, t, .05); v.w.g.gain.setTargetAtTime(.04 * mf * mf, t, .05); v.w.o.frequency.setTargetAtTime((v.e.missile ? 2300 : 1450) * k / z, t, .05); }
  },
  hit(f, dur, g, type = 'lowpass', f2 = f * .3, pos) { if (!this.x || !this.sound || this.x.state !== 'running') return; const x = this.x, t = x.currentTime, s = x.createBufferSource(), l = x.createBiquadFilter(), a = x.createGain(); s.buffer = this.b; l.type = type; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(f2, t + dur); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(l); l.connect(a); if (pos) { const p = this.pan(); this.place(p, pos); if (p.positionX) { p.positionX.value = pos.x - this.o.x; p.positionY.value = pos.y - this.o.y; p.positionZ.value = pos.z - this.o.z; } a.connect(p); p.connect(this.m); s.onended = () => p.disconnect(); } else a.connect(this.m); s.start(t, Math.random()); s.stop(t + dur); },
  boom(pos, k = 1) { this.hit(420, .9 + k * .5, 1.5 * k, 'lowpass', 60, pos); this.hit(2200, .16, .7 * k, 'lowpass', 300, pos); this.thump(k, pos); },
  thump(k, pos) { if (!this.x || !this.sound || this.x.state !== 'running') return; const x = this.x, t = x.currentTime, o = x.createOscillator(), a = x.createGain(); o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(28, t + .5); a.gain.setValueAtTime(.7 * k, t); a.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(a); if (pos) { const p = this.pan(); if (p.positionX) { p.positionX.value = pos.x - this.o.x; p.positionY.value = pos.y - this.o.y; p.positionZ.value = pos.z - this.o.z; } else this.place(p, pos); a.connect(p); p.connect(this.m); o.onended = () => p.disconnect(); } else a.connect(this.m); o.start(t); o.stop(t + .62); },
  gun(k) { this.hit(2600 / k, .055, .3, 'bandpass', 900 / k); this.hit(360, .06, .5 * Math.sqrt(k), 'lowpass', 120); },
  tone(f, dur, g, type = 'triangle', f2 = f) { if (!this.x || !this.sound || this.x.state !== 'running') return; const x = this.x, t = x.currentTime, o = x.createOscillator(), a = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f2, t + dur * .8); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .01); a.gain.setValueAtTime(g, t + dur * .7); a.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(a); a.connect(this.m); o.start(t); o.stop(t + dur); },
  siren() { for (let i = 0; i < 4; i++) setTimeout(() => { this.tone(520, .68, .26, 'sawtooth', 900); this.tone(523, .68, .2, 'square', 905); this.hit(180, .5, .5); }, i * 780); },
  thunder() { this.hit(260, 2.8, .5, 'lowpass', 45); this.hit(1400, .3, .12, 'lowpass', 200); },
  // 自機のエンジン。k 速さ、load 旋回や上昇の強さ、inside 操縦席の中
  eng(on, k, load = 0, inside = 0, prop = 0, ab = 0) {
    if (!this.x) return; const e = this.e, t = this.x.currentTime, s = (p, v, c = .12) => p.setTargetAtTime(v, t, c); s(e.bus.gain, on ? (prop ? .55 : .42) * (1 + .55 * ab) : 0); s(e.lp.frequency, inside ? 1500 : 9000);
    const j = prop ? 0 : 1; s(e.low.g.gain, (.34 + .22 * k + .12 * load) * (j ? 1 : .35)); s(e.low.l.frequency, 170 + 190 * k + 90 * load - 60 * ab); s(e.roar.g.gain, j * (.055 + .05 * k + .05 * load + .11 * ab)); s(e.roar.l.frequency, 520 + 620 * k + 260 * load); s(e.hiss.g.gain, (.008 + .016 * k + .012 * load) * (j ? 1 : .8)); s(e.crk.g.gain, j * (.16 + .2 * k + .3 * load + .75 * ab)); s(e.w1.g.gain, j * (inside ? .012 : .0035)); s(e.w1.o.frequency, 1850 + 900 * k + 160 * load); s(e.w2.g.gain, j * (inside ? .008 : .003)); s(e.w2.o.frequency, 2900 + 1300 * k);
    const pg = prop ? .17 + .05 * load : 0, pf = 92 + 46 * k - 7 * load + 16 * ab; s(e.p1.g.gain, pg); s(e.p2.g.gain, pg * .5); s(e.p3.g.gain, pg * .6); s(e.p1.o.frequency, pf); s(e.p2.o.frequency, pf / 2); s(e.p3.o.frequency, pf * 1.013);
  },
};
