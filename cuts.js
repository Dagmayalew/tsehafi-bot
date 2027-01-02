// Finds the silences in a video, and which sound frames and seconds go with them. Nothing here touches the file itself.
"use strict";
const Cuts = (() => {
  const RATE = 16000, STEP = 320, KEEP = .15, LEAST = .5; // 20 ms steps; seconds left beside speech; shorter pauses stay
  /** Silences as [start, end] in the sound's own seconds: no timed line there, and quiet next to the speech. */
  function find(a, lines) {
    const n = Math.floor(a.length / STEP), lv = new Float32Array(n), said = new Uint8Array(n), sec = STEP / RATE;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = i * STEP; j < (i + 1) * STEP; j++) s += a[j] * a[j]; lv[i] = Math.sqrt(s / STEP); }
    for (const { at } of lines) said.fill(1, Math.max(0, Math.floor(at[0] / sec)), Math.max(0, Math.ceil(at[1] / sec)));
    const mid = (l, p) => l.sort()[Math.floor(l.length * p)] || 0, speech = mid(lv.filter((_, i) => said[i]), .6), floor = mid(lv.slice(), .1);
    // a noisy room raises the limit, but never close to the speech: words the model missed, and music, must stay
    const limit = Math.min(speech * .12, Math.max(speech * .03, floor * 2.5)), out = [];
    for (let i = 0; i < n;) {
      if (said[i] || lv[i] >= limit) { i++; continue; }
      const from = i; while (i < n && !said[i] && lv[i] < limit) i++;
      if ((i - from) * sec >= LEAST) out.push([from ? from * sec + KEEP : 0, i < n ? i * sec - KEEP : Infinity]);
    }
    return out;
  }
  /** Moves the silences to whole AAC frames of track T (from Movie.read). Returns {drop, cuts, secs, shift} or null. */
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
