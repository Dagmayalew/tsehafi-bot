"use strict";
const $ = s => document.querySelector(s), el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; };
const TEXT = {
  am: { untitled: "ርእስ የሌለው", bookT: "የመጽሐፉ ርእስ", noteT: "የማስታወሻው ርእስ", bookS: "ምዕራፍ {0}", noteS: "ገጽ {0}", bookN: "አዲስ ምዕራፍ", noteN: "አዲስ ገጽ", type: "በእጅ ይጻፉ", pHint: "እዚህ ይጻፉ…",
    music: "የጀርባ ሙዚቃ", musPick: "ፋይል ይምረጡ", musOff: "ሙዚቃውን ያስወግዱ", musVol: "የሙዚቃው መጠን", musVols: "ዝቅተኛ|መካከለኛ|ከፍተኛ", musSay: "ሰው ሲናገር ሙዚቃው ዝቅ ይላል፤ አጭር ከሆነ እንደገና ይጀምራል፤ መጨረሻ ላይ ቀስ እያለ ይጠፋል።", musBad: "ይህን የሙዚቃ ፋይል መክፈት አልተቻለም።", musNo: "ሙዚቃ ለመጨመር አዲስ የብራውዘር ስሪት ያስፈልጋል፤ በiPhone ላይ iOS 26 ያስፈልጋል።", musLost: "ሙዚቃውና የድምፅ ማጽዳቱ ግን አይካተቱም።", clean: "ድምፅን ያጽዱ", cleanOn: "ይጽዳ", cleanKinds: "አይጽዳ|ራሱ ይምረጥ|ለቆዩ ስልኮች|ጠንካራ", before: "በፊት", after: "በኋላ", halt: "ያቁሙ", prep: "እየተዘጋጀ ነው…", sndNo: "ድምፁን ማዘጋጀት አልተቻለም። እንደገና ይሞክሩ፣ ወይም ሙዚቃውንና የድምፅ ማጽዳቱን ያጥፉ።", stayMix: "ድምፁ እንደገና ተቀናብሮ ይቀመጣል። እስኪያልቅ ድረስ ይህን ገጽ አይዝጉ።",
    e1: "እርስዎ ይናገሩ፣ እኔ እጽፋለሁ", e2: "ማይኩን ነክተው ይናገሩ። ድምፅዎ ከስልክዎ አይወጣም።", get: "የድምፅ ሞዴሉን ያውርዱ", getNote: "{0} MB፣ አንድ ጊዜ ብቻ", loading: "እየወረደ ነው… {0}%", opening: "ሞዴሉ እየተከፈተ ነው…",
    speak: "በ{0} ይናገሩ", swap: "በ{0} ልናገር", am: "አማርኛ", en: "እንግሊዝኛ", hear: "እየሰማሁ ነው… ሲጨርሱ ይንኩ", finish: "እየጻፍኩ ነው…", again: "በ{0} እንደገና ልስማው?", none: "ንግግር አልሰማሁም። ወደ ማይኩ ቀረብ ብለው ይናገሩ።",
    micNo: "ማይኩን ለመጠቀም ፈቃድ የለም። በስልክዎ ቅንብሮች ውስጥ ይፍቀዱ።", micBad: "ማይኩ ሊከፈት አልቻለም።", quiet: "ከማይኩ ድምፅ እየመጣ አይደለም።", netNo: "ማውረድ አልተቻለም። የኢንተርኔት ግንኙነትዎን አረጋግጠው እንደገና ይሞክሩ።", oops: "አልተሳካም። እንደገና ይሞክሩ።", badFile: "ይህን ፋይል መክፈት አልተቻለም። ድምፅ ያለው የድምፅ ወይም የቪዲዮ ፋይል ይምረጡ።", full: "የስልክዎ ማከማቻ ሞልቷል። ፋይሉን ካወጡ በኋላ አንድ መጽሐፍ ወይም ማስታወሻ ይሰርዙ።",
    home: "ቤተ መጻሕፍት", back: "ይመለሱ", books: "መጻሕፍት", notes: "ማስታወሻዎች", newBook: "አዲስ መጽሐፍ", newNote: "አዲስ ማስታወሻ", done: "ጨርሻለሁ", author: "የደራሲው ስም", remind: "«{0}» ያለው በዚህ ስልክ ላይ ብቻ ነው። እንዳይጠፋ ቅጂውን ያስቀምጡ።", keep: "ቅጂ ያስቀምጡ", later: "ነገ አስታውሰኝ", bookC: "{0} ምዕራፍ", noteC: "{0} ገጽ", del: "ይሰርዙ፦", last: "ካቆሙበት ይቀጥሉ", h1: "መጽሐፍ ወይም ማስታወሻ ይጀምሩ", h2: "በመጽሐፍ ውስጥ ምዕራፎች፣ በማስታወሻ ውስጥ ገጾች ይኖራሉ።", words: "{0} ቃላት", gone: "ተሰርዟል።", undo: "ይመለስ", out: "ፋይል ያውጡ", word: "የWord ፋይል", part: "የWord ፋይል፣ ክፍል {0}", txt: "የጽሑፍ ፋይል", copy: "ሁሉንም ይቅዱ", copied: "ተቀድቷል።", outShare: "«Save to Files» ብለው ያስቀምጡት፣ ወይም በቴሌግራም ለሰው ይላኩት።", outTg: "ፋይሉ በስልክዎ ብራውዘር ይከፈታል፤ እዚያ ያስቀምጡት። ጽሑፍዎ ወደ ምንም ሰርቨር አይላክም።", outEmpty: "ገና ምንም አልተጻፈም። መጀመሪያ ይናገሩ ወይም ይጻፉ።",
    save: "ፋይሉን ያስቀምጡ", ready: "ፋይልዎ ዝግጁ ነው", opts: "ቅንብሮች", ui: "የመተግበሪያው ቋንቋ", speech: "የምናገርበት ቋንቋ", font: "የፊደል ዓይነት", size: "የፊደል መጠን", space: "የመስመር ክፍተት", split: "ረዘም ያለ ዝምታ አዲስ አንቀጽ ይጀምር", fromFile: "ድምፅ ወይም ቪዲዮ ወደ ጽሑፍ ይቀይሩ", taking: "ድምፁን እያወጣሁ ነው…", asTimes: "ከነሰዓቱ አሳይ", asText: "እንደ አንቀጽ አሳይ", srt: "ሰብታይትል (SRT)", srtCopied: "ሰብታይትሉ ተቀድቷል።", burn: "ጽሑፍ ያለበት ቪዲዮ", capSize: "የጽሑፍ መጠን", capPlace: "የጽሑፍ ቦታ", low: "ከታች", mid: "መሐል", shape: "የቪዲዮው ቅርጽ", shapes: "እንዳለ|9:16፣ ተቆርጦ|9:16፣ ዳርና ዳሩ ደብዝዞ", dragIt: "የሚታየውን ክፍል ለመምረጥ ምስሉን ወደ ግራ ወይም ወደ ቀኝ ይጎትቱ።", cropAt: "የሚታየው የምስሉ ክፍል", cutSil: "ዝምታዎችን ይቁረጡ", cutWait: "የሚቆረጠውን እየፈለግሁ ነው…", cutSecs: "ቪዲዮው በ{0} ሰከንድ ያጥራል።", cutNone: "የሚቆረጥ ነገር የለም።", cutNo: "ከዚህ ቪዲዮ ላይ መቁረጥ አይቻልም።", cutKept: "በዚህ መንገድ ግን ምንም አይቆረጥም።", capWord: "የሚነገረው ቃል ይድመቅ", cutFil: "መሙያ ቃላትን ያውጡ (እ፣ እንትን)", filPick: "የሚወጡትን ይምረጡ። የተቀመጠው ጽሑፍዎ አይለወጥም።", filNone: "መሙያ ቃላት አልተገኙም።", filOld: "ሌሎች {0} መሙያ ቃላት ትክክለኛ ሰዓታቸው ስለማይታወቅ ሊወጡ አይችሉም። እንዲወጡ ቪዲዮውን እንደገና ወደ ጽሑፍ ይቀይሩ።", sizes: "ትንሽ|መካከለኛ|ትልቅ", make: "ቪዲዮውን ይሥሩ", making: "እየተሠራ ነው… {0}%", stay: "ድምፅዎ እንዳለ ይቀመጣል። እስኪያልቅ ድረስ ይህን ገጽ አይዝጉ።", staySlow: "ይህ ስልክ ቪዲዮውን እያጫወተ ነው የሚሠራው፤ ድምፁም ምስሉም ጥራታቸው ሊቀንስ ይችላል። እስኪያልቅ ድረስ ይህን ገጽ አይዝጉ።", again2: "አልተሳካም። እንደገና ይንኩ፤ አሁን በሌላ መንገድ ይሠራል፣ ጥራቱ ግን ሊቀንስ ይችላል።", saveVid: "ቪዲዮውን ያስቀምጡ", burnNo: "ይህ ስልክ ቪዲዮውን መሥራት አልቻለም። SRT ፋይሉን ይጠቀሙ።", burnHid: "ገጹ ስለተዘጋ ተቋርጧል። እንደገና ይሞክሩ።", burnTg: "የአንድሮይድ ቴሌግራም ቪዲዮ ማስቀመጥ አይችልም። አፑን በብራውዘር ከፍተው ቪዲዮውን እዚያ ይምረጡ።", inBrowser: "በብራውዘር ክፈት",
    about: "ጽሑፎችዎ የሚቀመጡት በዚህ ስልክ ላይ ብቻ ነው። የመተግበሪያው ወይም የብራውዘሩ መረጃ ከተሰረዘ ጽሑፎችዎም ይጠፋሉ፤ ስለዚህ በየጊዜው ፋይል አውጥተው ያስቀምጡ። የድምፅ ሞተር፦ TinyASR (Apache 2.0)።", close: "ይዝጉ", micL: "ለመናገር ይንኩ", stopL: "ለማቆም ይንኩ", old: "ብራውዘርዎ የቆየ ስሪት ነው። Chrome ወይም Safariን አዘምነው እንደገና ይሞክሩ።" },
  en: { untitled: "Untitled", bookT: "Book title", noteT: "Note title", bookS: "Chapter {0}", noteS: "Page {0}", bookN: "New chapter", noteN: "New page", type: "Type", pHint: "Write here…",
    music: "Background music", musPick: "Choose a file", musOff: "Remove the music", musVol: "Music volume", musVols: "Soft|Medium|Loud", musSay: "It gets quieter when someone speaks, starts over if it's short, and fades out at the end.", musBad: "This music file couldn't be opened.", musNo: "Adding music needs a newer browser; on iPhone it needs iOS 26.", musLost: "The music and voice clean-up will be left out.", clean: "Clean up the voice", cleanOn: "On", cleanKinds: "Off|Automatic|For older phones|Stronger", before: "Before", after: "After", halt: "Stop", prep: "Getting ready…", sndNo: "The sound couldn't be made. Try again, or switch off the music and voice clean-up.", stayMix: "The sound is mixed and saved again. Keep this page open until it ends.",
    e1: "Speak, and it writes", e2: "Tap the microphone and talk. Your voice never leaves your phone.", get: "Download the speech model", getNote: "{0} MB · only once", loading: "Downloading… {0}%", opening: "Opening the model…",
    speak: "Speak {0}", swap: "Speak {0} instead", am: "Amharic", en: "English", hear: "Listening… tap to stop", finish: "Finishing…", again: "Hear it as {0}", none: "I didn't hear any speech. Try closer to the microphone.",
    micNo: "The microphone isn't allowed. Allow it in your phone's settings.", micBad: "The microphone didn't open.", quiet: "No sound is coming from the microphone.", netNo: "The download failed. Check your internet and try again.", oops: "That didn't work. Please try again.", badFile: "This file couldn't be opened. Choose an audio or video file that has sound.", full: "This phone's storage is full. Get your file, then delete a book or note.",
    home: "Library", back: "Back", books: "Books", notes: "Notes", newBook: "New book", newNote: "New note", done: "Done", author: "Author's name", remind: "“{0}” is only on this phone. Save a copy so you don't lose it.", keep: "Save a copy", later: "Remind me tomorrow", bookC: "Chapters: {0}", noteC: "Pages: {0}", del: "Delete", last: "Continue where you stopped", h1: "Start a book or a note", h2: "A book holds chapters. A note holds pages.", words: "{0} words", gone: "Removed.", undo: "Undo", out: "Get the file", word: "Word file", part: "Word file, part {0}", txt: "Text file", copy: "Copy all text", copied: "Copied.", outShare: "Choose Save to Files, or send it to someone on Telegram.", outTg: "The file opens in your browser; save it there. Your text isn't sent to any server.", outEmpty: "Nothing is written here yet.",
    save: "Save the file", ready: "Your file is ready", opts: "Options", ui: "App language", speech: "I speak", font: "File font", size: "Font size", space: "Line spacing", split: "Long pause starts a paragraph", fromFile: "Turn audio or video into text", taking: "Taking out the sound…", asTimes: "Show with times", asText: "Show as paragraphs", srt: "Subtitles (SRT)", srtCopied: "Subtitles copied.", burn: "Video with captions", capSize: "Caption size", capPlace: "Caption place", low: "Low", mid: "Middle", shape: "Shape", shapes: "As it is|9:16, cropped|9:16, blurred edges", dragIt: "Drag the picture left or right to choose the part that shows.", cropAt: "Part of the picture that shows", cutSil: "Cut silences", cutWait: "Working out the cuts…", cutSecs: "The video will be {0} s shorter.", cutNone: "There is nothing to cut.", cutNo: "Nothing can be cut out of this video.", cutKept: "Nothing will be cut out that way.", capWord: "Highlight each word as it's said", cutFil: "Remove fillers (um, uh)", filPick: "Choose the ones to take out. Your saved text doesn't change.", filNone: "No fillers were found.", filOld: "Fillers that can't be taken out because their exact time isn't known: {0}. To take them out, turn the video into text again.", sizes: "Small|Medium|Large", make: "Make the video", making: "Making it… {0}%", stay: "Your original sound is kept. Keep this page open until it ends.", staySlow: "This phone has to play the video to make it, so the sound and picture may lose some quality. Keep this page open until it ends.", again2: "That didn't work. Tap again to make it another way; the quality may be lower.", saveVid: "Save the video", burnNo: "This phone couldn't make the video. Use the SRT file instead.", burnHid: "It stopped because the page was closed. Please try again.", burnTg: "Telegram on Android can't save videos. Open the app in your browser and choose the video there.", inBrowser: "Open in browser",
    about: "Your writing is kept only on this phone. Deleting the app's or browser's data deletes it, so save files as you go. Speech engine: TinyASR (Apache 2.0).", close: "Close", micL: "Speak", stopL: "Stop", old: "This browser is too old. Update Chrome or Safari and try again." },
};
const FONTS = ["Ebrima", "Nyala", "Abyssinica SIL", "Noto Serif Ethiopic"];
const MB = { am: 35, en: 32 };
const ICON = { mic: '<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>', get: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', go: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>', book: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>', note: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5"/>', wave: '<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

// ---------- saved state: one localStorage entry per document
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const app = { ui: "en", speech: "am", font: FONTS[0], size: 12, space: 150, split: true, author: "", capSize: 2, capPlace: "low", shape: "", cutSil: false, capWord: false, musVol: 2, clean: "", open: "", sec: "", ...read("app", {}) };
if (!app.picked) app.ui = "en"; // English until the writer picks a language: early versions saved Amharic without asking
// Three places: the library (no doc), a book or note (doc, no sec), and one chapter or page (sec).
// A chapter is a heading in doc.items plus everything up to the next heading.
let doc = null, sec = null;
const t = (k, ...a) => a.reduce((s, v, i) => s.replace(`{${i}}`, v), TEXT[app.ui][k]);
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { note(t("full"), { bad: true }); return false; } }
const saveApp = () => store("app", app), saveDoc = () => { doc.at = Date.now(); store("doc:" + doc.id, doc); };
const allDocs = () => Object.keys(localStorage).filter(k => k.startsWith("doc:")).map(k => read(k)).filter(Boolean).sort((a, b) => b.at - a.at);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const words = l => l.reduce((n, i) => n + (i.t.match(/\S+/g) || []).length, 0);
const secs = d => d.items.filter(i => i.h);
const span = (c = sec, d = doc) => { const a = d.items.indexOf(c); let b = a + 1; while (b < d.items.length && !d.items[b].h) b++; return [a, b]; };
const secName = (c, d = doc) => c.t || t(d.kind + "S", secs(d).indexOf(c) + 1);
function fit(d) { // writing from before the library: with chapters it's a book, without any it's a note
  d.kind ??= d.items.some(i => i.h) ? "book" : "note"; if (!d.items[0]?.h) d.items.unshift({ id: uid(), h: 1, t: "" }); return d;
}
const newDoc = kind => fit({ id: uid(), kind, title: "", items: [], at: Date.now() });
function go(d, c) {
  if (doc && doc !== d && !doc.title && !doc.items.some(i => i.t)) localStorage.removeItem("doc:" + doc.id); // nothing was written
  doc = d ? fit(d) : null; sec = c || null; take = null; timing = null; if (sec) { app.open = doc.id; app.sec = sec.id; saveApp(); }
  render(); idle(); scrollTo(0, 0);
}
let then; // where to go once the last words are written
function leave(f) { if (state === "work") return; if (rec) { then = f; stop(); } else f(); }
const back = () => $("#dlg").open ? $("#dlg").close() : leave(() => go(sec ? doc : null));

