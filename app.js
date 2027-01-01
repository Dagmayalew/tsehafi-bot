"use strict";
const $ = s => document.querySelector(s), el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; };
const TEXT = {
  am: { untitled: "ርእስ የሌለው ሰነድ", title: "ርእስ ይጻፉ", chapter: "ምዕራፍ", type: "በእጅ ይጻፉ", chHint: "የምዕራፉ ርእስ", pHint: "እዚህ ይጻፉ…",
    e1: "እርስዎ ይናገሩ፣ እኔ እጽፋለሁ", e2: "ማይኩን ነክተው ይናገሩ። ድምፅዎ ከስልክዎ አይወጣም።", get: "የድምፅ ሞዴሉን ያውርዱ", getNote: "{0} MB፣ አንድ ጊዜ ብቻ", loading: "እየወረደ ነው… {0}%", opening: "ሞዴሉ እየተከፈተ ነው…",
    speak: "በ{0} ይናገሩ", swap: "በ{0} ልናገር", am: "አማርኛ", en: "እንግሊዝኛ", hear: "እየሰማሁ ነው… ሲጨርሱ ይንኩ", finish: "እየጻፍኩ ነው…", again: "በ{0} እንደገና ልስማው?", none: "ንግግር አልሰማሁም። ወደ ማይኩ ቀረብ ብለው ይናገሩ።",
    micNo: "ማይኩን ለመጠቀም ፈቃድ የለም። በስልክዎ ቅንብሮች ውስጥ ይፍቀዱ።", micBad: "ማይኩ ሊከፈት አልቻለም።", quiet: "ከማይኩ ድምፅ እየመጣ አይደለም።", netNo: "ማውረድ አልተቻለም። የኢንተርኔት ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።", oops: "አልተሳካም። እንደገና ይሞክሩ።", badFile: "ይህን ፋይል መክፈት አልተቻለም። የድምፅ ፋይል (m4a፣ mp3 ወይም wav) ይምረጡ።", full: "የስልክዎ ማከማቻ ሞልቷል። ፋይሉን ካወጡ በኋላ አንድ ሰነድ ይሰርዙ።",
    docs: "ሰነዶች", newDoc: "አዲስ ሰነድ", words: "{0} ቃላት", gone: "ተሰርዟል።", undo: "ይመለስ", out: "ፋይል ያውጡ", word: "የWord ፋይል", part: "የWord ፋይል፣ ክፍል {0}", txt: "የጽሑፍ ፋይል", copy: "ሁሉንም ይቅዱ", copied: "ተቀድቷል።", outShare: "«Save to Files» ብለው ያስቀምጡት፣ ወይም በቴሌግራም ለሰው ይላኩት።", outTg: "ፋይሉ በስልክዎ ብራውዘር ይከፈታል፤ እዚያ ያስቀምጡት። ጽሑፍዎ ወደ ምንም ሰርቨር አይላክም።", outEmpty: "ሰነዱ ባዶ ነው። መጀመሪያ ይናገሩ ወይም ይጻፉ።",
    save: "ፋይሉን ያስቀምጡ", ready: "ፋይልዎ ዝግጁ ነው", opts: "ቅንብሮች", ui: "የመተግበሪያው ቋንቋ", speech: "የምናገርበት ቋንቋ", font: "የፊደል ዓይነት", size: "የፊደል መጠን", space: "የመስመር ክፍተት", split: "ረዘም ያለ ዝምታ አዲስ አንቀጽ ይጀምር", fromFile: "የድምፅ ፋይል ወደ ጽሑፍ ይቀይሩ",
    about: "ሰነዶችዎ የሚቀመጡት በዚህ ስልክ ላይ ብቻ ነው። የመተግበሪያው ወይም የብራውዘሩ መረጃ ከተሰረዘ ሰነዶችዎም ይጠፋሉ፤ ስለዚህ በየጊዜው ፋይል አውጥተው ያስቀምጡ። የድምፅ ሞተር፦ TinyASR (Apache 2.0)።", close: "ይዝጉ", micL: "ለመናገር ይንኩ", stopL: "ለማቆም ይንኩ", old: "ብራውዘርዎ የቆየ ስሪት ነው። Chrome ወይም Safariን አዘምነው እንደገና ይሞክሩ።" },
  en: { untitled: "Untitled", title: "Title", chapter: "Chapter", type: "Type", chHint: "Chapter title", pHint: "Write here…",
    e1: "Speak, and it writes", e2: "Tap the microphone and talk. Your voice never leaves your phone.", get: "Download the speech model", getNote: "{0} MB · only once", loading: "Downloading… {0}%", opening: "Opening the model…",
    speak: "Speak {0}", swap: "Speak {0} instead", am: "Amharic", en: "English", hear: "Listening… tap to stop", finish: "Finishing…", again: "Hear it as {0}", none: "I didn't hear any speech. Try closer to the microphone.",
    micNo: "The microphone isn't allowed. Allow it in your phone's settings.", micBad: "The microphone didn't open.", quiet: "No sound is coming from the microphone.", netNo: "The download failed. Check your internet and try again.", oops: "That didn't work. Please try again.", badFile: "This file couldn't be opened. Choose a sound file (m4a, mp3 or wav).", full: "This phone's storage is full. Get your file, then delete a document.",
    docs: "Documents", newDoc: "New document", words: "{0} words", gone: "Removed.", undo: "Undo", out: "Get the file", word: "Word file", part: "Word file, part {0}", txt: "Text file", copy: "Copy all text", copied: "Copied.", outShare: "Choose Save to Files, or send it to someone on Telegram.", outTg: "The file opens in your browser; save it there. Your text isn't sent to any server.", outEmpty: "The document is empty.",
    save: "Save the file", ready: "Your file is ready", opts: "Options", ui: "App language", speech: "I speak", font: "File font", size: "Font size", space: "Line spacing", split: "Long pause starts a paragraph", fromFile: "Turn an audio file into text",
    about: "Your documents are kept only on this phone. Deleting the app's or browser's data deletes them, so save files as you go. Speech engine: TinyASR (Apache 2.0).", close: "Close", micL: "Speak", stopL: "Stop", old: "This browser is too old. Update Chrome or Safari and try again." },
};
const FONTS = ["Ebrima", "Nyala", "Abyssinica SIL", "Noto Serif Ethiopic"];
const MB = { am: 35, en: 32 };
const ICON = { mic: '<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>', get: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

// ---------- saved state: one localStorage entry per document
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const app = { ui: "en", speech: "am", font: FONTS[0], size: 12, space: 150, split: true, open: "", ...read("app", {}) };
if (!app.picked) app.ui = "en"; // English until the writer picks a language: early versions saved Amharic without asking
let doc;
const t = (k, ...a) => a.reduce((s, v, i) => s.replace(`{${i}}`, v), TEXT[app.ui][k]);
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { note(t("full"), { bad: true }); return false; } }
const saveApp = () => store("app", app), saveDoc = () => { doc.at = Date.now(); store("doc:" + doc.id, doc); };
const allDocs = () => Object.keys(localStorage).filter(k => k.startsWith("doc:")).map(k => read(k)).filter(Boolean).sort((a, b) => b.at - a.at);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const words = d => d.items.reduce((n, i) => n + (i.t.match(/\S+/g) || []).length, 0);
function openDoc(d) { doc = d || { id: uid(), title: "", items: [], at: Date.now() }; app.open = doc.id; saveApp(); take = null; render(); idle(); }

