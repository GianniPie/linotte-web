// The standard test bench: page side. Injected by lab-setup.js into a game that is open and paused. It makes the page the same every time and
// then lets ONE factor at a time (or a set of them) move. Nothing here plays the game: the pieces are put on the board by hand.
//
// Frozen always (the noise): the turn clock (the game's own pause), the bot (same pause), ROLL and DONE (their nudge), the dice, the glow of the
// player on turn. Factors that can be given back: glow, pieces (12, each replaying on a fixed rhythm), sky (the background's own movement,
// the fire burning), board (the board's own movement), sparks (the sparks of a line across the board, every 4 s).
(() => {
  if (window.__lab) return;
  const L = (window.__lab = { f: {}, pieceTimers: [], sparkTimer: 0, pieces: [], period: 6000, fx: null });
  const css = document.createElement("style");
  css.textContent = `
    #rollBtn, #doneBtn, #rollBtn *, #doneBtn * { animation: none !important; }
    .clock-pause, .clock-pause *, #clock-wrap * { animation: none !important; }
    .die, .die * { animation: none !important; transition: none !important; }
    body:not(.lab-glow) .player, body:not(.lab-glow) .player::before, body:not(.lab-glow) .player::after { animation: none !important; }
    body:not(.lab-sky) .bg-fx, body:not(.lab-sky) .bg-fx * { animation: none !important; }
    body:not(.lab-sky) .fx-anim { background-image: var(--fx-still) !important; }
    body:not(.lab-board) .tile, body:not(.lab-board) .tile * { animation: none !important; }`;
  document.head.append(css);
  const CELLS = [[0, 0], [0, 2], [0, 4], [1, 1], [1, 3], [2, 0], [2, 2], [2, 4], [3, 1], [3, 3], [4, 0], [4, 4]];

  /** pause the game (clock and bot stop: the game's own pause) and put 12 pieces of the theme on the board, none of them moving on its own */
  L.freeze = async (theme, period = 6000) => {
    L.period = period;
    const b = document.getElementById("pause-btn");
    if (b && !b.classList.contains("is-paused")) b.click();
    L.fx = (await import("/themes/registry.js")).PIECE_FX;
    const { optionsOf } = await import("/themes/manifests.js");
    // the first three pieces of the theme (any theme: the classic one has no movement in its pieces, and then the pieces factor measures as the base)
    const files = optionsOf("piece").filter((o) => o && o.theme === theme).slice(0, 3).map((o) => `/themes/${o.theme}/piece/${o.file}`);
    L.pieces = CELLS.map(([r, c], i) => {
      const p = document.getElementById("p" + r + c);
      p.style.backgroundImage = `url(${files[i % files.length]})`;
      p.parentElement.style.opacity = "1";
      return { p, file: files[i % files.length] };
    });
    await new Promise((r) => setTimeout(r, 600));
    L.pieces.forEach(({ p }) => clearTimeout(p.fxTimer)); // the game's own random replays: off, the lab plays them
  };

  const playPieces = (on) => {
    L.pieceTimers.forEach(clearTimeout); L.pieceTimers = [];
    if (!on) return;
    L.pieces.forEach(({ p, file }, i) => {
      const go = () => {
        L.fx[file]?.play([...p.querySelectorAll(":scope > .pfx")]);
        L.pieceTimers[i] = setTimeout(go, L.period);
      };
      L.pieceTimers[i] = setTimeout(go, (i * L.period) / L.pieces.length); // staggered: about five are moving at any time
    });
  };
  const playSparks = (on) => {
    clearInterval(L.sparkTimer);
    if (!on) return;
    let k = 0;
    const go = async () => { const m = await import("/shared/fairyTrail.js"); const r = k++ % 5; m.playFairyTrail([[r, 0], [r, 1], [r, 2], [r, 3], [r, 4]], {}); };
    go(); L.sparkTimer = setInterval(go, 4000);
  };

  /** which factors move now: { glow, pieces, sky, board, sparks }. The change is made in a quiet moment: the sparks of the condition before are
   *  stopped and waited for (while they play the core holds the themes, and when it lets go it plays again what it had paused, even a movement
   *  that the CSS has since cancelled), then what is not wanted is cancelled for good. */
  L.set = async (f) => {
    playPieces(false); playSparks(false);
    for (let i = 0; i < 80 && document.body.classList.contains("fx-held"); i++) await new Promise((r) => setTimeout(r, 100));
    L.f = f;
    document.body.classList.toggle("lab-glow", Boolean(f.glow));
    document.body.classList.toggle("lab-sky", Boolean(f.sky));
    document.body.classList.toggle("lab-board", Boolean(f.board));
    await new Promise((r) => setTimeout(r, 300));
    const off = [];
    if (!f.sky) off.push(".bg-fx"); if (!f.glow) off.push(".player"); if (!f.board) off.push(".tile");
    for (const a of document.getAnimations()) {
      const t = a.effect?.target;
      if (t && !t.closest?.(".pfx") && off.some((sel) => t.closest?.(sel))) a.cancel();
    }
    playPieces(Boolean(f.pieces));
    playSparks(Boolean(f.sparks));
  };

  /** the pace of the page's frames for `ms` milliseconds (requestAnimationFrame): how many, the time between two (median, 95th and 99th percentile, in ms),
   *  how many took over 25 ms (a missed beat or more) and over 50 ms. Measured in the page, so it needs no recording and costs next to nothing. */
  L.frames = (ms) => new Promise((resolve) => {
    const d = []; let last = 0; const t0 = performance.now();
    const tick = (t) => {
      if (last) d.push(t - last);
      last = t;
      if (t - t0 < ms) return requestAnimationFrame(tick);
      const sorted = d.slice().sort((a, b) => a - b), q = (x) => Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * x))] * 10) / 10;
      resolve({ n: d.length, fps: Math.round((d.length / ((t - t0) / 1000)) * 10) / 10, p50: q(0.5), p95: q(0.95), p99: q(0.99), jank: d.filter((x) => x > 25).length, long: d.filter((x) => x > 50).length });
    };
    requestAnimationFrame(tick);
  });

  /** what is moving right now, as proof that the page is the one wanted */
  L.snapshot = () => {
    const seen = {};
    for (const a of document.getAnimations()) {
      const t = a.effect?.target;
      const who = t ? (t.id ? "#" + t.id : "." + String(t.className?.baseVal ?? t.className).trim().split(/\s+/)[0]) : "?";
      const key = who + ":" + (a.animationName || a.transitionProperty || "waapi");
      seen[key] = (seen[key] || 0) + (a.playState === "running" ? 1 : 0);
    }
    return {
      paused: document.getElementById("pause-btn")?.classList.contains("is-paused"),
      pieces: L.pieces.filter(({ p }) => p.classList.contains("pfx-on")).length,
      layers: document.querySelectorAll(".pfx").length,
      body: [...document.body.classList].filter((c) => /^(lab-|fx-|game-)/.test(c)).join(" "),
      running: Object.fromEntries(Object.entries(seen).filter(([, n]) => n > 0)),
    };
  };
})();