// ---------- the page
function editable(node, hint) { node.contentEditable = "plaintext-only"; if (node.contentEditable !== "plaintext-only") node.contentEditable = "true"; node.dataset.hint = hint; }
function plain(node) { return node.innerText.replace(/\u00a0/g, " ").replace(/\n+$/, "").trim(); }
document.addEventListener("paste", e => { if (!e.target.closest?.("[contenteditable]")) return; e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
function block(i) {
  const n = el("p", { textContent: i.t }); n.dataset.id = i.id; editable(n, t("pHint")); if (i.at) n.dataset.time = clock(i.at[0]);
  n.oninput = () => { if (i.w) i.o ??= i.t; i.t = plain(n); if (i.o === i.t) delete i.o; saveDoc(); if (timing) { timing = null; idle(); } };
  n.onblur = () => { if (plain(n)) return; const at = doc ? doc.items.indexOf(i) : -1, had = i.was; if (at < 0) return; doc.items.splice(at, 1); saveDoc(); n.remove(); blank(); if (had) note(t("gone"), { label: t("undo"), run() { i.t = had; doc.items.splice(at, 0, i); saveDoc(); render(); idle(); } }); };
  n.onfocus = () => { Object.defineProperty(i, "was", { value: i.t, configurable: true }); };
  return n;
}
const row = (name, sub, ic, open, del) => el("div", { className: "doc" },
  el("button", { onclick: open }, el("i", { innerHTML: icon(ic) }), el("span", {}, name, el("small", { textContent: sub })), el("i", { innerHTML: icon("go") })),
  ...(del ? [el("button", { className: "icon", innerHTML: icon("bin"), ariaLabel: `${t("del")} ${name}`, onclick: del })] : []));
const undo = f => note(t("gone"), { label: t("undo"), run() { f(); render(); idle(); } });
// Writing lives only on this phone, so after 100 new words the library asks for a copy, at most once a day when put off
const unsaved = d => words(d.items) - (d.out || 0);
const copied = () => { doc.out = words(doc.items); store("doc:" + doc.id, doc); };
function reminder(all) {
  const d = all.filter(d => unsaved(d) >= 100).sort((a, b) => unsaved(b) - unsaved(a))[0]; if (!d || Date.now() < (app.later || 0)) return [];
  return [el("div", { className: "remind" }, el("p", { textContent: t("remind", d.title || t("untitled")) }),
    el("button", { className: "keep", textContent: t("keep"), onclick() { go(d); $("#out").onclick(); } }), el("button", { textContent: t("later"), onclick() { app.later = Date.now() + 864e5; saveApp(); render(); } }))];
}
function library() {
  const all = allDocs().map(fit), d = all.find(x => x.id === app.open), c = d?.items.find(i => i.h && i.id === app.sec), out = [];
  const count = d => `${t(d.kind + "C", secs(d).length)} · ${t("words", words(d.items))}`;
  out.push(...reminder(all));
  if (c) out.push(el("h2", { textContent: t("last") }), row(d.title || t("untitled"), secName(c, d), d.kind, () => go(d, c)));
  for (const k of ["book", "note"]) {
    const l = all.filter(d => d.kind === k); if (!l.length) continue;
    out.push(el("h2", { textContent: t(k + "s") }), ...l.map(d => row(d.title || t("untitled"), count(d), k, () => go(d), () => { localStorage.removeItem("doc:" + d.id); render(); undo(() => store("doc:" + d.id, d)); })));
  }
  return out;
}
const chapters = () => secs(doc).map(c => { const [a, b] = span(c), l = doc.items.slice(a + 1, b); return row(secName(c), t("words", words(l)), "note", () => go(doc, c), secs(doc).length > 1 && (() => { const cut = doc.items.splice(a, b - a); saveDoc(); render(); undo(() => { doc.items.splice(a, 0, ...cut); saveDoc(); }); })); });
function render() {
  document.documentElement.lang = app.ui; document.title = "ፊደል"; document.body.dataset.at = sec ? "page" : doc ? "book" : "home";
  const h = $("#title"); h.hidden = !doc; h.textContent = sec ? sec.t : doc?.title || ""; if (doc) editable(h, sec ? t(doc.kind + "S", secs(doc).indexOf(sec) + 1) : t(doc.kind + "T"));
  $("#shelf").replaceChildren(doc ? el("i", { innerHTML: icon("back") }) : el("img", { src: "icon.png", alt: "" }), el("span", { textContent: sec ? doc.title || t("untitled") : doc ? t("home") : "ፊደል" })); $("#shelf").disabled = !doc;
  $("#text").replaceChildren(...(sec ? doc.items.slice(span()[0] + 1, span()[1]).map(block) : [])); $("#list").replaceChildren(...(sec ? [] : doc ? chapters() : library()));
  $("#empty b").textContent = t(doc ? "e1" : "h1"); $("#empty span").textContent = t(doc ? "e2" : "h2");
  if (doc) $("#chap span").textContent = $("#more").textContent = t(doc.kind + "N"); $("#type span").textContent = t("type");
  $("#done").textContent = t("done"); $("#pick").replaceChildren(...(doc ? [] : [filePick()])); $("#lang").hidden = !!doc; $("#lang span").textContent = app.ui === "am" ? "English" : "አማርኛ"; $("#lang").ariaLabel = `${t("ui")}: ${$("#lang span").textContent}`; $("#nb").textContent = t("newBook"); $("#nn").textContent = t("newNote");
  $("#shelf").ariaLabel = doc ? t("back") : t("home"); $("#out").hidden = !doc; $("#out").ariaLabel = t("out"); $("#opt").ariaLabel = t("opts"); blank();
  const B = TG()?.BackButton; if (doc) B?.show(); else B?.hide();
}
const blank = () => { $("#empty").hidden = sec ? span()[1] - span()[0] > 1 || state === "rec" : !!doc || $("#list").children.length > 0; };
$("#title").oninput = () => { const v = plain($("#title")).replace(/\s+/g, " "); if (sec) sec.t = v; else doc.title = v; saveDoc(); };
$("#title").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } };
$("#type").onclick = () => { const i = { id: uid(), h: 0, t: "" }; doc.items.splice(span()[1], 0, i); const n = block(i); $("#text").append(n); blank(); n.focus(); n.scrollIntoView({ block: "center" }); };
// a new chapter goes after the open one, or at the end from the book's own page
$("#chap").onclick = $("#more").onclick = () => leave(() => { const c = { id: uid(), h: 1, t: "" }; doc.items.splice(sec ? span()[1] : doc.items.length, 0, c); saveDoc(); go(doc, c); });
for (const [id, kind] of [["#nb", "book"], ["#nn", "note"]]) $(id).onclick = () => { const d = newDoc(kind); go(d); $("#title").focus(); };
$("#shelf").onclick = back;
$("#lang").onclick = () => { app.ui = app.ui === "am" ? "en" : "am"; app.picked = true; saveApp(); render(); idle(); };