// ---------- the page
function editable(node, hint) { node.contentEditable = "plaintext-only"; if (node.contentEditable !== "plaintext-only") node.contentEditable = "true"; node.dataset.hint = hint; }
function plain(node) { return node.innerText.replace(/\u00a0/g, " ").replace(/\n+$/, "").trim(); }
document.addEventListener("paste", e => { if (!e.target.closest?.("[contenteditable]")) return; e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
function block(i) {
  const n = el(i.h ? "h2" : "p", { textContent: i.t }); n.dataset.id = i.id; editable(n, t(i.h ? "chHint" : "pHint"));
  n.onkeydown = e => { if (e.key === "Enter" && i.h) { e.preventDefault(); n.blur(); } };
  n.oninput = () => { i.t = plain(n); saveDoc(); };
  n.onblur = () => { if (plain(n)) return; const at = doc.items.indexOf(i), had = i.was; if (at < 0) return; doc.items.splice(at, 1); saveDoc(); n.remove(); blank(); if (had) note(t("gone"), { label: t("undo"), run() { i.t = had; doc.items.splice(at, 0, i); saveDoc(); render(); idle(); } }); };
  n.onfocus = () => { Object.defineProperty(i, "was", { value: i.t, configurable: true }); };
  return n;
}
function render() {
  document.documentElement.lang = app.ui; document.title = "ጸሐፊ";
  $("#title").textContent = doc.title; editable($("#title"), t("title"));
  $("#shelf span").textContent = doc.title || t("untitled");
  $("#text").replaceChildren(...doc.items.map(block));
  $("#empty b").textContent = t("e1"); $("#empty span").textContent = t("e2");
  $("#chap span").textContent = t("chapter"); $("#type span").textContent = t("type");
  $("#shelf").ariaLabel = t("docs"); $("#out").ariaLabel = t("out"); $("#opt").ariaLabel = t("opts"); blank();
}
const blank = () => { $("#empty").hidden = doc.items.length > 0 || state === "rec"; };
$("#title").oninput = () => { doc.title = plain($("#title")).replace(/\s+/g, " "); $("#shelf span").textContent = doc.title || t("untitled"); saveDoc(); };
$("#title").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } };
function add(h) { const i = { id: uid(), h, t: "" }; doc.items.push(i); const n = block(i); $("#text").append(n); blank(); n.focus(); n.scrollIntoView({ block: "center" }); }
$("#chap").onclick = () => add(1); $("#type").onclick = () => add(0);

