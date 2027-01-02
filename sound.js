// The sound of a video made anew: voice clean-up and background music. Takes the sound out a second at a time, cleans it,
// leaves the cut parts out, adds the music and encodes AAC. Without clean-up or music this file does nothing: movie.js copies.
"use strict";
const Sound = (() => {
  const rest = () => new Promise(r => setTimeout(r, 4)), FADE = 2.5, DUCK = .25, LOUD = [.25, .5, .9]; // music next to the speech, and how much of that is left under it
  const HZ = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
  const adts = (b, c) => { const l = b.length + 7; return [new Uint8Array([255, 241, 64 | c.hz << 2 | c.ch >> 2, (c.ch & 3) << 6 | l >> 11, l >> 3 & 255, (l & 7) << 5 | 31, 252]), b]; };
  const planes = b => Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)); // of an AudioBuffer

  // ---------- encoders. One is {able({rate, ch, bits}), open({rate, ch, bits}) → {write([planes]), end() → {packets, raw}}},
  // packets of 1024 samples of AAC-LC, raw its two-byte settings. A WASM encoder for older iPhones goes at the end of this list.
  const settings = (d, rate, ch) => { // iOS 26 gives the whole descriptor instead of the settings inside it (WebKit 302253)
    if (d?.[0] === 3) { let p = 0; const len = () => { let n = 0, c; do { c = d[p++]; n = n << 7 | c & 127; } while (c & 128); return n; }; while (p < d.length) { const t = d[p++], n = len(); if (t === 3) { const f = d[p + 2]; p += 3 + (f & 128 ? 2 : 0) + (f & 64 ? 1 + d[p + 3] : 0) + (f & 32 ? 2 : 0); } else if (t === 4) p += 13; else if (t === 5) { d = d.slice(p, p + n); break; } else p += n; } }
    return d?.length >= 2 && d[0] >> 3 === 2 ? d : new Uint8Array([2 << 3 | HZ.indexOf(rate) >> 1, (HZ.indexOf(rate) & 1) << 7 | ch << 3]);
  };
  const web = {
    async able(o) { try { return typeof AudioEncoder !== "undefined" && typeof AudioData !== "undefined" && (await AudioEncoder.isConfigSupported(web.config(o))).supported; } catch { return false; } },
    config: o => ({ codec: "mp4a.40.2", sampleRate: o.rate, numberOfChannels: o.ch, bitrate: o.bits }),
    open(o) {
      const packets = []; let bad, desc, n = 0;
      const e = new AudioEncoder({ error: x => { bad ||= x; }, output(c, meta) { const d = meta?.decoderConfig?.description; if (d) desc ||= new Uint8Array(ArrayBuffer.isView(d) ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0)); const b = new Uint8Array(c.byteLength); c.copyTo(b); packets.push(b); } });
      e.configure(web.config(o));
      return {
        async write(l) { const m = l[0].length, all = new Float32Array(m * o.ch); l.forEach((x, i) => all.set(x, i * m)); const d = new AudioData({ format: "f32-planar", sampleRate: o.rate, numberOfFrames: m, numberOfChannels: o.ch, timestamp: Math.round(n / o.rate * 1e6), data: all }); n += m; e.encode(d); d.close(); while (!bad && e.encodeQueueSize > 4) await rest(); if (bad) throw bad; },
        async end() { await e.flush(); if (bad) throw bad; e.close(); return { packets, raw: settings(desc, o.rate, o.ch) }; },
        stop() { if (e.state !== "closed") e.close(); },
      };
    },
  };
  const encoders = [web];
  async function choose(rate, ch) { for (const e of encoders) for (const bits of ch === 1 ? [128000, 96000, 64000] : [192000, 160000, 128000]) { const o = { rate, ch, bits }; if (await e.able(o)) return { e, o }; } return null; }
  const able = async () => !!await choose(48000, 2);
  /** Encoders put some silence in front and none say how much: hear a short noise come back, and see how late it is. */
  const late = new Map();
  async function priming({ e, o }) {
    const key = [encoders.indexOf(e), o.rate, o.ch, o.bits].join(); if (late.has(key)) return late.get(key);
    const N = 2048, AT = 8192, x = new Float32Array(AT + N + 8192); let r = 12345; for (let i = 0; i < N; i++) { r = (r * 1103515245 + 12345) & 0x7fffffff; x[AT + i] = (r / 0x40000000 - 1) * .4 * Math.sin(Math.PI * i / N); } for (let i = 2; i < x.length; i++) x[i] = (x[i] + x[i - 1] + x[i - 2]) / 3;
    const w = e.open(o); let got; try { await w.write(Array(o.ch).fill(x)); got = await w.end(); } catch (x) { w.stop?.(); throw x; }
    const S = got.packets.map((b, i) => ({ n: b.length, t: i * 1024, d: 1024 })), f = new Blob(got.packets), T = { ts: o.rate, skip: 0, delay: 0, samples: S, secs: S.length * 1024 / o.rate, aac: { kind: 2, hz: HZ.indexOf(o.rate), ch: o.ch, raw: got.raw }, chunks: [{ at: 0, l: S, n: f.size }] };
    const a = (await (await reader(f, T)).get(0, S.length * 1024))[0], y = x.subarray(AT, AT + N); let best = 0, lag = -1;
    for (let l = 0; l <= 6144; l++) { let s = 0; for (let i = 0; i < N; i++) s += y[i] * (a[AT + l + i] || 0); if (s > best) { best = s; lag = l; } }
    const own = y.reduce((s, v) => s + v * v, 0); if (lag < 0 || best < own * .5) throw new Error("the encoder can't be measured"); late.set(key, lag); return lag;
  }

  // ---------- the sound of the video, in order, as a "flow": get(a, b) gives those samples of the video's own time, and never goes back
  async function* decoded(f, T, from) { // [seconds in the track, rate, planes]
    const c = T.aac, S = T.samples, t0 = from > 0 ? T.samples.findIndex(s => (s.t + s.d) / T.ts > from) : 0; if (t0 < 0) return;
    const first = Math.max(0, t0 - 4), feed = Movie.data(f, T, S[first]); let conf;
    if (typeof AudioDecoder !== "undefined") { conf = { codec: "mp4a.40." + c.kind, sampleRate: HZ[c.hz] || T.ts, numberOfChannels: c.ch === 7 ? 8 : c.ch, description: c.raw }; try { if (!(await AudioDecoder.isConfigSupported(conf)).supported) conf = null; } catch { conf = null; } }
    if (conf) {
      let out = [], bad; const d = new AudioDecoder({ error: e => { bad ||= e; }, output(a) { try { const l = []; for (let i = 0; i < a.numberOfChannels; i++) { const x = new Float32Array(a.numberOfFrames); a.copyTo(x, { planeIndex: i, format: "f32-planar" }); l.push(x); } out.push([a.timestamp / 1e6, a.sampleRate, l]); } catch (e) { bad ||= e; } finally { a.close(); } } });
      try {
        d.configure(conf); let n = 0;
        for await (const [s, b] of feed) { d.decode(new EncodedAudioChunk({ type: "key", timestamp: Math.round(s.t / T.ts * 1e6), duration: Math.round(s.d / T.ts * 1e6), data: b })); if (++n % 64) continue; while (!bad && d.decodeQueueSize > 8) await rest(); if (bad) throw bad; const l = out; out = []; yield* l; }
        await d.flush(); if (bad) throw bad; yield* out;
      } finally { if (d.state !== "closed") d.close(); }
      return;
    }
    // without AudioDecoder (iOS before 26): pieces of ADTS, each with a few frames in front that are thrown away; Safari leaves out the start of every piece, so count from the end
    if (!c.ch || c.ch > 7 || c.hz > 12) throw new Error("sound kind"); const rate = HZ[c.hz] >= 44100 ? HZ[c.hz] : 48000;
    let set = [], warm = []; const open = async () => { const secs = set.reduce((n, [s]) => n + s.d, 0) / T.ts, l = planes(await new OfflineAudioContext(1, 1, rate).decodeAudioData(await new Blob([...warm, ...set].flatMap(([, b]) => adts(b, c))).arrayBuffer())), n = Math.round(secs * rate), r = [set[0][0].t / T.ts + Math.max(0, n - l[0].length) / rate, rate, l.map(x => x.slice(Math.max(0, x.length - n)))]; warm = set.slice(-4); set = []; return r; };
    for await (const [s, b] of feed) { set.push([s, b.slice()]); if (set.length >= 400) yield await open(); } if (set.length) yield await open();
  }
  const two = l => l.length < 3 ? l : [0, 1].map(s => l[s].map((v, i) => (v + .7 * l[2][i] + .7 * (l[l.length - 2 + s]?.[i] || 0)) * .5)); // surround to stereo
  async function reader(f, T, from = 0) {
    const it = decoded(f, T, from - T.delay + T.skip / T.ts), off = T.delay - T.skip / T.ts; let held = [], end = null, done = false, rate, ch;
    async function more() { const r = await it.next(); if (r.done) { done = true; return; } let [t, hz, l] = r.value; l = two(l); rate ??= hz; ch ??= l.length; let at = Math.round((t + off) * hz); if (end !== null && Math.abs(at - end) < 64) at = end; end = at + l[0].length; held.push([at, l]); }
    await more(); if (!rate) { rate = 48000; ch = 1; }
    return { rate, ch, async get(a, b) { while (!done && (end ?? 0) < b) { await more(); held = held.filter(([at, l]) => at + l[0].length > a - 64); } const o = Array.from({ length: ch }, () => new Float32Array(b - a)); for (const [at, l] of held) { const x = Math.max(a, at), y = Math.min(b, at + l[0].length); if (y > x) for (let i = 0; i < ch; i++) o[i].set((l[i] || l[0]).subarray(x - at, y - at), x - a); } held = held.filter(([at, l]) => at + l[0].length > b - 64); return o; }, close: () => it.return() };
  }
  const silence = { rate: 48000, ch: 1, get: async (a, b) => [new Float32Array(b - a)], close() { } };
  function resampled(s, rate) { // 32-point windowed sinc
    if (s.rate === rate) return s; const q = s.rate / rate, W = 16, cut = Math.min(1, 1 / q) * .97, K = 512, tab = new Float32Array(W * K + 2); for (let i = 0; i <= W * K; i++) { const x = i / K; tab[i] = (x ? Math.sin(Math.PI * x * cut) / (Math.PI * x) : cut) * (.5 + .5 * Math.cos(Math.PI * x / W)); }
    return { rate, ch: s.ch, close: s.close, async get(a, b) { const A = Math.floor(a * q) - W, l = await s.get(A, Math.ceil(b * q) + W + 1); return l.map(x => { const o = new Float32Array(b - a); for (let i = 0; i < o.length; i++) { const p = (a + i) * q - A, c = Math.floor(p); let v = 0; for (let j = c - W + 1; j <= c + W; j++) { const d = Math.abs(p - j) * K, k = d | 0; if (k < W * K) v += x[j] * (tab[k] + (tab[k + 1] - tab[k]) * (d - k)); } o[i] = v; } return o; }); } };
  }

  // ---------- voice clean-up, loaded only when it's switched on. cleaners.strong (DeepFilterNet) isn't here yet. One is
  // {load() → {frame, delay, open() → {process(Float32Array of whole frames) → the same length, free()}}}, 48 kHz, one channel.
  let tries = 0;
  const rnnoise = { async load() {
    const m = await (await import("./clean/rnnoise-sync.js" + (tries++ ? "?" + tries : ""))).default().ready, F = 480; // another address after a failed download, which browsers remember
    return { frame: F, delay: 960, open() {
      const s = m._rnnoise_create(0), p = m._malloc(F * 4); let on = true; if (!s || !p) throw new Error("clean-up memory");
      return { process(x) { const o = new Float32Array(x.length); for (let i = 0; i < x.length; i += F) { const h = m.HEAPF32, q = p >> 2; for (let j = 0; j < F; j++) h[q + j] = x[i + j] * 32768; m._rnnoise_process_frame(s, p, p); for (let j = 0; j < F; j++) o[i + j] = m.HEAPF32[q + j] / 32768; } return o; }, free() { if (on) { on = false; m._rnnoise_destroy(s); m._free(p); } } };
    } };
  } };
  const cleaners = { light: rnnoise }, ready = {};
  const pace = () => { const a = new Float32Array(4096).fill(.5), t = performance.now(); let n = 0, s = 0; while (performance.now() - t < 40) { for (let i = 0; i < 4096; i++) s += a[i] * a[(i * 7) & 4095]; n++; } return s ? n * 4096 / (performance.now() - t) / 1e3 : 0; }; // millions of steps a second
  const suggest = () => { const l = Object.keys(cleaners); return l.length < 2 ? l[0] : pace() > 400 ? "strong" : "light"; }; // 400 is a guess until the real ones are timed on phones
  async function cleaner(kind) { const k = cleaners[kind] ? kind : suggest(); if (!cleaners[k]) throw new Error("no clean-up"); try { return await (ready[k] ||= cleaners[k].load()); } catch (e) { delete ready[k]; throw e; } }
  function cleaned(s, m, from = 0) { // both sides are cleaned as one voice
    let at = from, done = from, out = []; const F = m.frame * 100, v = m.open();
    return { rate: s.rate, ch: 1, close() { v.free(); return s.close(); }, async get(a, b) {
      while (done < b) { const l = await s.get(at, at + F), x = l[0].slice(); for (let c = 1; c < l.length; c++) for (let i = 0; i < F; i++) x[i] += l[c][i]; if (l.length > 1) for (let i = 0; i < F; i++) x[i] /= l.length; const y = v.process(x); out.push([at - m.delay, y]); at += F; done = at - m.delay; }
      const o = new Float32Array(b - a); for (const [p, y] of out) { const u = Math.max(a, p), v = Math.min(b, p + F); if (v > u) o.set(y.subarray(u - p, v - p), u - a); } out = out.filter(([p]) => p + F > b); return [o];
    } };
  }

  // ---------- music
  /** How many bytes of an MP3 hold that many seconds; the size of the file when it's something else. */
  async function mp3(f, secs) {
    let h = new Uint8Array(await f.slice(0, 10).arrayBuffer()), at = 0; if (h[0] === 73 && h[1] === 68 && h[2] === 51) at = 10 + (h[6] << 21 | h[7] << 14 | h[8] << 7 | h[9]); // past the title and the cover
    h = new Uint8Array(await f.slice(at, at + 200).arrayBuffer()); if (h[0] !== 255 || (h[1] & 0xE6) !== 0xE2) return at ? at + Math.ceil(secs + 5) * 40000 : f.size;
    const one = (h[1] >> 3 & 3) === 3, kb = (one ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[h[2] >> 4] || 320, x = String.fromCharCode(...h).indexOf("Xing"); // "Xing": the quality changes along the way
    return at + Math.ceil((secs + 5) * (x > 0 ? 40000 : kb * 125));
  }
  /** The first `secs` of the user's own file as 16-bit stereo, so that a long one doesn't fill the phone's memory. */
  async function tune(file, rate, secs) {
    let n = Math.ceil(secs * rate), T, ch; const room = m => { n = Math.min(n, m); if (n < rate / 2) throw new Error("short"); ch = [0, 1].map(() => new Int16Array(n)); }, put = (l, p) => ch.forEach((o, c) => { const x = l[c] || l[0]; for (let i = 0; i < x.length; i++) o[p + i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32768))); });
    try { T = (await Movie.read(file))?.soun; } catch { }
    if (T) { const r = resampled(await reader(file, { ...T, delay: 0 }), rate); try { room(Math.floor((T.secs - T.skip / T.ts) * rate)); for (let p = 0; p < n; p += rate) put(await r.get(p, Math.min(n, p + rate)), p); } finally { await r.close(); } }
    else {
      const part = file.slice(0, await mp3(file, secs)); if (part.size > 1e8) throw new Error("big");
      const b = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await part.arrayBuffer()), l = planes(b); room(b.length); for (let p = 0; p < n; p += rate) put(two(l.map(x => x.subarray(p, Math.min(n, p + rate)))), p);
    }
    let sum = 0, k = 0, peak = 1; for (let i = 0; i + 4800 <= n; i += 4800) { let s = 0; for (let j = i; j < i + 4800; j++) { const v = (ch[0][j] + ch[1][j]) / 2; s += v * v; peak = Math.max(peak, Math.abs(ch[0][j]), Math.abs(ch[1][j])); } if (s / 4800 > 1e4) { sum += s / 4800; k++; } }
    return { ch, n, rate, level: k ? Math.sqrt(sum / k) / 32768 : .1, peak: peak / 32768 };
  }
  /** When someone is talking, as [[from, to]] in the sound's own seconds, and how loud: the timed lines, and anything about as loud as they are. */
  function talk(a, lines) {
    const STEP = 320, sec = .02, n = a ? Math.floor(a.length / STEP) : 0, lv = new Float32Array(n), said = new Uint8Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = i * STEP; j < (i + 1) * STEP; j++) s += a[j] * a[j]; lv[i] = Math.sqrt(s / STEP); }
    for (const { at } of lines) said.fill(1, Math.max(0, Math.floor(at[0] / sec)), Math.max(0, Math.ceil(at[1] / sec)));
    const mid = (l, p) => l.sort()[Math.floor(l.length * p)] || 0, level = mid(lv.filter((_, i) => said[i]), .6), least = Math.max(level * .3, mid(lv.slice(), .1) * 3), on = lines.map(l => [...l.at]);
    if (level) for (let i = 0; i < n;) { if (lv[i] < least) { i++; continue; } const p = i; while (i < n && lv[i] >= least) i++; if (i - p >= 4) on.push([p * sec, i * sec]); }
    on.sort((x, y) => x[0] - y[0]); const out = []; for (const x of on) if (out.length && x[0] - out.at(-1)[1] < .8) out.at(-1)[1] = Math.max(out.at(-1)[1], x[1]); else out.push(x); return { on: out, level };
  }
  /** Adds the music to seconds [p, p + n) of a video `total` samples long. */
  function band(M, { on, level }, vol, total) {
    const R = M.rate, top = Math.min((level || .12) * LOUD[vol - 1] / M.level, 1 / M.peak), H = 100, N = Math.ceil(total / R * H) + 2, env = new Float32Array(N).fill(1), X = Math.min(R >> 1, M.n >> 2), L = M.n - X;
    for (const [a, b] of on) for (let i = Math.max(0, Math.floor((a - .35) * H)); i < N && i <= (b + .8) * H; i++) { const t = i / H, x = t < a ? (a - t) / .3 - .1 : t > b ? (t - b - .1) / .7 : 0; env[i] = Math.min(env[i], Math.max(0, x)); } // quieter a moment before the voice, back slowly after it
    const fade = Math.min(FADE, total / R / 3) * R; for (let i = 0; i < N; i++) { const p = i / H * R; env[i] = top * DUCK ** (1 - env[i]) * Math.min(1, p / R / .2) * Math.max(0, Math.min(1, (total - p) / fade)); }
    return (l, p) => { const n = l[0].length, o = [0, 1].map(c => (l[c] || l[0]).slice()); for (let i = 0; i < n; i++) { const g = (p + i) / R * H, k = g | 0, v = (env[k] + (env[k + 1] - env[k]) * (g - k)) / 32768, q = p + i, j = q % L, x = q >= L && j < X ? j / X : 1; for (let c = 0; c < 2; c++) o[c][i] += v * (x < 1 ? M.ch[c][j] * x + M.ch[c][L + j] * (1 - x) : M.ch[c][j]); } return o; }; // where it starts over, the end runs under the start
  }
  const soft = l => { for (const x of l) for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > .85) x[i] = Math.sign(x[i]) * (.85 + .14 * Math.tanh((v - .85) / .14)); } return l; };

  // ---------- all of it
  const length = k => Math.max(k.vide ? k.vide.delay + (k.vide.length || k.vide.secs - k.vide.skip / k.vide.ts) : 0, k.soun ? k.soun.delay + Math.min(k.soun.length || Infinity, k.soun.secs - k.soun.skip / k.soun.ts) : 0);
  const heard = new WeakMap(); // what was worked out for a file, for the next try
  const once = (f, key, make) => { const m = heard.get(f) || new Map(); heard.set(f, m); if (!m.has(key)) m.set(key, make().catch(e => { m.delete(key); throw e; })); return m.get(key); };
  const song = (f, key, make) => { if (!heard.get(f)?.has(key)) heard.delete(f); return once(f, key, make); }; // only the last one: a song takes a lot of memory
  async function setup(f, k, o, from, step) {
    const T = k.soun, m = o.clean && T ? await cleaner(o.clean) : null; let s = T ? await reader(f, T, from) : silence; const rate = !m && s.rate === 44100 ? 44100 : 48000, lead = Math.round(from * rate); s = resampled(s, rate); if (m) s = cleaned(s, m, lead);
    let M, say; if (o.music) { M = await song(o.music, `${rate} ${length(k)}`, () => tune(o.music, rate, length(k))); const late = T ? T.delay - (T.skip / T.ts < .25 ? 0 : T.skip / T.ts) : 0; say = await once(f, "talk " + JSON.stringify(o.lines.map(l => l.at)), async () => talk(T ? await Mp4.sound(f) : null, o.lines)); say = { level: say.level, on: say.on.map(x => x.map(v => v + late)) }; }
    return { s, rate, M, say };
  }
  /** A new sound track for Movie.make. o: {lines, cut, clean: "" | "auto" | "light" | "strong", music: File | null, vol: 1..3} */
  async function make(f, k, o, step, live) {
    const { s, rate, M, say } = await setup(f, k, o, 0, () => { }), cuts = o.cut?.cuts || [], shift = o.cut ? o.cut.shift : x => x, all = length(k); let w;
    try {
      const last = cuts.find(c => c[2]), parts = []; let p = 0; for (const [a, b, last] of cuts) { if (a > p) parts.push([p, a]); p = last ? Infinity : b; } if (p < all) parts.push([p, all]);
      const at = x => Math.round(x * rate), total = at(shift(last ? last[0] : all)), ch = M ? 2 : s.ch, use = await choose(rate, ch); if (!use) throw new Error("no encoder"); if (!total) throw new Error("nothing left");
      const skip = await priming(use), add = M && band(M, { level: say.level, on: o.cut ? say.on.map(x => x.map(shift)) : say.on }, o.vol, total), E = Math.round(rate * .004); w = use.e.open(use.o); let out = 0;
      for (const [i, [a, b]] of parts.entries()) {
        const n = at(shift(b)) - out, from = at(a); // placed from the exact times, so that many cuts don't add up
        for (let q = 0; q < n; q += rate) {
          const m = Math.min(rate, n - q); let l = await s.get(from + q, from + q + m); for (const x of l) for (let j = 0; j < m; j++) { const g = Math.min(i ? (q + j) / E : 1, i < parts.length - 1 ? (n - q - j) / E : 1); if (g < 1) x[j] *= g; } // no click where two parts meet
          if (add) l = add(l, out + q); await w.write(soft(l)); step((out + q) / total); if (!live()) throw new Error("stopped");
        }
        out += n;
      }
      await w.write(Array(ch).fill(new Float32Array(skip + 2048))); const r = await w.end(), N = Math.ceil((skip + total) / 1024); if (r.packets.length < N) throw new Error("the sound came out short"); r.packets.length = N; // the edit list leaves the rest out
      return { ts: rate, delay: 0, skip, shown: total / rate, samples: r.packets.map(b => ({ n: b.length, d: 1024 })), blobs: r.packets, bytes: r.packets.reduce((n, b) => n + b.length, 0), secs: N * 1024 / rate, aac: { ch, raw: r.raw } };
    } catch (e) { w?.stop?.(); throw e; } finally { await s.close(); }
  }
  /** A few seconds to listen to, as it was or as it will be (cuts left aside): {rate, l: planes}. */
  async function sample(f, k, o, from, secs, step) {
    const end = Math.min(length(k), from + secs), warm = Math.max(0, from - 1), { s, rate, M, say } = await setup(f, k, o, warm, step);
    try { const a = Math.round(from * rate), b = Math.round(end * rate), l = await s.get(a, b); return { rate, l: soft(M ? band(M, say, o.vol, Math.round(length(k) * rate))(l, a) : l) }; } finally { await s.close(); }
  }
  const open = (f, k, clean) => { const r = !clean && k.soun?.ts === 44100 ? 44100 : 48000; return song(f, `${r} ${length(k)}`, () => tune(f, r, length(k))); }; // an early look at the music
  return { able, open, make, sample, encoders, cleaners, suggest, priming, choose, talk, tune, length };
})();
