// The sound settings in the "Video with captions" dialog: background music, voice clean-up, and listening before and after.
"use strict";
let music = null; // the last music file chosen, kept in memory only
/** changed(on, busy) is told whether the sound will be made anew, and whether a music file is still being read. Returns {rows, start(film), want(), stop()}. */
function soundRows(changed) {
  let film, ctx, playing, turn = 0, busy = false; const say = s => el("p", { className: "say", textContent: s, hidden: true }), options = (l, v) => l.map(([x, n]) => el("option", { value: x, textContent: n, selected: x === v }));
  const name = el("span"), input = el("input", { type: "file", onchange() { const f = input.files[0]; input.value = ""; if (f) take(f); } }); // no "accept": see filePick
  const add = el("label", { className: "set pick add" }, el("span", { textContent: t("music") }), name, input), off = el("button", { className: "icon", innerHTML: icon("x"), ariaLabel: t("musOff"), onclick() { music = null; show(); } });
  const vol = el("select", { onchange() { app.musVol = +vol.value; saveApp(); hush(); } }, ...options(t("musVols").split("|").map((n, i) => [i + 1, n]), app.musVol)), loud = el("label", { className: "set", hidden: true }, t("musVol"), vol), about = say(t("musSay"));
  const clean = el("select", { onchange() { app.clean = clean.value; saveApp(); show(); } }), tidy = el("label", { className: "set", hidden: true }, t("clean"), clean);
  const ears = [0, 1].map(i => el("button", { className: "big soft", onclick: () => listen(i) })), both = el("div", { className: "two ears", hidden: true }, ...ears), bad = say("");
  const row = el("div", { className: "mus", hidden: true }, add, off), rows = [tidy, row, loud, about, both, bad], want = () => { const c = tidy.hidden ? "" : app.clean; return film && (music || c) ? { music, vol: app.musVol, clean: c } : null; };
  const hush = () => { turn++; if (playing) { playing.onended = null; playing.stop(); playing = null; } ears.forEach((b, i) => { b.textContent = t(i ? "after" : "before"); b.disabled = false; }); };
  function show() { hush(); name.textContent = music ? music.name : t("musPick"); off.hidden = !music; loud.hidden = about.hidden = !music; both.hidden = !want(); bad.hidden = true; changed(!!want(), busy); }
  const oops = (e, k) => { console.warn(e); bad.textContent = t(k); bad.hidden = false; };
  async function take(f) {
    let no; music = null; busy = input.disabled = true; show(); name.textContent = t("prep"); try { await film.tune(f, app.clean); } catch (e) { no = e; }
    if (!busy) return; // the dialog was closed
    busy = input.disabled = false; if (!no) music = f; show(); if (no) oops(no, "musBad");
  }
  const aloud = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { } }; // iPhone: also with the ringer off
  async function listen(i) {
    const was = playing?.i === i; hush(); if (was) return; const now = turn; bad.hidden = true; aloud("playback"); ctx ||= new AudioContext(); ctx.resume(); ears[i].textContent = t("prep"); // the tap opens the sound on iPhone
    try {
      const s = await film.listen(i ? want() : null); if (now !== turn) return; const b = ctx.createBuffer(s.l.length, s.l[0].length, s.rate), p = ctx.createBufferSource(); s.l.forEach((x, c) => b.copyToChannel(x, c));
      p.buffer = b; p.connect(ctx.destination); p.onended = hush; p.i = i; p.start(); playing = p; ears[i].textContent = t("halt");
    } catch (e) { if (now !== turn) return; hush(); oops(e, "sndNo"); }
  }
  return {
    rows, want, stop() { busy = false; hush(); if (ctx) { ctx.close(); ctx = null; aloud("auto"); } },
    async start(f) {
      if (f.slow() || !await Sound.able()) { about.textContent = t("musNo"); about.hidden = false; return; }
      film = f; row.hidden = false; const l = Object.keys(Sound.cleaners), n = t("cleanKinds").split("|");
      if (l.length && f.sound) { clean.append(...options([["", n[0]], ["auto", l.length > 1 ? n[1] : t("cleanOn")], ["light", n[2]], ["strong", n[3]]].filter(([k]) => !k || k === "auto" || l.length > 1 && l.includes(k)), app.clean)); tidy.hidden = false; }
      show();
    },
  };
}