// ---------- messages above the microphone
function note(s, { bad, label, run } = {}) { const n = $("#note"); n.className = bad ? "bad" : ""; n.replaceChildren(s); if (label) { n.append(" ", el("button", { textContent: label, onclick: run })); } }
const other = () => app.speech === "am" ? "en" : "am";
function idle() {
  if (state === "rec" || state === "work") return;
  const m = $("#mic"); m.classList.remove("on"); m.style.removeProperty("--lv"); m.disabled = state === "load";
  if (state === "load") { m.innerHTML = icon("get"); return; }
  const need = !have[app.speech]; m.innerHTML = icon(need ? "get" : "mic"); m.ariaLabel = need ? t("get") : t("micL");
  const swap = { label: t("swap", t(other())), run() { app.speech = other(); saveApp(); idle(); } };
  if (need) note(`${t("get")} (${t(app.speech)}) · ${t("getNote", MB[app.speech] + (ready ? 0 : 3))}`, swap);
  else note(t("speak", t(app.speech)), swap);
}

// ---------- the speech engine
let state = "idle", ready = false, worker, onDone; // idle, load, rec, work
const have = { am: false, en: false }, loaded = {};
const url = f => new URL(f, document.baseURI).href;
const cached = async f => { try { return await (await caches.open("models-1")).match(url(f)); } catch { } };
async function grab(f, step) { // from this phone when it's here, else the network, and keep it
  const c = await cached(f); if (c) return c.arrayBuffer();
  const r = await fetch(url(f)); if (!r.ok) throw new Error("net");
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (let k; !(k = await rd.read()).done;) { parts.push(k.value); n += k.value.length; step?.(n); }
  const size = +r.headers.get("content-length"); if (size && !r.headers.get("content-encoding") && n !== size) throw new Error("net");
  const b = new Blob(parts);
  try { await (await caches.open("models-1")).put(url(f), new Response(b)); navigator.storage?.persist?.(); } catch { }
  return b.arrayBuffer();
}
async function unpack(buf) { const b = new Uint8Array(buf, 0, 2); return b[0] === 31 && b[1] === 139 ? new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : buf; }
async function load(lang) { // true when that language is ready to hear
  if (loaded[lang]) return true;
  if (typeof DecompressionStream === "undefined" || typeof WebAssembly === "undefined") { note(t("old"), { bad: true }); return false; }
  state = "load"; idle(); note(have[lang] ? t("opening") : t("loading", 0));
  try {
    const big = grab(`models/${lang}.gz`, n => note(t("loading", Math.min(99, Math.round(n / MB[lang] / 10485.76)))));
    if (!ready) {
      const [relaxed, vad] = await Promise.all([grab("engine/tinyasr-relaxed.wasm").catch(() => null), grab("models/vad.gz").then(unpack)]);
      const wasm = relaxed && WebAssembly.validate(relaxed) ? relaxed : await grab("engine/tinyasr.wasm");
      worker = new Worker("worker.js"); worker.onmessage = heard; worker.onerror = e => heard({ data: { type: "error", text: e.message } });
      worker.postMessage({ type: "init", wasm, vad }); ready = true;
    }
    const buf = await unpack(await big); note(t("opening"));
    await new Promise((ok, no) => { loaded[lang] = { ok, no }; worker.postMessage({ type: "model", lang, buf }, [buf]); });
    loaded[lang] = have[lang] = true; state = "idle"; idle(); return true;
  } catch (e) { console.error(e); delete loaded[lang]; state = "idle"; idle(); note(t(e.message === "net" || e instanceof TypeError ? "netNo" : "oops"), { bad: true }); return false; }
}

