// Takes only the sound out of a video (MP4, MOV, M4A), piece by piece, so a long video never has to fit in the phone's memory.
"use strict";
const Mp4 = (() => {
  const RATE = 16000, view = async (f, a, b) => new DataView(await f.slice(a, b).arrayBuffer());
  const name = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
  function* boxes(d, a, b) { while (a + 8 <= b) { let n = d.getUint32(a), h = 8; if (n === 1) { n = Number(d.getBigUint64(a + 8)); h = 16; } else if (!n) n = b - a; if (n < h) return; yield [name(d, a + 4), a + h, Math.min(b, a + n)]; a += n; } }
  const find = (d, a, b, ...path) => { for (const p of path) { let hit; for (const x of boxes(d, a, b)) if (x[0] === p) { hit = x; break; } if (!hit) return null; [, a, b] = hit; } return [a, b]; };
  function config(d, a, b) { // the AAC settings, inside "esds"
    for (let o = a; o + 12 < b; o++) if (name(d, o) === "esds") {
      let p = o + 8; const len = () => { let n = 0, c; do { c = d.getUint8(p++); n = n << 7 | c & 127; } while (c & 128); return n; };
      while (p < b) {
        const tag = d.getUint8(p++), n = len();
        if (tag === 3) { const f = d.getUint8(p + 2); p += 3 + (f & 128 ? 2 : 0) + (f & 64 ? 1 + d.getUint8(p + 3) : 0) + (f & 32 ? 2 : 0); }
        else if (tag === 4) p += 13;
        else if (tag === 5) { const x = d.getUint16(p); return { kind: x >> 11, hz: x >> 7 & 15, ch: x >> 3 & 15, raw: new Uint8Array(d.buffer.slice(d.byteOffset + p, d.byteOffset + p + n)) }; }
        else p += n;
      }
    }
    return null;
  }
  async function track(f) {
    for (let at = 0; at + 8 <= f.size;) {
      const d = await view(f, at, at + 16); let n = d.getUint32(0), h = 8; if (n === 1) { n = Number(d.getBigUint64(8)); h = 16; } else if (!n) n = f.size - at;
      if (n < h) return null;
      if (name(d, 4) !== "moov") { at += n; continue; }
      const m = await view(f, at + h, at + n);
      for (const [k, a, b] of boxes(m, 0, m.byteLength)) {
        if (k !== "trak") continue;
        const hd = find(m, a, b, "mdia", "hdlr"), st = find(m, a, b, "mdia", "minf", "stbl"); if (!hd || !st || name(m, hd[0] + 8) !== "soun") continue;
        const g = k => find(m, ...st, k), sd = g("stsd"), sz = g("stsz"), sc = g("stsc"), co = g("stco"), c8 = g("co64");
        const c = sd && name(m, sd[0] + 12) === "mp4a" && config(m, ...sd); if (!c || c.hz > 12 || !c.ch || c.ch > 7 || ![2, 5, 29].includes(c.kind) || !sz || !sc || !(co || c8) || m.getUint32(sz[0] + 4)) continue;
        const o = (co || c8)[0], chunks = [], rows = m.getUint32(sc[0] + 4), total = m.getUint32(o + 4); let r = 0, s = 0;
        for (let i = 0; i < total; i++) {
          while (r + 1 < rows && m.getUint32(sc[0] + 8 + 12 * (r + 1)) <= i + 1) r++;
          const sizes = []; for (let j = m.getUint32(sc[0] + 12 + 12 * r); j-- && s < m.getUint32(sz[0] + 8);) sizes.push(m.getUint32(sz[0] + 12 + 4 * s++));
          chunks.push({ at: co ? m.getUint32(o + 8 + 4 * i) : Number(m.getBigUint64(o + 8 + 8 * i)), sizes });
        }
        // silence the encoder put in front, which players skip
        const el = find(m, a, b, "edts", "elst"), md = find(m, a, b, "mdia", "mdhd"); let skip = 0;
        if (el && md && !m.getUint8(el[0]) && !m.getUint8(md[0])) for (let i = 0; i < m.getUint32(el[0] + 4); i++) { const at = m.getInt32(el[0] + 12 + 12 * i); if (at >= 0) { skip = Math.round(at / m.getUint32(md[0] + 12) * RATE); break; } }
        return { ...c, chunks, skip: skip < RATE / 4 ? skip : 0 };
      }
      return null;
    }
    return null;
  }
  /** 16 kHz mono sound, or null when this isn't a file of this kind. step(0..1) reports progress. */
  async function sound(f, step) {
    if (f.size < 16 || name(await view(f, 0, 12), 4) !== "ftyp" && !/\.(mov|mp4|m4v|m4a)$/i.test(f.name)) return null;
    const k = await track(f); if (!k) return null;
    const HZ = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350][k.hz], out = [], most = 300 * HZ / 1024; // five minutes at a time
    let parts = [], frames = 0;
    const flush = async () => {
      if (!frames) return;
      const b = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await new Blob(parts).arrayBuffer()); parts = []; frames = 0;
      const a = b.getChannelData(0).slice(), n = b.numberOfChannels; for (let c = 1; c < n; c++) { const x = b.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] += x[i]; } if (n > 1) for (let i = 0; i < a.length; i++) a[i] /= n;
      out.push(a);
    };
    for (let i = 0; i < k.chunks.length; i += 32) {
      const set = k.chunks.slice(i, i + 32), got = await Promise.all(set.map(c => f.slice(c.at, c.at + c.sizes.reduce((x, y) => x + y, 0)).arrayBuffer()));
      set.forEach((c, j) => { let p = 0; for (const n of c.sizes) { const l = n + 7; parts.push(new Uint8Array([255, 241, 64 | k.hz << 2 | k.ch >> 2, (k.ch & 3) << 6 | l >> 11, l >> 3 & 255, (l & 7) << 5 | 31, 252]), new Uint8Array(got[j], p, n)); p += n; frames++; } });
      if (frames >= most) await flush(); step?.(Math.min(1, (i + 32) / k.chunks.length));
    }
    await flush(); const all = new Float32Array(out.reduce((n, a) => n + a.length, 0)); let p = 0; for (const a of out) { all.set(a, p); p += a.length; } return all.length > k.skip ? all.slice(k.skip) : null;
  }
  return { sound, parts: { boxes, find, name, view, config } };
})();
