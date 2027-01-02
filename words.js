// The time of each word in a timed line, and the fillers among them. A line from a recording keeps its words' times in
// "w": [start, end, start, end…] in hundredths of a second from the line's start. "o" is the text as it was heard, kept
// once the line is edited, so the times can always be matched to the words as they are now.
"use strict";
const Words = (() => {
  const split = s => s.match(/\S+/g) || [], bare = s => s.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "").toLowerCase();
  const spread = (ws, a, b, sure = false) => { const all = ws.reduce((n, w) => n + w.length, 0); let at = a; return ws.map(t => { const s = at; at += (b - a) * t.length / all; return { t, s, e: at, sure }; }); };
  /** The line's words now: [{t, s, e, sure}] in seconds. sure: the time was heard, not worked out. */
  function of({ t, at, w, o }) {
    const now = split(t), was = split(o ?? t); if (!now.length) return [];
    if (!w || w.length !== was.length * 2) return spread(now, at[0], at[1]); // saved before word times were kept
    const old = was.map((t, i) => ({ t, s: at[0] + w[2 * i] / 100, e: at[0] + w[2 * i + 1] / 100, sure: true })); if (o === undefined) return old;
    // words that stayed (the longest common run of both), then whatever lies between two of them
    const A = was.map(bare), B = now.map(bare), n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), out = [];
    for (let i = n; i--;) for (let j = m; j--;) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const between = (i, i2, j, j2) => { // old words i…i2 became new words j…j2
      const ws = now.slice(j, j2), prev = out.at(-1), next = old[i2]; if (!ws.length) return;
      if (i2 - i === ws.length) return ws.forEach((t, k) => out.push({ ...old[i + k], t }));
      if (i2 > i) return out.push(...spread(ws, old[i].s, old[i2 - 1].e, ws.length === 1));
      let a = prev ? prev.e : at[0], b = next ? next.s : Math.max(a, at[1]); // new words go in the pause there, or share with a neighbour
      if (b - a < .12 * ws.length) { if (prev) { b = Math.max(b, a); a = prev.e = (prev.s + prev.e) / 2; } else if (next) b = next.s = (next.s + next.e) / 2; }
      out.push(...spread(ws, a, b));
    };
    let i = 0, j = 0, pi = 0, pj = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { between(pi, i, pj, j); out.push(old[i].t === now[j] ? old[i] : { ...old[i], t: now[j] }); pi = ++i; pj = ++j; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    between(pi, n, pj, m); return out;
  }
  const SURE = /^(?:[እዕኧ]+|u+h*m+|[ua]+h+|erm?|h+m+)$/, MAYBE = /^(?:[እዕኧ]+[ህሕኅም]+|[እዕ]ንትን+|[አኣዐዓ]+)$/; // the second kind can be real words; so can "a," (the model writes some uhs so)
  /** Possible fillers of lines that have ws: [{w, s, e, tick, before, after}], tick being a good guess. */
  function fillers(lines) {
    const all = lines.flatMap(l => l.ws), say = l => l.map(w => w.t).join(" ");
    // not እ. ኤ. አ., እ. አ. አ. and ዓ. ም.; the app turns "እ." into "እ።"
    const one = w => /^\p{Script=Ethiopic}[.።]$/u.test(w?.t || ""), by = i => bare(all[i]?.t || ""), abbr = (w, i) => by(i + 1) === "ኤ" || by(i - 1) === "ኤ" || by(i + 1) === "ም" || one(w) && (one(all[i + 1]) || one(all[i - 1]));
    return all.flatMap((w, i) => {
      const b = bare(w.t).replace(/[-–…]/g, ""), tick = SURE.test(b), no = abbr(w, i) || /^[A-Z]{2}/.test(w.t); if (!tick && !MAYBE.test(b) && !/^a[,.…]+$/i.test(w.t) || no) return []; // ER is no "er"
      return [{ w, tick, before: say(all.slice(Math.max(0, i - 3), i)), after: say(all.slice(i + 1, i + 4)) }];
    });
  }
  /** Where the chosen words (a Set) are in the sound, neighbours together: [{s, e, from, to}], from and to being the words around. */
  function spots(lines, gone) {
    const all = lines.flatMap(l => l.ws), out = []; let last = -9;
    all.forEach((w, i) => { if (!gone.has(w)) return; const to = all[i + 1]?.s ?? Infinity, g = out.at(-1); if (last === i - 1 && w.s - g.e < .3) { g.e = w.e; g.to = to; } else out.push({ s: w.s, e: w.e, from: all[i - 1]?.e ?? 0, to }); last = i; });
    return out;
  }
  /** The lines without the chosen words. The lines given stay as they are. */
  function without(lines, gone) {
    return lines.flatMap(l => {
      if (!l.ws.some(w => gone.has(w))) return [l]; const ws = []; let big = false;
      for (const w of l.ws) {
        if (!gone.has(w)) { ws.push(big ? { ...w, t: w.t[0].toUpperCase() + w.t.slice(1) } : w); big = false; continue; }
        if (/^[A-Z]/.test(w.t)) big = true; const p = ws.at(-1), end = w.t.match(/[።.?!]$/)?.[0]; if (p && end && !/[።.?!]$/.test(p.t)) ws[ws.length - 1] = { ...p, t: p.t.replace(/[,፣፤]$/, "") + end };
      }
      return ws.length ? [{ ...l, t: ws.map(w => w.t).join(" "), ws }] : [];
    });
  }
  /** Which word is being said at s, or -1. Short pauses keep the last one, so it doesn't flicker. */
  const now = (ws, s) => { const i = ws.findLastIndex(w => w.s <= s + .001); return i >= 0 && s < ws[i].e + .35 ? i : -1; };
  return { of, fillers, spots, without, now };
})();
