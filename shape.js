// Turns a wide picture into an upright 9:16 one: a part of it, or all of it over a blurred copy. The preview and both ways
// of making the video draw through here, so they match.
"use strict";
const Shape = (() => {
  const even = n => Math.max(2, Math.round(n / 2) * 2), KINDS = ["crop", "blur"];
  const wide = (w, h) => w * 16 > h * 9 * 1.02; // a phone video a few lines off 9:16 isn't worth changing
  /** The new size. A crop is as wide as the picture's short side, so it isn't blown up more than it has to be. */
  const size = (kind, w, h) => { const W = even(Math.min(1080, kind === "crop" ? Math.min(w, h) : w)); return [W, even(W * 16 / 9)]; };
  // No canvas filter: older iPhones don't have it. Halving down to a few pixels and doubling back up is as smooth and costs little.
  let steps; const step = i => (steps ||= [144, 72, 36, 18].map(w => { const c = document.createElement("canvas"); c.width = w; c.height = w * 16 / 9; const g = c.getContext("2d", { alpha: false }); g.imageSmoothingQuality = "high"; return g; }))[i];
  /** pic(ctx, x, y, w, h) draws the whole w × h picture, upright, into that place; at: 0 (left) to 1 (right). */
  function paint(g, W, H, pic, w, h, kind, at) {
    const cover = (g, W, H, at) => { const k = Math.max(W / w, H / h); pic(g, Math.round((W - w * k) * at), Math.round((H - h * k) / 2), Math.round(w * k), Math.round(h * k)); };
    if (kind === "crop") return cover(g, W, H, at);
    const a = step(0), to = (g, from) => g.drawImage(from.canvas, 0, 0, g.canvas.width, g.canvas.height); cover(a, 144, 256, .5); a.fillStyle = "#0004"; a.fillRect(0, 0, 144, 256);
    for (const i of [1, 2, 3]) to(step(i), step(i - 1)); for (const i of [2, 1, 0]) to(step(i), step(i + 1));
    to(g, a); const y = Math.round((H - h * W / w) / 2); pic(g, 0, y, W, H - 2 * y);
  }
  return { KINDS, wide, size, paint };
})();
