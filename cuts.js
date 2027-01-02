// Finds the silences (and the places of chosen words) in a video, and which sound frames and seconds go with them. Nothing here touches the file itself.
"use strict";
const Cuts = (() => {
  const RATE = 16000, STEP = 320, KEEP = .15, LEAST = .5; // 20 ms steps; seconds left beside speech; shorter pauses stay
  /** What to cut, as [start, end] in the sound's own seconds. Silences: no timed line there, and quiet next to the speech.
   *  um: words to take out too, from Words.spots; the pauses around those then count as one silence. */
  function find(a, lines, quiet = true, um = []) {
    const n = Math.floor(a.length / STEP), lv = new Float32Array(n), said = new Uint8Array(n), sec = STEP / RATE;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = i * STEP; j < (i + 1) * STEP; j++) s += a[j] * a[j]; lv[i] = Math.sqrt(s / STEP); }
    for (const { at } of lines) said.fill(1, Math.max(0, Math.floor(at[0] / sec)), Math.max(0, Math.ceil(at[1] / sec)));
    const mid = (l, p) => l.sort()[Math.floor(l.length * p)] || 0, speech = mid(lv.filter((_, i) => said[i]), .6), floor = mid(lv.slice(), .1);
    // a noisy room raises the limit, but never close to the speech: words the model missed, and music, must stay
    const limit = Math.min(speech * .12, Math.max(speech * .03, floor * 2.5)), out = [];
    // the model's word times are a little off: go out from the word to where it's quiet, or between two joined words to the quietest step
    const low = (i, j) => { let b = i; for (; i <= j; i++) if (lv[i] < lv[b]) b = i; return b; }, step = s => Math.max(0, Math.min(n - 1, Math.round(s / sec)));
    for (const f of um) {
      const s = step(f.s), e = Math.max(s + 1, step(f.e)), in2 = Math.min(2, e - s >> 1), lo = Math.min(s, Math.max(s - 15, step(f.from - .06))), hi = Math.max(e, Math.min(e + 15, step(f.to + .06)));
      let i = s + in2, j = e - in2; while (i > lo && lv[i] >= limit) i--; while (j < hi && lv[j] >= limit) j++;
      if (lv[i] >= limit) i = low(Math.max(lo, s - 5), s + in2); if (lv[j] >= limit) j = low(e - in2, hi); // the model ends words early
      if (j <= i) { i = low(Math.max(lo, s - 5), s); j = low(e, hi); } // a very short word with a quiet middle
      if (j > i) { out.push([i * sec, (j + 1) * sec]); said.fill(0, step(f.from), step(f.to) + 1); said.fill(0, i, j + 1); f.i = i; f.j = j + 1; }
    }
    for (const f of um) if (f.j) lv.fill(0, f.i, f.j);
    for (let i = 0; quiet && i < n;) {
      if (said[i] || lv[i] >= limit) { i++; continue; }
      const from = i; while (i < n && !said[i] && lv[i] < limit) i++;
      if ((i - from) * sec >= LEAST) out.push([from ? from * sec + KEEP : 0, i < n ? i * sec - KEEP : Infinity]);
    }
    return out.sort((x, y) => x[0] - y[0]).reduce((l, r) => { const p = l.at(-1); if (p && r[0] - p[1] < .06) p[1] = Math.max(p[1], r[1]); else l.push(r); return l; }, []);
  }
  /** Moves the cuts to whole AAC frames of track T (from Movie.read). Returns {drop, cuts, secs, shift} or null. */
  function fit(T, quiet) {
    if (T.skip / T.ts >= .25) return null; // mp4.js doesn't take such a start off, so the times wouldn't match
    const drop = new Set(), cuts = [], S = T.samples, end = i => (S[i].t + S[i].d - T.skip) / T.ts + T.delay, start = i => (S[i].t - T.skip) / T.ts + T.delay; let i = 0;
    for (const [a, b] of quiet) {
      while (i < S.length && start(i) < a + T.delay - 1e-6) i++;
      const from = i; while (i < S.length && end(i) <= b + T.delay + 1e-6) drop.add(i++);
      if (i > from) cuts.push([start(from), end(i - 1), i === S.length]);
    }
    const shift = s => { let gone = 0; for (const [a, b] of cuts) if (s > a) gone += Math.min(s, b) - a; return s - gone; };
    return { drop, cuts, shift, secs: cuts.reduce((n, [a, b]) => n + b - a, 0) };
  }
  return { find, fit };
})();