// ---------- from words to paragraphs
let sink, take, behind = 0; // sink: where words go now. take: the last recording, to hear it again in the other language
function newSink(at, hidden) { return { at, hidden, items: [], end: null }; }
// The Amharic model sometimes ends with a Latin full stop, alone or after "።": keep one Amharic mark.
const ETH = "\\u1200-\\u135A", tidy = s => s.replace(/([።፤፣?!])[.,]+$/, "$1").replace(new RegExp(`([${ETH}])\\.$`), "$1።");
function put(ws) {
  for (const w0 of ws) {
    let i = sink.items.at(-1);
    if (/^[.,]+$/.test(w0.text)) { if (i && new RegExp(`[${ETH}]$`).test(i.t) && w0.text[0] === ".") i.t += "።"; else if (i && /[a-z0-9]$/i.test(i.t)) i.t += w0.text; sink.end = w0.end; show(i); continue; }
    const w = { ...w0, text: tidy(w0.text) }, gap = sink.end === null ? 0 : w.start - sink.end;
    // a pause starts a paragraph after a finished sentence; in the middle of one, only a long pause does
    if (!i || (app.split && gap >= (/[።.?!]$/.test(i.t) ? 2 : 5)) || i.t.length > 1500 && /[።.?!]$/.test(i.t)) {
      i = { id: uid(), h: 0, t: "" }; sink.items.push(i);
      if (!sink.hidden) { doc.items.splice(sink.at++, 0, i); const n = block(i); const d = $("#draft"); d ? d.before(n) : $("#text").append(n); }
    }
    i.t += (i.t && !w.join ? " " : "") + w.text; sink.end = w.end;
    show(i);
  }
  if (!sink.hidden) saveDoc();
}
function show(i) { if (i && !sink.hidden) $(`[data-id="${i.id}"]`).textContent = i.t; }
function draft(ws) { let d = $("#draft"); const s = ws.map(w => w.text).join(" "); if (!s) return d?.remove(); if (!d) { d = el("p", { id: "draft" }); $("#text").append(d); } d.textContent = s; follow(); }
const follow = () => { const d = $("#draft") || $("#text").lastElementChild; if (d && state === "rec") { const over = d.getBoundingClientRect().bottom - (innerHeight - $("#dock").offsetHeight - 24); if (over > 0) scrollBy(0, over); } };
function heard({ data: m }) {
  if (m.type === "model") loaded[m.lang].ok();
  else if (m.type === "events") {
    if (m.n) behind -= m.n;
    if (!sink) return;
    let p; for (const e of m.ev) { if (e.type === "commit") { put(e.words); p = []; } else if (e.type === "partial") p = [...(e.open || []), ...(e.tail || [])]; }
    if (p) draft(p);
  } else if (m.type === "progress") note(`${t("finish")} ${Math.round(m.at * 100)}%`);
  else if (m.type === "done") { draft([]); const f = onDone; onDone = null; f?.(); }
  else if (m.type === "error") {
    console.error(m.text);
    for (const l of Object.values(loaded)) l.no?.(new Error(m.text));
    if (rec) closeMic(); draft([]); sink = null; onDone = null; behind = 0;
    if (state !== "load") { state = "idle"; idle(); note(t("oops"), { bad: true }); }
  }
}
function finished() {
  const got = sink.items.length; state = "idle"; idle(); blank();
  if (!got) { note(t("none"), { bad: true }); }
  if (take) { take.ids = sink.items.map(i => i.id); const l = take.lang === "am" ? "en" : "am"; if (take.n < 16000 * 600) note(got ? "" : t("none"), { label: t("again", t(l)), run: () => again(l) }); else take = null; }
  sink = null;
}
async function again(lang) { // the same recording in the other language; the old text stays until the new one is ready
  const k = take; if (!k || state !== "idle" || !await load(lang)) return;
  const a = new Float32Array(k.n); let o = 0; for (const c of k.parts) { for (let j = 0; j < c.length; j++) a[o + j] = c[j] / 32767; o += c.length; }
  const home = doc; state = "work"; busy(); sink = newSink(0, true);
  onDone = () => {
    const now = sink.items;
    if (now.length && doc === home) {
      const at = doc.items.findIndex(i => k.ids.includes(i.id)); doc.items = doc.items.filter(i => !k.ids.includes(i.id));
      doc.items.splice(at < 0 ? doc.items.length : at, 0, ...now); saveDoc(); render(); k.lang = lang;
      finished(); return;
    }
    state = "idle"; sink = null; idle(); note(t("none"), { bad: true });
  };
  worker.postMessage({ type: "file", lang, a }, [a.buffer]);
}
function busy() { const m = $("#mic"); m.classList.remove("on"); m.style.removeProperty("--lv"); m.disabled = true; m.innerHTML = icon("mic"); note(t("finish")); }