// iPhone keyboards have no key that closes them: a Done button sits just above the keyboard while writing
const typing = () => document.activeElement?.isContentEditable;
function placeDone() {
  const v = window.visualViewport, d = $("#done"); d.hidden = !typing(); if (d.hidden) return;
  const keys = v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0; // 0 when the keyboard shrinks the page itself
  d.style.bottom = Math.max(keys, $("#dock").offsetHeight) + 10 + "px";
}
for (const e of ["focusin", "focusout"]) document.addEventListener(e, () => setTimeout(placeDone));
for (const e of ["resize", "scroll"]) window.visualViewport?.addEventListener(e, placeDone);
$("#done").onclick = () => document.activeElement?.blur();

// ---------- messages above the microphone
function note(s, { bad, label, run } = {}) { const n = $("#note"); n.className = bad ? "bad" : ""; n.replaceChildren(s); if (label) { n.append(" ", el("button", { textContent: label, onclick: run })); } }
const other = () => app.speech === "am" ? "en" : "am";
function idle() {
  if (state === "rec" || state === "work") return;
  const m = $("#mic"); m.classList.remove("on"); m.style.removeProperty("--lv"); m.disabled = state === "load";
  if (!sec) { if (state !== "load") note(""); return; }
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
function newSink(at, hidden) { return { at, hidden, items: [], ws: [], end: null }; }
// The Amharic model sometimes ends with a Latin full stop, alone or after "።": keep one Amharic mark.
const ETH = "\\u1200-\\u135A", tidy = s => s.replace(/([።፤፣?!])[.,]+$/, "$1").replace(new RegExp(`([${ETH}])\\.$`), "$1።");
function put(ws) {
  for (const w0 of ws) {
    let i = sink.items.at(-1); const lw = sink.ws.at(-1);
    if (/^[.,]+$/.test(w0.text)) { if (i && new RegExp(`[${ETH}]$`).test(i.t) && w0.text[0] === ".") i.t += "።"; else if (i && /[a-z0-9]$/i.test(i.t)) i.t += w0.text; if (lw) lw.t = i.t.match(/\S+$/)[0]; sink.end = w0.end; show(i); continue; }
    const w = { ...w0, text: tidy(w0.text) }, gap = sink.end === null ? 0 : w.start - sink.end;
    if (w.join && lw) { lw.t += w.text; lw.e = w.end; } else sink.ws.push({ t: w.text, s: w.start, e: w.end });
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
// Short timed lines, as subtitles need them: a new one after a pause, a finished sentence, five words or 30 letters
function cues(ws, shift) {
  const out = []; let c;
  for (const w of ws) {
    if (!c || w.s - c.at[1] > .6 || /[።?!]$|[a-z]\.$/i.test(c.t) || c.n === 5 || c.t.length + w.t.length > 30) out.push(c = { t: "", at: [w.s, w.e], n: 0, w: [] });
    c.t += (c.t && " ") + w.t; c.at[1] = Math.max(w.e, w.s); c.n++; c.w.push(...[w.s, w.e].map(x => Math.round((x - c.at[0]) * 100)));
  }
  out.forEach((c, i) => { const next = out[i + 1]?.at[0] ?? Infinity; c.at = [c.at[0], Math.max(c.at[0] + .1, Math.min(next, Math.max(c.at[1], c.at[0] + .8)))].map(x => Math.round((x + shift) * 1000) / 1000); });
  return out.map(({ t, at, w }) => ({ id: uid(), h: 0, t, at, w })); // w: see words.js
}
const clock = s => { s = Math.floor(s); const p = n => String(n).padStart(2, "0"), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" + p(m) : m) + ":" + p(s % 60); };
const srt = l => l.map((i, n) => { const f = x => { const ms = Math.round(x * 1000), p = (v, k) => String(v).padStart(k, "0"); return `${p(Math.floor(ms / 3600000), 2)}:${p(Math.floor(ms / 60000) % 60, 2)}:${p(Math.floor(ms / 1000) % 60, 2)},${p(ms % 1000, 3)}`; }; return `${n + 1}\n${f(i.at[0])} --> ${f(i.at[1])}\n${i.t.trim()}\n`; }).join("\n");
let timing; // the last file's words, to switch between timed lines and paragraphs until it's edited
function place(timed) {
  const k = timing, at = doc.items.findIndex(i => k.ids.includes(i.id)), now = (timed ? k.cues : k.paras).map(i => ({ ...i }));
  doc.items = doc.items.filter(i => !k.ids.includes(i.id)); doc.items.splice(at < 0 ? span()[1] : at, 0, ...now); k.ids = now.map(i => i.id); saveDoc(); render(); idle();
  note("", { label: t(timed ? "asText" : "asTimes"), run: () => place(!timed) });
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
    if (rec) closeMic(); draft([]); sink = null; onDone = null; then = null; behind = 0;
    if (state !== "load") { state = "idle"; idle(); note(t("oops"), { bad: true }); }
  }
}
function finished() {
  const got = sink.items.length; state = "idle"; idle(); blank();
  if (!got) { note(t("none"), { bad: true }); }
  if (take) { take.ids = sink.items.map(i => i.id); const l = take.lang === "am" ? "en" : "am"; if (take.n < 16000 * 600) note(got ? "" : t("none"), { label: t("again", t(l)), run: () => again(l) }); else take = null; }
  sink = null;
  const f = then; then = null; f?.();
}
async function again(lang) { // the same recording in the other language; the old text stays until the new one is ready
  const k = take; if (!k || state !== "idle" || !await load(lang)) return;
  const a = new Float32Array(k.n); let o = 0; for (const c of k.parts) { for (let j = 0; j < c.length; j++) a[o + j] = c[j] / 32767; o += c.length; }
  const home = doc; state = "work"; busy(); sink = newSink(0, true);
  onDone = () => {
    const now = sink.items;
    if (now.length && doc === home) {
      const at = doc.items.findIndex(i => k.ids.includes(i.id)); doc.items = doc.items.filter(i => !k.ids.includes(i.id));
      doc.items.splice(at < 0 ? span()[1] : at, 0, ...now); saveDoc(); render(); k.lang = lang;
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
  const lang = app.speech, at = sec; if (!await load(lang) || sec !== at) return;
  let stream, ctx;
  state = "load"; $("#mic").disabled = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
    ctx = new AudioContext(); if (ctx.state === "suspended") await ctx.resume();
    await ctx.audioWorklet.addModule("mic.js");
  } catch (e) { console.error(e); stream?.getTracks().forEach(x => x.stop()); ctx?.close(); state = "idle"; idle(); note(t(e.name === "NotAllowedError" ? "micNo" : "micBad"), { bad: true }); return; }
  if (sec !== at) { stream.getTracks().forEach(x => x.stop()); ctx.close(); state = "idle"; idle(); return; }
  const node = new AudioWorkletNode(ctx, "mic"); rec = { stream, ctx, peak: 0, n: 0 };
  take = { lang, parts: [], n: 0, ids: [] }; sink = newSink(span()[1]); behind = 0;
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
const filePick = () => el("label", { className: "big soft pick" }, el("span", { innerHTML: icon("wave") }, t("fromFile")), el("input", { type: "file", ariaLabel: t("fromFile"), onchange(e) { const f = e.target.files[0]; e.target.value = ""; $("#dlg").close(); fromFile(f); } }));
async function fromFile(f) {
  if (!f || state !== "idle") return;
  if (!sec) { const d = doc || newDoc("note"); go(d, secs(d).at(-1)); } // from the library: a new note
  const at = sec; if (!await load(app.speech) || sec !== at) return;
  state = "work"; busy();
  try {
    let a = await Mp4.sound(f, p => note(`${t("taking")} ${Math.round(p * 100)}%`)).catch(e => { console.warn(e); return null; });
    if (!a) { // another kind of file: the browser opens it whole
      const c = new AudioContext(); let d; try { d = await c.decodeAudioData(await f.arrayBuffer()); } finally { c.close(); }
      const off = new OfflineAudioContext(1, Math.ceil(d.duration * 16000), 16000), s = off.createBufferSource(); s.buffer = d; s.connect(off.destination); s.start();
      a = (await off.startRendering()).getChannelData(0).slice();
    }
    note(t("finish")); take = null; const lang = app.speech, hear = x => new Promise(ok => { onDone = ok; worker.postMessage({ type: "file", lang, a: x }, [x.buffer]); });
    const video = /^video\//.test(f.type) || /\.(mov|mp4|m4v|webm)$/i.test(f.name); let k, shift = 0;
    if (a.length > 16000 * 600) { k = sink = newSink(span()[1]); await hear(a); } // long: written as it's heard
    else {
      // The model can miss whole sentences, and which ones depends on the exact starting point. Up to ten minutes, hear it
      // twice, a moment apart, and keep the second only when it has clearly more.
      const later = a.slice(1000), size = k => k.items.reduce((n, i) => n + i.t.length, 0);
      const one = sink = newSink(0, true); await hear(a); const two = sink = newSink(0, true); await hear(later);
      k = sink = size(two) > size(one) * 1.2 ? two : one; if (k === two) shift = 1000 / 16000;
    }
    if (video) clip = { file: f, id: sec.id };
    finished(); if (k.items.length) { timing = { ids: k.items.map(i => i.id), paras: k.items.map(i => ({ ...i })), cues: cues(k.ws, shift) }; place(video); }
  } catch (x) { console.error(x); state = "idle"; idle(); note(t("badFile"), { bad: true }); }
}

// ---------- the video again, with its words on it
let clip; // the last video chosen, kept in memory only
const crops = new WeakMap(); // file → where its crop is, 0 (left) to 1 (right)
function burn(file, lines) {
  lines = lines.map(l => ({ t: l.t, at: l.at, ws: Words.of(l) }));
  const big = (label, run, soft) => el("button", { className: "big" + (soft ? " soft" : ""), textContent: label, onclick: run }), say = el("p", { className: "say", textContent: t("stay") }), box = el("div", { className: "film" });
  const fail = e => { console.error(e); say.textContent = t(e.message === "hidden" ? "burnHid" : "burnNo"); say.style.color = "var(--red)"; go.hidden = true; sets.forEach(x => { x.hidden = true; }); };
  let film, cut, closed = false; const go = big(t("make"), async () => {
    go.disabled = true; const use = cut, mixed = mix.want(), seen = sets.filter(x => !x.hidden); mix.stop(); still(); sets.forEach(x => { x.hidden = true; });
    try {
      const b = await film.make(p => { go.textContent = t("making", Math.min(99, Math.round(p * 100))); }, use, mixed), ext = b.type.includes("mp4") ? ".mp4" : ".webm", made = new File([b], fileName(sec?.t || doc?.title || "video", ext), { type: b.type });
      let can = false; try { can = !!navigator.canShare?.({ files: [made] }); } catch { }
      say.hidden = true; go.replaceWith(big(t("saveVid"), () => { if (can && (TG() || /iPhone|iPad/.test(navigator.userAgent))) navigator.share({ files: [made] }).catch(e => { if (e.name !== "AbortError") fail(e); }); else download(made, made.name); }));
    } catch (e) { if (closed) return; if (e.message === "sound") { go.disabled = false; go.textContent = t("make"); seen.forEach(x => { x.hidden = false; }); shaped(); say.textContent = t("sndNo"); return; } if (e.message === "again") { go.disabled = false; go.textContent = t("make"); say.textContent = t("again2") + (use?.cuts.length || use?.gone.size ? " " + t("cutKept") : "") + (mixed ? " " + t("musLost") : ""); return; } fail(e); }
  }); go.disabled = true;
  const pick = (k, list) => { const s = el("select", { onchange() { app[k] = k === "capSize" ? +s.value : s.value; saveApp(); look[k === "capSize" ? "size" : "place"] = app[k]; film?.peek(); } }, ...list.map(([v, l]) => el("option", { value: v, textContent: l, selected: v === app[k] }))); return el("label", { className: "set" }, t(k), s); };
  const look = { size: app.capSize, place: app.capPlace, shape: app.shape, x: crops.get(file) ?? .5, word: app.capWord }, sets = [pick("capSize", t("sizes").split("|").map((l, i) => [i + 1, l])), pick("capPlace", [["low", t("low")], ["mid", t("mid")]])];
  // upright 9:16, only for a wider picture; the crop is moved on the preview itself
  const hint = el("p", { className: "say", hidden: true, textContent: t("dragIt"), style: "margin: 0 0 12px; text-align: center" }), form = el("label", { className: "set", hidden: true }, t("shape")); sets.unshift(hint, form);
  const move = x => { crops.set(file, look.x = Math.min(1, Math.max(0, x))); film.canvas.setAttribute("aria-valuenow", Math.round(look.x * 100)); film.peek(); };
  const still = () => { const c = film?.canvas; if (!c) return; c.onpointerdown = c.onpointermove = c.onkeydown = null; c.className = ""; c.removeAttribute("tabindex"); for (const a of ["role", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow"]) c.removeAttribute(a); hint.hidden = true; };
  function shaped() {
    still(); if (app.shape !== "crop" || !film.shapes.includes("crop")) return;
    const c = film.canvas; let from, was; hint.hidden = false; c.className = "drag"; c.tabIndex = 0; for (const [k, v] of Object.entries({ role: "slider", "aria-label": t("cropAt"), "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(look.x * 100) })) c.setAttribute(k, v);
    c.onpointerdown = e => { if (!e.isPrimary || e.button) return; from = e.clientX; was = look.x; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (e.isPrimary && c.hasPointerCapture(e.pointerId)) move(was - (e.clientX - from) / c.clientWidth / film.spare); };
    c.onkeydown = e => { const x = { ArrowLeft: look.x - .05, ArrowDown: look.x - .05, ArrowRight: look.x + .05, ArrowUp: look.x + .05, Home: 0, End: 1 }[e.key]; if (x !== undefined) { e.preventDefault(); move(x); } };
  }
  const flip = (k, on, run) => { const x = el("input", { type: "checkbox", checked: on, onchange: () => run(x.checked) }); return [el("label", { className: "set", hidden: k !== "capWord" }, t(k), x), x]; };
  sets.push(flip("capWord", app.capWord, v => { look.word = app.capWord = v; saveApp(); film?.peek(); })[0]);
  // looked for only when it's switched on. Fillers start off every time: which ones go is chosen anew for each video
  const gone = el("p", { className: "say", hidden: true }), finds = el("div", { className: "finds", hidden: true }), out = new Set(); let turn = 0, cutting = false, mixing = false; const free = () => { go.disabled = cutting || mixing; };
  const [row, tick] = flip("cutSil", app.cutSil, v => { app.cutSil = v; saveApp(); trim(); }), [row2, tick2] = flip("cutFil", false, v => { if (v && !finds.childNodes.length) fillers(); finds.hidden = !v; trim(); }); const mix = soundRows((on, busy) => { mixing = busy; free(); say.textContent = t(on ? "stayMix" : "stay"); }); sets.push(row, row2, finds, gone, ...mix.rows);
  function fillers() {
    const all = Words.fillers(lines), l = all.filter(f => f.w.sure), lost = all.length - l.length, p = s => el("p", { className: "say", textContent: s });
    finds.append(...(l.length || !lost ? [p(t(l.length ? "filPick" : "filNone"))] : []), ...l.map(f => { const x = el("input", { type: "checkbox", checked: f.tick, onchange() { if (x.checked) out.add(f.w); else out.delete(f.w); trim(); } }); if (f.tick) out.add(f.w); return el("label", { className: "set" }, el("span", {}, el("small", { textContent: clock(f.w.s) }), f.before + " ", el("b", { textContent: f.w.t }), " " + f.after), x); }), ...(lost ? [p(t("filOld", lost))] : []));
  }
  async function trim() {
    const me = ++turn, um = tick2.checked ? out : new Set(); gone.hidden = !tick.checked && !um.size; if (gone.hidden) { cut = null; cutting = false; free(); return; }
    cutting = true; free(); gone.textContent = t("cutWait"); let c = null;
    try { c = await film.cuts(tick.checked, um); } catch (e) { console.warn(e); }
    if (closed || me !== turn) return; cutting = false; free(); cut = c; if (!c) { tick.checked = tick2.checked = false; tick.disabled = tick2.disabled = finds.hidden = true; }
    gone.textContent = !c ? t("cutNo") : c.secs < .05 ? t("cutNone") : t("cutSecs", c.secs < 10 ? c.secs.toFixed(1) : Math.round(c.secs));
  }
  sheet(t("burn"), [box, ...sets, go, say]); $("#dlg").addEventListener("close", () => { closed = true; mix.stop(); film?.close(); }, { once: true });
  if (!Burn.type() && typeof VideoEncoder === "undefined") return fail(new Error("old"));
  Burn.open(file, lines, look).then(async f => { if (closed) return f.close(); film = f; box.append(f.canvas);
    if (f.shapes.length) { const names = t("shapes").split("|"), s = el("select", { onchange() { look.shape = app.shape = s.value; saveApp(); shaped(); film.peek(); } }, ...["", ...f.shapes].map(k => el("option", { value: k, textContent: names[["", ...Shape.KINDS].indexOf(k)], selected: k === app.shape }))); form.append(s); form.hidden = false; shaped(); }
    if (f.slow()) say.textContent = t("staySlow"); mixing = true; free(); if (!f.slow() && f.sound) { row.hidden = row2.hidden = false; trim(); } mix.start(f).catch(console.warn).finally(() => { mixing = false; free(); }); await f.peek(); }).catch(fail);
}

// ---------- files out
const TG = () => { const w = window.Telegram?.WebApp; return w?.initData ? w : null; };
const fileName = (s, ext) => (s.normalize().replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 60) || "document") + ext;
function download(blob, name) { const a = el("a", { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
async function pack(v) { const b = new Uint8Array(await new Response(new Blob([JSON.stringify(v)]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
async function open(s) { const b = Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()); }
const flat = () => { const many = doc.kind === "book" && secs(doc).length > 1; return doc.items.map(i => ({ h: i.h, t: i.h && many ? secName(i) : i.at && i.t ? `${clock(i.at[0])}  ${i.t}` : i.t })).filter(i => i.t); };
const style = () => ({ font: app.font, size: app.size, space: app.space });
// Telegram's built-in browser can't save files, so there the document travels to the phone's own browser inside the
// link, after the #: that part of a link is never sent to a server. Long books are split into parts that fit.
async function links() {
  const out = [], LIMIT = 30000; let rest = flat();
  while (rest.length) { let n = rest.length, s; for (;;) { s = await pack({ t: doc.title || t("untitled"), i: rest.slice(0, n).map(i => [i.h, i.t]), s: style(), u: app.ui, k: doc.kind, a: app.author }); if (s.length <= LIMIT || n === 1) break; n = Math.max(1, Math.floor(n * LIMIT / s.length * .95)); } out.push(url("./").split(/[?#]/)[0] + "#w=" + s); rest = rest.slice(n); }
  return out;
}
const asText = () => [doc.title || t("untitled"), ...flat().map(i => i.t)].join("\n\n");
$("#out").onclick = async () => {
  stop(); const body = [], title = doc.title || t("untitled"); let how = "";
  const big = (label, run, soft) => el("button", { className: "big" + (soft ? " soft" : ""), textContent: label, onclick: run });
  if (!doc.items.some(i => i.t)) body.push(el("p", { className: "say", textContent: t("outEmpty") }));
  else {
    // iPhone: hand the finished file to the system's share sheet, without leaving Telegram. The file is made before the
    // tap, because sharing must start inside it. Telegram for Android can't take a file made on the page, so it gets links.
    const make = () => new File([Docx.make({ title, kind: doc.kind, author: app.author, items: flat() }, style())], fileName(title, ".docx"), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    let made = make(), l = [], shares = false; try { shares = !!navigator.canShare?.({ files: [made] }); } catch { }
    if (doc.kind === "book") { // the name for the title page; the file is made again as it's typed
      const a = el("input", { type: "text", value: app.author, autocomplete: "name", maxLength: 80, oninput() { app.author = a.value.trim(); saveApp(); made = make(); if (how === "link") links().then(v => { l = v; }); }, onkeydown(e) { if (e.key === "Enter") a.blur(); } });
      body.push(el("label", { className: "set" }, t("author"), a));
    }
    how = TG() && shares ? "share" : TG() ? "link" : "";
    if (how === "share") body.push(big(t("word"), () => navigator.share({ files: [made] }).then(copied).catch(async e => { if (e.name !== "AbortError") { console.error(e); const l = await links(); TG().openLink(l[0]); copied(); } })));
    else if (how) { l = await links(); l.forEach((_, n) => body.push(big(l.length > 1 ? t("part", n + 1) : t("word"), () => { TG().openLink(l[n] || l.at(-1)); if (n === l.length - 1) copied(); }))); }
    else body.push(big(t("word"), () => { download(made, fileName(title, ".docx")); copied(); }), big(t("txt"), () => { download(new Blob(["\ufeff" + asText()], { type: "text/plain" }), fileName(title, ".txt")); copied(); }, true));
    // subtitles of one recording: the open page, or the only one that has times
    const timed = (sec ? [sec] : secs(doc)).map(c => doc.items.slice(...span(c)).filter(i => i.at && i.t)).filter(l => l.length);
    if (timed.length === 1) {
      const text = srt(timed[0]), nm = fileName((sec?.t || title), ".srt"), sub = new File([text], nm, { type: "application/x-subrip" }), plainSub = new File([text], nm.replace(/srt$/, "txt"), { type: "text/plain" });
      const able = x => { try { return !!navigator.canShare?.({ files: [x] }); } catch { return false; } }, give = able(sub) ? sub : able(plainSub) ? plainSub : null;
      const link = how === "link" ? url("./").split(/[?#]/)[0] + "#w=" + await pack({ t: title, r: text, n: nm, u: app.ui }) : "";
      const b = big(t("srt"), async () => {
        if (how === "share" && give) navigator.share({ files: [give] }).catch(e => { if (e.name !== "AbortError") { console.error(e); note(t("oops"), { bad: true }); } });
        else if (how === "link" && link.length < 31000) TG().openLink(link);
        else if (how) { try { await navigator.clipboard.writeText(text); b.textContent = t("srtCopied"); } catch { b.textContent = t("oops"); } }
        else download(sub, nm);
      }, true); body.push(b);
      const id = doc.items.findLast(i => i.h && doc.items.indexOf(i) < doc.items.indexOf(timed[0][0])).id, lines = timed[0].map(({ t, at, w, o }) => ({ t, at, w, o }));
      if (how === "link") body.push(big(t("burn"), () => sheet(t("burn"), [el("p", { className: "say", textContent: t("burnTg") }), big(t("inBrowser"), () => TG().openLink(url("./").split(/[?#]/)[0]))]), true));
      else if (clip?.id === id) body.push(big(t("burn"), () => burn(clip.file, lines), true));
      else body.push(el("label", { className: "big soft pick" }, t("burn"), el("input", { type: "file", ariaLabel: t("burn"), onchange(e) { const f = e.target.files[0]; if (f) { clip = { file: f, id }; burn(f, lines); } } })));
    }
    const c = big(t("copy"), async () => { try { await navigator.clipboard.writeText(asText()); } catch { const a = el("textarea", { value: asText() }); $("#dlg").append(a); a.select(); document.execCommand("copy"); a.remove(); } c.textContent = t("copied"); }, true); body.push(c);
    if (how) body.push(el("p", { className: "say", textContent: t(how === "share" ? "outShare" : "outTg") }));
  }
  sheet(t("out"), body);
};
async function arrive() { // opened by such a link: make the file here
  const s = location.hash.match(/^#w=(.+)/)?.[1]; if (!s) return;
  history.replaceState(null, "", location.pathname);
  try { const d = await open(s), go = () => d.r ? download(new Blob([d.r], { type: "application/x-subrip" }), d.n) : download(Docx.make({ title: d.t, kind: d.k, author: d.a, items: d.i.map(([h, x]) => ({ h, t: x })) }, d.s), fileName(d.t, ".docx")); app.ui = d.u === "en" ? "en" : "am"; render(); idle(); sheet(t("ready"), [el("p", { className: "say", textContent: d.t }), el("button", { className: "big", textContent: t("save"), onclick: go })]); } catch (e) { console.error(e); note(t("oops"), { bad: true }); }
}

// ---------- sheets
function sheet(title, body) {
  const x = el("button", { className: "icon", innerHTML: icon("x"), ariaLabel: t("close"), onclick: () => $("#dlg").close() });
  $("#dlg .in").replaceChildren(el("div", { className: "top" }, el("h3", { textContent: title }), x), ...body); if (!$("#dlg").open) $("#dlg").showModal();
}
$("#dlg").onclick = e => { if (e.target === $("#dlg")) $("#dlg").close(); };
$("#opt").onclick = () => {
  if (state === "rec" || state === "work") return;
  const pick = (k, list) => { const s = el("select", { onchange() { app[k] = typeof app[k] === "number" ? +s.value : s.value; if (k === "ui") app.picked = true; saveApp(); render(); idle(); if (k === "ui") $("#opt").onclick(); } }, ...list.map(([v, l]) => el("option", { value: v, textContent: l, selected: v === app[k] }))); return el("label", { className: "set" }, t(k), s); };
  const langs = [["am", t("am")], ["en", t("en")]], box = el("input", { type: "checkbox", checked: app.split, onchange() { app.split = box.checked; saveApp(); } });
  sheet(t("opts"), [pick("ui", langs), pick("speech", langs), pick("font", FONTS.map(f => [f, f])), pick("size", [11, 12, 13, 14, 16].map(n => [n, n])), pick("space", [[100, "1"], [115, "1.15"], [150, "1.5"], [200, "2"]]), el("label", { className: "set" }, t("split"), box),
    filePick(), el("p", { className: "say", textContent: t("about") })]);
};

// ---------- start
(async () => {
  go(null);
  for (const l of ["am", "en"]) have[l] = !!await cached(`models/${l}.gz`);
  idle(); await arrive();
  addEventListener("hashchange", arrive);
  const tg = () => { const w = TG(); if (!w) return; if (!w.mine) { w.mine = true; w.BackButton?.onClick(back); render(); } w.ready(); w.expand(); w.disableVerticalSwipes?.(); };
  tg(); addEventListener("load", tg);
  navigator.serviceWorker?.register("sw.js").catch(() => { });
})();
