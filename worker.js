// Speech recognition off the main thread. The engine is TinyASR (WebAssembly); this file only moves sound in and words out.
"use strict";
let x, vad, S = 0;
const models = {};
const mem = () => new Uint8Array(x.memory.buffer);
const str = p => { const m = mem(); let e = p; while (m[e]) e++; return new TextDecoder().decode(m.slice(p, e)); };
const put = b => { const p = x.tinyasr_alloc(b.length); mem().set(b, p); return p; };
function check(make) { // calls that report a problem through an error buffer
  const err = x.tinyasr_alloc(512); mem()[err] = 0;
  const p = make(err, 512), text = str(err); x.tinyasr_dealloc(err, 512);
  if (!p) throw new Error(text || "engine error");
  return p;
}
function pcm(a, f) {
  const p = x.tinyasr_alloc(a.length * 4);
  new Float32Array(x.memory.buffer, p, a.length).set(a);
  try { return f(p); } finally { x.tinyasr_dealloc(p, a.length * 4); }
}
// Greedy search (beam 1): the default beam search can drop whole Amharic sentences when the sound is noisy or compressed.
const BEAM = 1;
function withLang(lang, f) { const b = new TextEncoder().encode(lang + "\0"), p = put(b); try { return f(p); } finally { x.tinyasr_dealloc(p, b.length); } }
function finish() {
  if (!S) return;
  const ev = JSON.parse(str(x.tinyasr_session_finish(S)));
  x.tinyasr_session_free(S); S = 0;
  postMessage({ type: "events", ev });
}
onmessage = ({ data: m }) => {
  try {
    if (m.type === "init") {
      x = new WebAssembly.Instance(new WebAssembly.Module(m.wasm), { env: { now: () => performance.now() / 1000 } }).exports;
      vad = new Uint8Array(m.vad);
    } else if (m.type === "model") {
      if (!models[m.lang]) {
        const b = new Uint8Array(m.buf), a = put(b), v = put(vad);
        try { models[m.lang] = check((e, n) => x.tinyasr_load(a, b.length, v, vad.length, e, n)); }
        finally { x.tinyasr_dealloc(a, b.length); x.tinyasr_dealloc(v, vad.length); }
      }
      postMessage({ type: "model", lang: m.lang });
    } else if (m.type === "start") {
      if (S) { x.tinyasr_session_free(S); S = 0; }
      S = withLang(m.lang, l => check((e, n) => x.tinyasr_session_new(models[m.lang], l, x.tinyasr_clock(), BEAM, 0, e, n)));
    } else if (m.type === "audio") {
      if (!S) return;
      const ev = JSON.parse(str(pcm(m.a, p => x.tinyasr_session_push(S, p, m.a.length))));
      postMessage({ type: "events", ev, n: m.a.length });
    } else if (m.type === "stop") {
      finish(); postMessage({ type: "done" });
    } else if (m.type === "file") {
      const f = withLang(m.lang, l => check((e, n) => x.tinyasr_file_new(models[m.lang], l, BEAM, e, n)));
      const drain = () => { for (let r; (r = x.tinyasr_file_next(f));) postMessage({ type: "events", ev: [{ type: "commit", words: JSON.parse(str(r)) }] }); };
      try {
        for (let o = 0; o < m.a.length; o += 80000) {
          const c = m.a.subarray(o, o + 80000);
          pcm(c, p => x.tinyasr_file_push(f, p, c.length)); drain();
          postMessage({ type: "progress", at: Math.min(1, (o + 80000) / m.a.length) });
        }
        x.tinyasr_file_finish(f); drain();
      } finally { x.tinyasr_file_free(f); }
      postMessage({ type: "done" });
    }
  } catch (e) { S = 0; postMessage({ type: "error", text: String(e && e.message || e) }); }
};
