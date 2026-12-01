// The global rules for everything that moves in a theme (see themes/README.md). A theme's elements never decide when
// they may move: they ask this module for their timers, layers and animations, and the rules below apply to all of them.
//
//  - Effects are off when the player switched them off, when the battery is low, when the phone asks for less motion.
//  - Nothing moves while the page is in the background, while the home or the options cover the game, or while the
//    table turns (FLIP, same table).
//  - Between two movements nothing runs: a timer starts a short animation, and that is all.
//  - While a game is over (its end card, the sparks, the shake and the confetti are what is on screen), and while the sparks of a line
//    play, everything that moves in a theme stands still, in the place it was, and nothing new starts: the game's own effects
//    have all the phone's graphics.

const state = { reduced: false, covered: false, flipping: false, held: false };
const flag = (name, on) => document.body.classList.toggle(name, on);

/** May something move right now? The sky is shown by the home and the options too, so being covered does not stop it. */
export const motionAllowed = (sky = false) => !document.hidden && !state.reduced && !state.flipping && !state.held && (sky || !state.covered);
export const isReduced = () => state.reduced;
export const isFlipping = () => state.flipping;

/** Effects off (the switch, a low battery, the phone's "reduce motion"): the still drawings stay, nothing moves. */
export function setReduced(on) {
    state.reduced = Boolean(on);
    flag("fx-off", state.reduced);
}

/** The game is out of sight under the home or the options. */
export function setCovered(on) {
    state.covered = Boolean(on);
    flag("game-covered", state.covered);
    syncHold();
}

// ----- a game is over, or sparks are playing: everything that moves in a theme stands still -----
// From the moment a game ends until a new one starts (or the home opens over it), and while the sparks of a line play, the themes' moving layers are paused where they
// are, the timers do not start anything (motionAllowed), and what a stray timer starts meanwhile is paused as it appears. The sparks
// of the last line, the shake of the board and the confetti of the end card are the game's own and are not touched.
const THEME_MOTION = ".bg-fx, [data-fx], [data-fx-live], .pfx"; // (data-fx-live: an element that is not a layer of the theme's own, a board tile, says that it is moving)
const frozen = new Set();
let gameOver = false;
let effects = false; // an effect of the game's own is playing (the sparks)
let effectsTimer = 0, effectsSafety = 0;
let watcher = null;

// What never ends (clouds drifting, rain falling) is paused where it is. What comes and goes (a bolt, a glint, a petal, a flipper) is
// brought to its end at once, as when the table turns: stopped half way, a bolt would hold the sky white. A movement whose `id` is
// "fx-hold" (a gust leaning the grass) is paused where it is too: brought to its end at once, the grass would snap upright.
function freezeIn(root) {
    if (!root.getAnimations) return;
    for (const a of root.getAnimations({ subtree: true })) {
        if (a.playState !== "running") continue;
        if (a.id === "fx-hold" || a.effect?.getComputedTiming().iterations === Infinity) { a.pause(); frozen.add(a); }
        else { try { a.finish(); } catch { /* an endless one */ } }
    }
}

function syncHold() {
    flag("fx-over", gameOver && !state.covered); // (an animated picture, .fx-anim, stands still for this one only: it keeps going during the sparks)
    const want = (gameOver || effects) && !state.covered;
    if (want === state.held) return;
    state.held = want;
    flag("fx-held", want);
    if (want) {
        document.querySelectorAll(THEME_MOTION).forEach(freezeIn);
        watcher = new MutationObserver((records) => {
            for (const record of records) for (const node of record.addedNodes) {
                if (node.nodeType !== 1) continue;
                if (node.closest?.(THEME_MOTION)) freezeIn(node);
                else node.querySelectorAll?.(THEME_MOTION).forEach(freezeIn);
            }
        });
        watcher.observe(document.body, { childList: true, subtree: true });
    } else {
        watcher?.disconnect();
        watcher = null;
        frozen.forEach((a) => { try { a.play(); } catch { /* gone with its element */ } });
        frozen.clear();
    }
}

/**
 * An effect of the game's own that wants all of the graphics is on screen (true) or is done (false): the sparks of a line. The
 * themes stand still meanwhile, as when a game is over. A short wait before letting go, so two effects one after the other do not
 * freeze and thaw in between, and a limit in case the end is never told.
 */
export function setGameEffects(on) {
    clearTimeout(effectsTimer);
    if (on) {
        effects = true;
        clearTimeout(effectsSafety);
        effectsSafety = setTimeout(() => { effects = false; syncHold(); }, 8000);
        syncHold();
    } else {
        effectsTimer = setTimeout(() => { effects = false; clearTimeout(effectsSafety); syncHold(); }, 300);
    }
}

/** A game ended (true) or a new one started (false). */
export function setGameOver(on) {
    gameOver = Boolean(on);
    syncHold();
}

// While the table turns: the moving layers are hidden (CSS, core.css) and what is still moving is brought to its end.
let flipTimer = 0;
export function startFlip(ms = 750) {
    state.flipping = true;
    flag("flipping", true);
    // a short movement still going (a flipper, a lid) rests where it ends instead of stopping half way
    document.querySelectorAll("[data-fx-live]").forEach((el) => el.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch { /* an endless one */ } }));
    clearTimeout(flipTimer);
    flipTimer = setTimeout(() => { state.flipping = false; flag("flipping", false); }, ms);
}

const between = (min, max) => min + Math.random() * (max - min);

/**
 * The scope of one element (`sky`: the sky, which keeps moving under the home and the options): its timers and layers, all stopped together. `scope.every(min, max, fn, { first })` runs `fn` every
 * `min` to `max` milliseconds, but only when motion is allowed (otherwise that turn is skipped, the timer goes on). `fn` may
 * return the number of ms to wait for the next one (a second flash right after the first). `first` is the wait before the
 * first one (default: the same as the others).
 */
export function scope({ sky = false } = {}) {
    const timers = new Set();
    const api = {
        every(min, max, fn, { first } = {}) {
            const entry = { id: 0 };
            const tick = () => {
                let next = between(min, max);
                if (motionAllowed(sky)) { const r = fn(); if (typeof r === "number") next = r; }
                entry.id = setTimeout(tick, next);
            };
            entry.id = setTimeout(tick, first ?? between(min, max));
            timers.add(entry);
            return { stop() { clearTimeout(entry.id); timers.delete(entry); } };
        },
        /** a short animation of one element, only when motion is allowed (null otherwise) */
        animate(el, keyframes, options) {
            return motionAllowed(sky) ? el.animate(keyframes, options) : null;
        },
        /** a layer for the element's moving parts: marked data-fx, so the global rules (core.css) reach it */
        layer(host, tag, className) {
            const el = document.createElement(tag);
            el.className = className;
            el.dataset.fx = "";
            host.append(el);
            return el;
        },
        stop() { timers.forEach((t) => clearTimeout(t.id)); timers.clear(); },
    };
    return api;
}
