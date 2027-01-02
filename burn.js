// Draws the timed lines onto the video, all on this phone. movie.js does it with the original sound; where a phone can't,
// the video is played once and recorded, which takes as long as the video and compresses the sound again.
"use strict";
const Burn = (() => {
  const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"];
  const type = () => typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream ? "" : TYPES.find(x => MediaRecorder.isTypeSupported(x)) || "";
  const wait = (v, e) => new Promise((ok, no) => { v.addEventListener(e, ok, { once: true }); v.addEventListener("error", () => no(new Error("video")), { once: true }); });
  /** lines: [{t, at: [start, end], ws}], ws from Words.of; look: {size: 1..3, place: "low" | "mid", shape: "" | "crop" | "blur", x: 0..1, where the crop is, word: light up the word being said} */
  async function open(file, lines, look) {
    const v = document.createElement("video"), src = URL.createObjectURL(file), canvas = document.createElement("canvas"), g = canvas.getContext("2d");
    v.playsInline = true; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none"; document.body.append(v);
    let gone = false, job; const close = () => { if (gone) return; gone = true; job?.(); v.pause(); v.remove(); URL.revokeObjectURL(src); };
    try { const ready = wait(v, "loadedmetadata"); v.src = src; v.load(); await ready; if (!v.videoWidth) throw new Error("video"); await document.fonts.load("700 40px Geez", "ሀ"); } catch (e) { close(); throw e; }
    const k = Math.min(1, 1920 / Math.max(v.videoWidth, v.videoHeight), 1080 / Math.min(v.videoWidth, v.videoHeight)), even = n => Math.round(n * k / 2) * 2;
    const vw = v.videoWidth, vh = v.videoHeight, plans = {}; let W, H, shapes = Shape.wide(vw, vh) ? Shape.KINDS : [];
    const shape = () => shapes.includes(look.shape) ? look.shape : "", form = () => { const s = shape(), [w, h] = s ? Shape.size(s, vw, vh) : [even(vw), even(vh)]; if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; g.imageSmoothingQuality = "high"; } }; form();
    const painter = (W, H, s = shape(), x = look.x) => s && ((g, pic) => Shape.paint(g, W, H, pic, vw, vh, s, x));
    const cue = (s, l = lines) => l.find((x, i) => { const n = l[i + 1]?.at[0] ?? 1e9; return s >= x.at[0] && s < (n - x.at[1] < .5 ? n : x.at[1]); }); // short gaps don't flicker
    const draw = s => { const p = painter(W, H); if (p) p(g, (g, ...at) => g.drawImage(v, ...at)); else g.drawImage(v, 0, 0, W, H); words(g, W, H, s); };
    function words(g, W, H, s, list) {
      const l = cue(s, list); if (!l) return;
      let px = Math.round(Math.min(W, H * .75) * [.055, .07, .09][look.size - 1]); g.font = `700 ${px}px Geez, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
      const rows = [""]; for (const w of l.t.split(/\s+/)) { const x = rows.at(-1) ? rows.at(-1) + " " + w : w; if (g.measureText(x).width > W * .84 && rows.at(-1)) rows.push(w); else rows[rows.length - 1] = x; }
      const most = Math.max(...rows.map(r => g.measureText(r).width)); if (most > W * .92) { px = Math.floor(px * W * .92 / most); g.font = `700 ${px}px Geez, system-ui, sans-serif`; } // one very long word
      const mid = Math.min(H * (look.place === "mid" ? .5 : .74), shape() ? H * .8 - rows.length * px * .675 : H); g.lineWidth = px * .24; g.strokeStyle = "#000"; g.fillStyle = "#fff"; // above TikTok's own caption and buttons
      rows.forEach((r, i) => { const y = mid + (i - (rows.length - 1) / 2) * px * 1.35; g.strokeText(r, W / 2, y); g.fillText(r, W / 2, y); });
      let hot = look.word && l.ws ? Words.now(l.ws, s) : -1; if (hot < 0) return; // same letters in the same place, only yellow
      for (const [i, r] of rows.entries()) { const ws = r.split(" "); if (hot >= ws.length) { hot -= ws.length; continue; } const y = mid + (i - (rows.length - 1) / 2) * px * 1.35, x = (W - g.measureText(r).width) / 2 + g.measureText(ws.slice(0, hot).join(" ") + (hot ? " " : "")).width; g.textAlign = "left"; g.fillStyle = "#FFD60A"; g.strokeText(ws[hot], x, y); g.fillText(ws[hot], x, y); break; }
    }
    const first = lines[0] ? (lines[0].at[0] + lines[0].at[1]) / 2 : 0;
    const peek = async () => { if (job) return; form(); const to = Math.min(first, v.duration - .05); if (Math.abs(v.currentTime - to) > .01) { const s = wait(v, "seeked"); v.currentTime = to; await s; if (job) return; } draw(first); };
    let fast = await Movie.plan(file); if (fast) { for (const s of shapes) plans[s] = await Movie.resize(fast, ...Shape.size(s, vw, vh)); shapes = shapes.filter(s => plans[s]); } if (gone) throw new Error("stopped");
    let heard; // the sound, once it's needed
    /** What cutting the silences (quiet) and the chosen words (gone, a Set from ws) would take out, or null when it can't be done here. */
    async function cuts(quiet, gone) { const T = fast?.k.soun, a = T && await (heard ??= Mp4.sound(file)), c = a && Cuts.fit(T, Cuts.find(a, lines, quiet, Words.spots(lines, gone))); return c ? { ...c, gone: new Set([...gone].filter(w => c.cuts.some(([x, y]) => w.s + T.delay < y && w.e + T.delay > x))) } : null; /* a word stays in the captions when no cut takes it out */ }
    async function make(step, cut, mix) { // mix: {music, vol, clean} makes the sound anew
      if (!fast) return record(step);
      let lock; try { lock = await navigator.wakeLock?.request("screen"); } catch { }
      let on = !gone; job = () => { on = false; };
      const left = cut?.gone.size ? Words.without(lines, cut.gone) : lines; if (!cut?.cuts.length) cut = null; const S = fast.k.soun, wait = S ? S.delay - (S.skip / S.ts < .25 ? 0 : S.skip / S.ts) : 0, to = x => cut ? cut.shift(x + wait) : x + wait; // the lines count from the sound's start
      const list = left.map(l => ({ t: l.t, at: l.at.map(to), ws: l.ws?.map(w => ({ t: w.t, s: to(w.s), e: to(w.e) })) }));
      const p = shape() ? { ...plans[shape()] } : fast; if (p !== fast) p.paint = painter(p.w, p.h);
      let snd; if (mix) try { snd = await Sound.make(file, fast.k, { ...mix, lines, cut }, p => step(p * .2), () => on); } catch (e) { lock?.release(); job = null; if (on) { console.error(e); throw new Error("sound"); } throw e; }
      try { const b = await Movie.make(file, p, (g, s) => words(g, p.w, p.h, s, list), snd ? p => step(.2 + p * .8) : step, () => on, cut, snd); close(); return b; }
      catch (e) { if (!on) throw e; console.error(e); fast = null; job = null; throw new Error("again"); } // the next tap records instead
      finally { lock?.release(); }
    }
    async function record(step) { // call it straight from a tap: playing with sound needs one
      const sound = new AudioContext({ sampleRate: 48000 }), to = sound.createMediaStreamDestination(); sound.createMediaElementSource(v).connect(to); const on = sound.resume();
      v.currentTime = 0; const stream = canvas.captureStream(30); let lock, rec, raf;
      try {
        await v.play(); v.pause(); await on; if (v.currentTime > .01) { const s = wait(v, "seeked"); v.currentTime = 0; await s; } draw(0);
        to.stream.getAudioTracks().forEach(x => stream.addTrack(x));
        const parts = [], mime = type(); rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: W * H > 1e6 ? 2e7 : 1e7, audioBitsPerSecond: 256000 });
        try { lock = await navigator.wakeLock?.request("screen"); } catch { }
        return await new Promise((ok, no) => {
          const hide = () => { if (document.hidden) end(new Error("hidden")); };
          const end = e => { if (!job) return; job = null; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", hide); v.pause(); rec.onstop = () => e ? no(e) : ok(new Blob(parts, { type: mime.split(";")[0] })); if (rec.state !== "inactive") rec.stop(); else rec.onstop(); };
          job = () => end(new Error("stopped")); document.addEventListener("visibilitychange", hide);
          rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; rec.onerror = e => end(e.error || new Error("record")); v.onended = () => { draw(v.duration); setTimeout(end, 120); }; v.onerror = () => end(new Error("video"));
          const tick = () => { draw(v.currentTime); step(v.currentTime / v.duration); raf = requestAnimationFrame(tick); };
          rec.start(1000); v.play().then(tick, end);
        });
      } finally { lock?.release(); stream.getTracks().forEach(x => x.stop()); sound.close(); close(); }
    }
    return { canvas, peek, make, close, slow: () => !fast, cuts, sound: !!fast?.k.soun, shapes, spare: vw * 16 / (vh * 9) - 1,
      tune: (f, clean) => Sound.open(f, fast.k, clean), listen: mix => Sound.sample(file, fast.k, { ...mix, lines }, Math.max(0, (lines[0]?.at[0] || 0) - 2), 12) };
  }
  return { open, type };
})();
