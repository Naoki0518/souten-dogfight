// BGM：ブラウザの中で演奏するオリジナル曲。舞台ごとに1曲、ボス戦に1曲
const Music = (() => {
  const f = m => 440 * 2 ** ((m - 69) / 12), _ = 0;
  // ch：和音の根音と種類、mel：16分音符32個ぶんのメロディー（根音からの半音、_ は休み）
  const T = {
    menu: { bpm: 84, key: 62, ch: [[0, 0], [-4, 1], [3, 1], [-2, 1]], soft: 1, mel: [12, _, _, _, 15, _, _, 14, _, _, 10, _, _, _, _, _, 12, _, _, _, 7, _, _, 10, _, _, _, _, _, _, _, _] },
    s0: { bpm: 138, key: 62, ch: [[0, 0], [-4, 1], [3, 1], [-2, 1], [0, 0], [-4, 1], [-7, 0], [-5, 1]], mel: [12, _, _, 12, _, _, 15, _, 17, _, _, 15, _, _, 14, _, 12, _, _, 10, _, _, 7, _, 10, _, 12, _, _, _, _, _] },
    s1: { bpm: 146, key: 64, ch: [[0, 0], [-4, 1], [3, 1], [-2, 1], [-7, 0], [-4, 1], [-2, 1], [-5, 1]], mel: [19, _, _, _, 17, _, 15, _, 14, _, _, 15, _, _, 12, _, 15, _, _, _, 14, _, 12, _, 10, _, _, 12, _, _, 7, _] },
    s2: { bpm: 128, key: 57, ch: [[0, 0], [-4, 1], [-7, 0], [-5, 1]], syn: 1, mel: [24, _, _, 22, _, _, 19, _, _, _, 20, _, 19, _, 15, _, 17, _, _, 15, _, _, 14, _, _, _, 12, _, 14, _, 15, _] },
    s3: { bpm: 132, key: 59, ch: [[0, 0], [-2, 1], [-4, 1], [-5, 0]], syn: 1, mel: [12, _, _, _, _, _, 10, _, 7, _, _, _, _, _, _, _, 8, _, _, 7, _, _, 5, _, 7, _, _, _, 3, _, _, _] },
    s4: { bpm: 126, key: 61, ch: [[0, 0], [1, 1], [0, 0], [-2, 0]], syn: 1, mel: [_, _, 12, _, _, _, 13, _, 12, _, _, _, 7, _, _, _, _, _, 8, _, _, _, 7, _, 3, _, _, _, 1, _, _, _] },
    s5: { bpm: 128, key: 57, ch: [[0, 0], [-4, 1], [-7, 0], [-5, 1]], syn: 1, mel: [24, _, _, 22, _, _, 19, _, _, _, 20, _, 19, _, 15, _, 17, _, _, 15, _, _, 14, _, _, _, 12, _, 14, _, 15, _] },
    s6: { bpm: 150, key: 63, ch: [[0, 0], [-7, 0], [-4, 1], [-2, 1], [0, 0], [3, 1], [-4, 1], [-5, 1]], mel: [12, _, 14, _, 15, _, _, _, 19, _, _, 17, _, _, 15, _, 14, _, 15, _, 17, _, _, _, 14, _, _, 10, _, _, _, _] },
    s7: { bpm: 140, key: 62, ch: [[0, 0], [1, 1], [0, 0], [-2, 0], [-7, 0], [-4, 1], [1, 1], [0, 0]], mel: [12, _, 13, 12, 10, _, 8, _, 7, _, _, _, 8, 10, 8, _, 7, _, 5, _, 4, _, 5, _, 7, _, _, _, _, _, _, _] },
    s8: { bpm: 160, key: 58, ch: [[0, 0], [-4, 1], [-2, 1], [0, 0], [3, 1], [-2, 1], [-4, 1], [-5, 1]], hard: 1, mel: [19, _, _, 17, _, _, 15, _, 17, _, _, 14, _, _, 10, _, 12, _, _, 14, _, _, 15, _, 14, _, _, _, 7, _, _, _] },
    s9: { bpm: 152, key: 62, ch: [[-4, 1], [-2, 1], [0, 0], [0, 0], [-4, 1], [-2, 1], [3, 1], [-5, 1]], mel: [15, _, _, _, 17, _, _, _, 19, _, _, 22, _, _, 19, _, 17, _, _, 15, _, _, 14, _, 12, _, _, _, 14, _, 15, _] },
    boss: { bpm: 164, key: 60, ch: [[0, 0], [0, 0], [1, 1], [-2, 1], [0, 0], [0, 0], [-4, 1], [-5, 1]], hard: 1, now: 1, mel: [12, _, 12, _, 13, _, 12, _, _, _, 7, _, 8, _, 7, _, 12, _, 12, _, 15, _, 13, _, 12, _, 10, _, 8, _, 7, _] },
    march: { bpm: 144, key: 55, ch: [[0, 0], [0, 0], [-4, 1], [-5, 1], [0, 0], [1, 1], [-2, 0], [-5, 1]], hard: 1, now: 1, mel: [12, _, _, 12, 12, _, 15, _, 12, _, _, _, 11, _, _, _, 12, _, _, 12, 12, _, 17, _, 15, _, 14, _, 11, _, _, _] },
    ace: { bpm: 172, key: 64, ch: [[0, 0], [-4, 1], [-2, 1], [0, 0], [-7, 0], [-4, 1], [-5, 1], [-5, 1]], hard: 1, now: 1, mel: [12, _, 15, _, 19, _, _, 17, _, 15, _, 17, _, _, 14, _, 15, _, 12, _, 10, _, _, 12, _, _, 7, _, 11, _, 12, _] },
    last: { bpm: 176, key: 61, ch: [[0, 0], [1, 1], [-4, 1], [-5, 1], [0, 0], [3, 1], [1, 1], [-5, 1]], hard: 1, now: 1, mel: [24, _, _, 20, _, _, 19, _, 20, _, 19, _, 17, _, 16, _, 19, _, _, 13, _, _, 12, _, 16, _, 17, _, 19, _, 20, _] },
    kaiju: { bpm: 104, key: 50, ch: [[0, 0], [0, 0], [1, 1], [0, 0], [-4, 1], [-4, 1], [-5, 1], [0, 0]], hard: 1, now: 1, mel: [12, _, _, _, _, _, 13, _, 12, _, _, _, 7, _, _, _, 15, _, _, _, 13, _, _, _, 12, _, 10, _, 11, _, _, _] },
    race: { bpm: 166, key: 60, ch: [[0, 1], [7, 1], [9, 0], [5, 1], [0, 1], [7, 1], [5, 1], [7, 1]], now: 1, mel: [12, _, _, 16, _, _, 19, _, 17, _, 16, _, 14, _, _, _, 16, _, _, 12, _, _, 14, _, 11, _, 12, _, 14, _, 16, _] },
  };
  let x, out, bus, del, nz, tr = null, want = null, next = 0, i = 0, timer;
  function init(ctx, dst, noise) { if (x) return; x = ctx; nz = noise; out = x.createGain(); out.gain.value = .5; out.connect(dst); del = x.createDelay(1); const fb = x.createGain(), w = x.createGain(); fb.gain.value = .32; w.gain.value = .3; del.delayTime.value = .33; del.connect(fb); fb.connect(del); del.connect(w); w.connect(out); bus = x.createGain(); bus.connect(out); timer = setInterval(tick, 40); }
  function n(t, m, d, type, g, cut, wet, det = 0, atk = .006) { const o = x.createOscillator(), a = x.createGain(), l = x.createBiquadFilter(); o.type = type; o.frequency.value = f(m); o.detune.value = det; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .45), t + d); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.setValueAtTime(g, t + Math.max(atk, d * .55)); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(l); l.connect(a); a.connect(bus); if (wet) a.connect(del); o.start(t); o.stop(t + d + .02); }
  function hit(t, d, type, fr, g) { const s = x.createBufferSource(), l = x.createBiquadFilter(), a = x.createGain(); s.buffer = nz; l.type = type; l.frequency.value = fr; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(l); l.connect(a); a.connect(bus); s.start(t, Math.random() * .6); s.stop(t + d); }
  function kick(t, g) { const o = x.createOscillator(), a = x.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + .11); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(a); a.connect(bus); o.start(t); o.stop(t + .26); }
  function tick() {
    if (x.state !== 'running') return; if (want !== tr) { tr = want; i = 0; next = x.currentTime + .08; if (tr) del.delayTime.value = 45 / T[tr].bpm; } if (!tr) return;
    if (next < x.currentTime - .3) next = x.currentTime + .05;
    const s = T[tr], q = 15 / s.bpm; while (next < x.currentTime + .16) { play(s, next, q, i++); next += q; }
  }
  function play(s, t, q, k) {
    const st = k % 16, bar = Math.floor(k / 16), [r, maj] = s.ch[bar % s.ch.length], root = s.key + r, tri = [0, maj ? 4 : 3, 7, 12], sec = Math.floor(bar / 8) % 3; // sec：8小節ごとに編成を変える
    if (st === 0) for (const c of [0, tri[1], 7]) for (const d of [-8, 8]) n(t, root + c, q * 15.5, 'sawtooth', s.soft ? .02 : .016, s.soft ? 900 : 1500, 0, d, s.soft ? .5 : .04);
    if (s.soft) { if (st % 2 === 0) n(t, root + 12 + tri[(st / 2) % 4], q * 2.4, 'triangle', .035, 2500, 1); if (st % 8 === 0) n(t, root - 24, q * 7, 'triangle', .12, 500); }
    else {
      const oct = s.hard ? (st % 4 === 3 ? 12 : 0) : (st % 4 === 2 ? 12 : 0); if (s.hard || st % 2 === 0) n(t, root - 24 + oct, q * (s.hard ? .9 : 1.7), 'sawtooth', .1, s.syn ? 520 + 380 * Math.sin(k * .05) : 800);
      n(t, root + 12 + tri[(s.hard ? [0, 2, 1, 2] : [0, 1, 2, 3])[st % 4]], q * .9, 'square', .013, 3000, 1);
      if (s.hard ? st % 4 === 0 || st === 14 : st % 4 === 0 && (s.syn || st % 8 === 0) || st === 10 && !s.syn) kick(t, .62); if (st % 8 === 4) { hit(t, .17, 'bandpass', 1900, .38); hit(t, .1, 'highpass', 5000, .13); } if (st % 2 === 0 || s.hard) hit(t, st % 4 === 2 ? .09 : .035, 'highpass', 8500, .09); if (st === 0 && bar % 8 === 0) hit(t, 1.3, 'highpass', 5200, .2);
      if (bar % 8 === 7 && st > 11) hit(t, .1, 'bandpass', 900 + st * 60, .3);
    }
    const m = s.mel[k % 32]; if (m && (s.soft || s.now || sec > 0)) { const u = s.key + m, d = q * 2.8; n(t, u, d, s.syn ? 'square' : 'sawtooth', s.soft ? .03 : .04, 2600, 1, -6, .012); if (!s.soft) n(t, u, d, 'sawtooth', .032, 2600, 0, 7, .012); if (sec === 2) n(t, u - 12, d, 'triangle', .05, 1800, 0); }
  }
  return { init, play: n => want = n, level: v => { if (x) out.gain.setTargetAtTime(v, x.currentTime, .15); }, get now() { return tr; } };
})();