// ---------- microphone
let rec;
async function start() {
  const lang = app.speech; if (!await load(lang)) return;
  let stream, ctx;
  state = "load"; $("#mic").disabled = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
    ctx = new AudioContext(); if (ctx.state === "suspended") await ctx.resume();
    await ctx.audioWorklet.addModule("mic.js");
  } catch (e) { console.error(e); stream?.getTracks().forEach(x => x.stop()); ctx?.close(); state = "idle"; idle(); note(t(e.name === "NotAllowedError" ? "micNo" : "micBad"), { bad: true }); return; }
  const node = new AudioWorkletNode(ctx, "mic"); rec = { stream, ctx, peak: 0, n: 0 };
  take = { lang, parts: [], n: 0, ids: [] }; sink = newSink(doc.items.length); behind = 0;
  worker.postMessage({ type: "start", lang });
  node.port.onmessage = ({ data: a }) => {
    if (!rec) return;
    let s = 0; const k = new Int16Array(a.length); for (let j = 0; j < a.length; j++) { s += a[j] * a[j]; k[j] = Math.max(-1, Math.min(1, a[j])) * 32767; }
    const v = Math.sqrt(s / a.length); rec.peak = Math.max(rec.peak, v); rec.n += a.length;
    $("#mic").style.setProperty("--lv", Math.min(1, v * 9).toFixed(2));
    if (rec.n > 48000 && rec.peak < 1e-5) note(t("quiet"), { bad: true });
    if (take.n < 16000 * 600) take.parts.push(k); take.n += k.length; behind += a.length;
    worker.postMessage({ type: "audio", a }, [a.buffer]);
  };
  ctx.createMediaStreamSource(stream).connect(node);
  stream.getTracks()[0].onended = stop;
  state = "rec"; const m = $("#mic"); m.disabled = false; m.innerHTML = icon("stop"); m.classList.add("on"); m.ariaLabel = t("stopL"); note(t("hear")); blank();
  TG()?.enableClosingConfirmation?.(); try { rec.lock = await navigator.wakeLock?.request("screen"); } catch { }
}
function closeMic() { const r = rec; rec = null; r.stream.getTracks().forEach(x => { x.onended = null; x.stop(); }); r.ctx.close(); r.lock?.release(); TG()?.disableClosingConfirmation?.(); }
function stop() { if (!rec) return; closeMic(); state = "work"; busy(); onDone = finished; worker.postMessage({ type: "stop" }); }
$("#mic").onclick = () => { if (state === "rec") stop(); else if (state === "idle") { if (have[app.speech]) start(); else load(app.speech); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });

// ---------- a sound file, such as a saved voice message
// No "accept" filter: iPhone greys out Voice Memos and Telegram voice files when there is one.
async function fromFile(f) { if (!f || state !== "idle" || !await load(app.speech)) return;
  state = "work"; busy();
  try {
    const c = new AudioContext(); let d; try { d = await c.decodeAudioData(await f.arrayBuffer()); } finally { c.close(); }
    const off = new OfflineAudioContext(1, Math.ceil(d.duration * 16000), 16000), s = off.createBufferSource(); s.buffer = d; s.connect(off.destination); s.start();
    const a = (await off.startRendering()).getChannelData(0).slice(); take = null; sink = newSink(doc.items.length); onDone = finished;
    worker.postMessage({ type: "file", lang: app.speech, a }, [a.buffer]);
  } catch (x) { console.error(x); state = "idle"; idle(); note(t("badFile"), { bad: true }); }
}

// ---------- files out
const TG = () => { const w = window.Telegram?.WebApp; return w?.initData ? w : null; };
const fileName = (s, ext) => (s.normalize().replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 60) || "document") + ext;
function download(blob, name) { const a = el("a", { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
async function pack(v) { const b = new Uint8Array(await new Response(new Blob([JSON.stringify(v)]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
async function open(s) { const b = Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()); }
const style = () => ({ font: app.font, size: app.size, space: app.space });
// Telegram's built-in browser can't save files, so there the document travels to the phone's own browser inside the
// link, after the #: that part of a link is never sent to a server. Long books are split into parts that fit.
async function links() {
  const out = [], LIMIT = 30000; let rest = doc.items;
  while (rest.length) { let n = rest.length, s; for (;;) { s = await pack({ t: doc.title || t("untitled"), i: rest.slice(0, n).map(i => [i.h, i.t]), s: style(), u: app.ui }); if (s.length <= LIMIT || n === 1) break; n = Math.max(1, Math.floor(n * LIMIT / s.length * .95)); } out.push(url("./").split(/[?#]/)[0] + "#w=" + s); rest = rest.slice(n); }
  return out;
}
const asText = () => [doc.title || t("untitled"), ...doc.items.map(i => i.t)].join("\n\n");
$("#out").onclick = async () => {
  stop(); const body = [], title = doc.title || t("untitled"); let how = "";
  const big = (label, run, soft) => el("button", { className: "big" + (soft ? " soft" : ""), textContent: label, onclick: run });
  if (!doc.items.length) body.push(el("p", { className: "say", textContent: t("outEmpty") }));
  else {
    // iPhone: hand the finished file to the system's share sheet, without leaving Telegram. The file is made before the
    // tap, because sharing must start inside it. Telegram for Android can't take a file made on the page, so it gets links.
    const made = new File([Docx.make({ title, items: doc.items }, style())], fileName(title, ".docx"), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    let shares = false; try { shares = !!navigator.canShare?.({ files: [made] }); } catch { }
    how = TG() && shares ? "share" : TG() ? "link" : "";
    if (how === "share") body.push(big(t("word"), () => navigator.share({ files: [made] }).catch(async e => { if (e.name !== "AbortError") { console.error(e); const l = await links(); TG().openLink(l[0]); } })));
    else if (how) { const l = await links(); l.forEach((u, n) => body.push(big(l.length > 1 ? t("part", n + 1) : t("word"), () => TG().openLink(u)))); }
    else body.push(big(t("word"), () => download(Docx.make({ title, items: doc.items }, style()), fileName(title, ".docx"))), big(t("txt"), () => download(new Blob(["\ufeff" + asText()], { type: "text/plain" }), fileName(title, ".txt")), true));
    const c = big(t("copy"), async () => { try { await navigator.clipboard.writeText(asText()); } catch { const a = el("textarea", { value: asText() }); $("#dlg").append(a); a.select(); document.execCommand("copy"); a.remove(); } c.textContent = t("copied"); }, true); body.push(c);
    if (how) body.push(el("p", { className: "say", textContent: t(how === "share" ? "outShare" : "outTg") }));
  }
  sheet(t("out"), body);
};
async function arrive() { // opened by such a link: make the file here
  const s = location.hash.match(/^#w=(.+)/)?.[1]; if (!s) return;
  history.replaceState(null, "", location.pathname);
  try { const d = await open(s), go = () => download(Docx.make({ title: d.t, items: d.i.map(([h, x]) => ({ h, t: x })) }, d.s), fileName(d.t, ".docx")); app.ui = d.u === "en" ? "en" : "am"; render(); idle(); sheet(t("ready"), [el("p", { className: "say", textContent: d.t }), el("button", { className: "big", textContent: t("save"), onclick: go })]); } catch (e) { console.error(e); note(t("oops"), { bad: true }); }
}

// ---------- sheets
function sheet(title, body) {
  const x = el("button", { className: "icon", innerHTML: icon("x"), ariaLabel: t("close"), onclick: () => $("#dlg").close() });
  $("#dlg .in").replaceChildren(el("div", { className: "top" }, el("h3", { textContent: title }), x), ...body); if (!$("#dlg").open) $("#dlg").showModal();
}
$("#dlg").onclick = e => { if (e.target === $("#dlg")) $("#dlg").close(); };
function shelf() {
  const row = d => el("div", { className: "doc" },
    el("button", { className: d.id === doc.id ? "now" : "", onclick() { $("#dlg").close(); openDoc(d); } }, d.title || t("untitled"), el("small", { textContent: t("words", words(d)) })),
    el("button", { className: "icon", innerHTML: icon("bin"), ariaLabel: t("gone") + " " + d.title, onclick() {
      localStorage.removeItem("doc:" + d.id); if (d.id === doc.id) openDoc(allDocs()[0]); $("#dlg").close();
      note(t("gone"), { label: t("undo"), run() { store("doc:" + d.id, d); openDoc(d); } }); } }));
  sheet(t("docs"), [...allDocs().map(row), el("button", { className: "big", textContent: t("newDoc"), onclick() { $("#dlg").close(); openDoc(); $("#title").focus(); } })]);
}
$("#shelf").onclick = () => { if (state === "work") return; stop(); if (state !== "work") shelf(); };
$("#opt").onclick = () => {
  if (state === "rec" || state === "work") return;
  const pick = (k, list) => { const s = el("select", { onchange() { app[k] = typeof app[k] === "number" ? +s.value : s.value; if (k === "ui") app.picked = true; saveApp(); render(); idle(); if (k === "ui") $("#opt").onclick(); } }, ...list.map(([v, l]) => el("option", { value: v, textContent: l, selected: v === app[k] }))); return el("label", { className: "set" }, t(k), s); };
  const langs = [["am", t("am")], ["en", t("en")]], box = el("input", { type: "checkbox", checked: app.split, onchange() { app.split = box.checked; saveApp(); } });
  sheet(t("opts"), [pick("ui", langs), pick("speech", langs), pick("font", FONTS.map(f => [f, f])), pick("size", [11, 12, 13, 14, 16].map(n => [n, n])), pick("space", [[100, "1"], [115, "1.15"], [150, "1.5"], [200, "2"]]), el("label", { className: "set" }, t("split"), box),
    el("label", { className: "big soft pick" }, t("fromFile"), el("input", { type: "file", id: "file", onchange(e) { const f = e.target.files[0]; $("#dlg").close(); fromFile(f); } })), el("p", { className: "say", textContent: t("about") })]);
};

// ---------- start
(async () => {
  openDoc(read("doc:" + app.open) || allDocs()[0]);
  for (const l of ["am", "en"]) have[l] = !!await cached(`models/${l}.gz`);
  idle(); await arrive();
  addEventListener("hashchange", arrive);
  const tg = () => { const w = TG(); if (!w) return; w.ready(); w.expand(); w.disableVerticalSwipes?.(); };
  tg(); addEventListener("load", tg);
  navigator.serviceWorker?.register("sw.js").catch(() => { });
})();
