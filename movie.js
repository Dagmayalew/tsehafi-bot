// Rewrites a phone video with drawing on top: every frame is decoded, drawn and encoded again at the same size, frame
// rate and a higher bitrate; the sound is copied byte for byte. Needs WebCodecs (iOS 16.4, Chrome 94).
"use strict";
const Movie = (() => {
  const { boxes, find, name, view, config } = Mp4.parts, hex = n => n.toString(16).padStart(2, "0");
  async function read(f) {
    let m; for (let at = 0; at + 8 <= f.size;) { const d = await view(f, at, at + 16); let n = d.getUint32(0), h = 8; if (n === 1) { n = Number(d.getBigUint64(8)); h = 16; } else if (!n) n = f.size - at; if (n < h) break; if (name(d, 4) === "moov") { m = await view(f, at + h, at + n); break; } at += n; }
    if (!m) return null;
    const mv = find(m, 0, m.byteLength, "mvhd"), scale = m.getUint32(mv[0] + (m.getUint8(mv[0]) ? 20 : 12)), out = {};
    for (const [k, a, b] of boxes(m, 0, m.byteLength)) {
      if (k !== "trak") continue;
      const hd = find(m, a, b, "mdia", "hdlr"), st = find(m, a, b, "mdia", "minf", "stbl"), md = find(m, a, b, "mdia", "mdhd"), tk = find(m, a, b, "tkhd"); if (!hd || !st || !md || !tk) continue;
      const kind = name(m, hd[0] + 8), g = k => find(m, ...st, k), sd = g("stsd"), sz = g("stsz"), sc = g("stsc"), co = g("stco"), c8 = g("co64"), tt = g("stts"), ct = g("ctts"), ss = g("stss");
      if (!sd || !sz || !sc || !(co || c8) || !tt || out[kind]) continue;
      const entry = sd[0] + 8, size = m.getUint32(entry), tag = name(m, entry + 4), ts = m.getUint32(md[0] + (m.getUint8(md[0]) ? 20 : 12)), T = { ts, tag };
      if (kind === "vide") {
        for (const [k, x, y] of boxes(m, entry + 86, entry + size)) if (k === "avcC" || k === "hvcC") { T.desc = new Uint8Array(m.buffer.slice(x, y)); T.box = k; }
        if (!T.desc) continue; const d = T.desc; T.w = m.getUint16(entry + 32); T.h = m.getUint16(entry + 34);
        if (T.box === "avcC") T.codec = "avc1." + hex(d[1]) + hex(d[2]) + hex(d[3]);
        else {
          let flags = 0; for (let i = 0; i < 32; i++) if ((d[2 + (i >> 3)] >> (7 - (i & 7))) & 1) flags |= 1 << i; // bit-reversed
          const rest = [...d.slice(6, 12)]; while (rest.length && !rest.at(-1)) rest.pop();
          T.codec = `hvc1.${["", "A", "B", "C"][d[1] >> 6]}${d[1] & 31}.${(flags >>> 0).toString(16)}.${d[1] & 32 ? "H" : "L"}${d[12]}` + rest.map(x => "." + x.toString(16)).join("");
        }
        const M = tk[0] + (m.getUint8(tk[0]) ? 52 : 40), q = o => Math.sign(m.getInt32(M + o)); T.turn = q(0) > 0 ? 0 : q(4) > 0 ? 90 : q(0) < 0 ? 180 : 270;
      } else if (kind === "soun") { T.aac = tag === "mp4a" && config(m, ...sd); if (!T.aac || m.getUint32(sz[0] + 4)) { out.odd = true; continue; } }
      else continue;
      // the edit list: waiting time in front, and what to skip at the start
      T.delay = 0; T.skip = 0; const el = find(m, a, b, "edts", "elst");
      if (el) { const v = m.getUint8(el[0]), n = m.getUint32(el[0] + 4), W = v ? 20 : 12; for (let i = 0; i < n; i++) { const o = el[0] + 8 + W * i, du = v ? Number(m.getBigUint64(o)) : m.getUint32(o), me = v ? Number(m.getBigInt64(o + 8)) : m.getInt32(o + 4); if (me < 0) T.delay += du / scale; else { T.skip = me; T.length = du / scale; break; } } }
      const N = m.getUint32(sz[0] + 8), one = m.getUint32(sz[0] + 4), S = T.samples = Array(N); let time = 0, n = 0;
      for (let i = 0, E = m.getUint32(tt[0] + 4); i < E; i++) { const c = m.getUint32(tt[0] + 8 + 8 * i), du = m.getUint32(tt[0] + 12 + 8 * i); for (let j = 0; j < c && n < N; j++) { S[n] = { n: one || m.getUint32(sz[0] + 12 + 4 * n), t: time, d: du, key: !ss }; time += du; n++; } }
      if (ct) { n = 0; for (let i = 0, E = m.getUint32(ct[0] + 4); i < E; i++) { const c = m.getUint32(ct[0] + 8 + 8 * i), x = m.getInt32(ct[0] + 12 + 8 * i); for (let j = 0; j < c && n < N; j++) S[n++].t += x; } }
      if (ss) for (let i = 0, E = m.getUint32(ss[0] + 4); i < E; i++) S[m.getUint32(ss[0] + 8 + 4 * i) - 1].key = true;
      const o = (co || c8)[0], rows = m.getUint32(sc[0] + 4), C = m.getUint32(o + 4); let r = 0; n = 0; T.chunks = [];
      for (let i = 0; i < C && n < N; i++) { while (r + 1 < rows && m.getUint32(sc[0] + 8 + 12 * (r + 1)) <= i + 1) r++; const l = S.slice(n, n += m.getUint32(sc[0] + 12 + 12 * r)); T.chunks.push({ at: co ? m.getUint32(o + 8 + 4 * i) : Number(m.getBigUint64(o + 8 + 8 * i)), l, n: l.reduce((x, s) => x + s.n, 0) }); }
      T.bytes = S.reduce((x, s) => x + s.n, 0); T.secs = time / ts; out[kind] = T;
    }
    return out;
  }
  async function* data(f, T, from) { // every sample's bytes, a little of the file at a time; from: a sample to start at
    let skip = from ? T.samples.indexOf(from) : 0, i = 0; while (skip >= T.chunks[i]?.l.length) skip -= T.chunks[i++].l.length;
    for (; i < T.chunks.length; i += 8) { const set = T.chunks.slice(i, i + 8), got = await Promise.all(set.map(c => f.slice(c.at, c.at + c.n).arrayBuffer())); for (let j = 0; j < set.length; j++) { let p = 0; for (const s of set[j].l) { if (skip) skip--; else yield [s, new Uint8Array(got[j], p, s.n)]; p += s.n; } } }
  }
  async function encoder(width, height, bitrate, fps) {
    for (const codec of ["avc1.640034", "avc1.640033", "avc1.64002a", "avc1.640028", "avc1.4d0034", "avc1.42e034", "avc1.42e02a", "avc1.42e01f"]) {
      const enc = { codec, width, height, bitrate: Math.round(bitrate), framerate: Math.round(fps), latencyMode: "quality", avc: { format: "avc" } };
      try { if ((await VideoEncoder.isConfigSupported(enc)).supported) return enc; } catch { }
    }
  }
  const bits = (v, w, h, fps, part = 1) => Math.min(6e7, Math.max(v.bytes * 8 / v.secs * (v.box === "hvcC" ? 1.8 : 1.3) * part, w * h * fps * .12));
  /** What to use for this file, or null when this phone or file can't do it. */
  async function plan(f) {
    try {
      if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") return null;
      const k = await read(f), v = k?.vide; if (!v || k.odd && !k.soun) return null;
      const dec = { codec: v.codec, codedWidth: v.w, codedHeight: v.h, description: v.desc }; if (!(await VideoDecoder.isConfigSupported(dec)).supported) return null;
      const side = v.turn % 180, fps = Math.min(120, v.samples.length / v.secs);
      for (const most of [3840, 1920]) {
        const z = Math.min(1, most / Math.max(v.w, v.h)), w = Math.round((side ? v.h : v.w) * z / 2) * 2, h = Math.round((side ? v.w : v.h) * z / 2) * 2;
        const enc = await encoder(w, h, bits(v, w, h, fps), fps); if (enc) return { k, v, dec, enc, w, h, fps };
        if (z === 1 && Math.max(v.w, v.h) <= 1920) break;
      }
    } catch (e) { console.warn(e); }
    return null;
  }
  /** The same plan with another size for the picture, or null. Fewer pixels than the source need fewer bits. */
  async function resize(p, W, H) {
    for (const z of W > 720 ? [1, 720 / W] : [1]) { const w = Math.round(W * z / 2) * 2, h = Math.round(H * z / 2) * 2, enc = await encoder(w, h, bits(p.v, w, h, p.fps, Math.min(1, w * h / (p.v.w * p.v.h))), p.fps); if (enc) return { ...p, enc, w, h }; }
    return null;
  }
  const B = (...l) => { const p = l.flat(9).map(x => typeof x === "string" ? new TextEncoder().encode(x) : x), u = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of p) { u.set(x, o); o += x.length; } return u; };
  const u32 = (...l) => { const b = new DataView(new ArrayBuffer(4 * l.length)); l.forEach((v, i) => b.setUint32(4 * i, v)); return new Uint8Array(b.buffer); }, u16 = (...l) => new Uint8Array(l.flatMap(v => [v >> 8 & 255, v & 255]));
  const box = (k, ...l) => { const b = B(...l); return B(u32(b.length + 8), k, b); }, runs = l => { const o = []; for (const v of l) if (o.length && o.at(-1)[1] === v) o.at(-1)[0]++; else o.push([1, v]); return o; }, Z = n => new Uint8Array(n);
  const ONE = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
  function trak(id, T, offs) { // T: {ts, sizes, durs, cts?, keys?, entry, groups, delay, skip, w, h}
    const total = T.durs.reduce((a, b) => a + b, 0), shown = Math.round((T.shown ?? (total - T.skip) / T.ts) * 1000), wait = Math.round(T.delay * 1000), snd = !T.w;
    const edits = [...(wait > 0 ? [u32(wait, 0xFFFFFFFF, 0x10000)] : []), u32(shown, T.skip, 0x10000)], st = runs(T.durs), cs = T.cts?.some(x => x) ? runs(T.cts) : null;
    return box("trak", box("tkhd", u32(7, 0, 0, id, 0, shown + wait, 0, 0), u16(0, snd ? 1 : 0, snd ? 0x100 : 0, 0), ONE, u32((T.w || 0) * 65536, (T.h || 0) * 65536)), box("edts", box("elst", u32(0, edits.length), edits)),
      box("mdia", box("mdhd", u32(0, 0, 0, T.ts, total), u16(0x55C4, 0)), box("hdlr", u32(0, 0), snd ? "soun" : "vide", Z(12), snd ? "Sound\0" : "Video\0"),
        box("minf", snd ? box("smhd", Z(8)) : box("vmhd", u32(1), Z(8)), box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))),
          box("stbl", box("stsd", u32(0, 1), T.entry), box("stts", u32(0, st.length), st.map(r => u32(...r))), cs ? box("ctts", u32(0x1000000, cs.length), cs.map(([n, v]) => u32(n, v >>> 0))) : [], T.keys ? box("stss", u32(0, T.keys.length), T.keys.map(k => u32(k))) : [],
            box("stsc", u32(0, T.groups.length), T.groups.map((n, i) => u32(i + 1, n, 1))), box("stsz", u32(0, 0, T.sizes.length), T.sizes.map(n => u32(n))), box("co64", u32(0, offs.length), offs.map(o => u32(Math.floor(o / 2 ** 32), o >>> 0)))))));
  }
  /** draw(ctx, seconds) adds to the frame. p.paint(ctx, pic), if there, places the picture with pic(ctx, x, y, w, h). cut, from Cuts.fit, leaves parts out; the seconds are then those of the new video. snd, from Sound.make, goes in place of the original sound. Returns an MP4 Blob. */
  async function make(f, p, draw, step, live, cut, snd) {
    const { v, k, w, h } = p, canvas = new OffscreenCanvas(w, h), g = canvas.getContext("2d", { alpha: false }); g.imageSmoothingQuality = "high";
    const got = []; let desc, bad, done = 0, last = -1e9; const from = v.skip / v.ts, stopAt = v.length ? v.length + .001 : Infinity, wait = cut ? 0 : v.delay;
    // the picture on screen where a cut ends may have begun inside it: that one is shown right after the cut
    const hold = new Map(); if (cut) { const l = v.samples.map(s => Math.round(s.t / v.ts * 1e6)).sort((a, b) => a - b), when = x => x / 1e6 - from + v.delay; for (const [a, b, last] of cut.cuts) { const i = last ? -1 : l.findLastIndex(x => when(x) <= b); if (i >= 0 && when(l[i]) >= a && when(l[i + 1] ?? Infinity) - b > .005) hold.set(l[i], b); } }
    const place = (stamp, s) => { if (!cut) return s; if (hold.has(stamp)) return cut.shift(hold.get(stamp)); s += v.delay; return cut.cuts.some(([a, b, last]) => s >= a && (s < b || last)) ? null : cut.shift(s); }; // null: cut out
    const enc = new VideoEncoder({ error: e => { bad ||= e; }, output(c, meta) { if (meta?.decoderConfig?.description) desc ||= new Uint8Array(ArrayBuffer.isView(meta.decoderConfig.description) ? meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset, meta.decoderConfig.description.byteOffset + meta.decoderConfig.description.byteLength) : meta.decoderConfig.description); const b = new Uint8Array(c.byteLength); c.copyTo(b); got.push({ b: new Blob([b]), n: b.length, t: c.timestamp, key: c.type === "key" }); } });
    const dec = new VideoDecoder({ error: e => { bad ||= e; }, output(fr) {
      try {
        const s = fr.timestamp / 1e6 - from; if (bad || s < -.0005 || s > stopAt) return;
        const to = place(fr.timestamp, s); done++; if (to === null) return;
        const pic = (g, x, y, w, h) => { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(v.turn * Math.PI / 180); const [a, b] = v.turn % 180 ? [h, w] : [w, h]; g.drawImage(fr, -a / 2, -b / 2, a, b); g.restore(); }; if (p.paint) p.paint(g, pic); else pic(g, 0, 0, w, h); draw(g, to + wait);
        const o = new VideoFrame(canvas, { timestamp: Math.round(Math.max(0, to) * 1e6) }), key = to - last >= 2; if (key) last = to; enc.encode(o, { keyFrame: key }); o.close(); step(done / v.samples.length);
      } catch (e) { bad ||= e; } finally { fr.close(); }
    } });
    const rest = () => new Promise(r => setTimeout(r, 4));
    try {
      enc.configure(p.enc); dec.configure(p.dec);
      for await (const [s, b] of data(f, v)) { dec.decode(new EncodedVideoChunk({ type: s.key ? "key" : "delta", timestamp: Math.round(s.t / v.ts * 1e6), data: b })); while (!bad && live() && (dec.decodeQueueSize > 12 || enc.encodeQueueSize > 8)) await rest(); if (!live()) throw new Error("stopped"); if (bad) throw bad; }
      await dec.flush(); await enc.flush(); if (bad) throw bad; if (!got.length || !desc) throw new Error("nothing came out");
    } finally { for (const c of [dec, enc]) if (c.state !== "closed") c.close(); }
    const ts = 90000, at = got.map(c => Math.round(c.t * .09)), order = [...at].sort((a, b) => a - b), t0 = order[0], n = at.length, typical = n > 1 ? Math.round((order[n - 1] - t0) / (n - 1)) : 3000;
    const V = { ts, w, h, sizes: got.map(c => c.n), durs: order.map((x, i) => i + 1 < n ? order[i + 1] - x : typical), cts: at.map((x, i) => x - order[i]), keys: got.flatMap((c, i) => c.key ? [i + 1] : []), delay: wait + t0 / ts, skip: 0, blobs: got.map(c => c.b), groups: [], start: [] };
    V.entry = box("avc1", Z(6), u16(1), Z(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), Z(32), u16(24, 0xFFFF), box("avcC", desc), box("colr", "nclx", u16(1, 1, 1), Z(1)));
    const tracks = [V], a = snd || k.soun;
    if (a) {
      const left = l => cut && !snd ? l.filter((_, i) => !cut.drop.has(i)) : l, A = { ts: a.ts, sizes: left(a.samples).map(s => s.n), durs: left(a.samples).map(s => s.d), delay: a.delay, skip: a.skip, shown: a.shown ?? (!cut && a.length ? Math.min(a.length, a.secs - a.skip / a.ts) : undefined), blobs: snd?.blobs || [], groups: [] }, c = a.aac, tag = (t, ...l) => { const b = B(...l); return B(new Uint8Array([t, b.length]), b); };
      if (!snd) for (const ch of a.chunks) { let o = ch.at; for (const s of ch.l) { A.blobs.push(f.slice(o, o + s.n)); o += s.n; } } A.blobs = left(A.blobs); // the original bytes
      const avg = Math.round(a.bytes * 8 / a.secs); A.entry = box("mp4a", Z(6), u16(1), Z(8), u16(c.ch === 7 ? 8 : c.ch, 16, 0, 0), u32(a.ts < 65536 ? a.ts * 65536 : 0), box("esds", u32(0), tag(3, u16(1), Z(1), tag(4, new Uint8Array([0x40, 0x15, 0, 0, 0]), u32(avg, avg), tag(5, c.raw)), tag(6, new Uint8Array([2])))));
      tracks.push(A);
    }
    // the picture and the sound alternate, a second of each
    const plan = []; for (const T of tracks) { T.i = 0; T.t = 0; } for (let s = 1; tracks.some(T => T.i < T.sizes.length); s++) for (const T of tracks) { const i = T.i; let n = 0; while (T.i < T.sizes.length && T.t < s * T.ts) { T.t += T.durs[T.i]; n += T.sizes[T.i++]; } if (T.i > i) { T.groups.push(T.i - i); plan.push([T, n, T.blobs.slice(i, T.i)]); } }
    const ms = Math.round(Math.max(...tracks.map(T => T.delay + (T.shown ?? (T.durs.reduce((x, y) => x + y, 0) - T.skip) / T.ts))) * 1000), head = box("ftyp", "isom", u32(512), "isomiso2avc1mp41");
    const moov = base => { const offs = tracks.map(() => []); let o = base; for (const [T, n] of plan) { offs[tracks.indexOf(T)].push(o); o += n; } return box("moov", box("mvhd", u32(0, 0, 0, 1000, ms, 0x10000), u16(0x100, 0), Z(8), ONE, Z(24), u32(tracks.length + 1)), tracks.map((T, i) => trak(i + 1, T, offs[i]))); };
    const size = plan.reduce((x, p) => x + p[1], 0), m = moov(head.length + moov(0).length + 16);
    return new Blob([head, m, u32(1), "mdat", u32(Math.floor((size + 16) / 2 ** 32), (size + 16) >>> 0), ...plan.flatMap(p => p[2])], { type: "video/mp4" });
  }
  return { plan, resize, make, read, data };
})();
