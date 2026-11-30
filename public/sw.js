// Linotte service worker -- makes the game playable fully offline once it's
// been opened online at least once. Previously this file only registered
// itself and had no install/fetch logic at all, so nothing was ever
// actually cached.
//
// Two layers:
// 1. PRECACHE_URLS is fetched and stored up front on install -- the app
//    shell plus every piece/background/dice/sound asset, so a fresh
//    offline load already has everything the game can randomly pick from
//    (pieces, backgrounds and dice are all chosen from pools at runtime --
//    see shared/assets.js -- not just whichever ones happened to render on
//    a given visit).
// 2. The fetch handler below also opportunistically caches anything else
//    requested as it's requested (cache-first, falling back to network and
//    saving the result) -- anything of our own that precaching missed. The
//    fonts and the confetti library are bundled (public/fonts, public/vendor),
//    so the app loads nothing from other sites.

// Bump when sw.js's own strategy changes, or to flush stale copies. App files (see isAppShell) no
// longer depend on this to update -- they are fetched network-first -- but a
// new name evicts the stale copies older installs are holding.
const CACHE_VERSION = "linotte-v2.35.19";

const PRECACHE_URLS = [
    "/",
    "/index.html",
    "/linotte.css",
    "/a11y.js",
    "/diagnostics.js",
    "/online.css",
    "/home.css",
    "/resources/images/stats.svg",
    "/resources/images/devil-2.svg",
    "/resources/images/devil-vs-3.svg",
    "/resources/images/ranking.svg",
    "/resources/images/levelroad.svg",
    "/resources/images/chat.svg",
    "/resources/images/chat/ok.svg",
    "/resources/images/chat/hahah.svg",
    "/resources/images/chat/wow.svg",
    "/resources/images/chat/pig.svg",
    "/resources/images/chat/peach.svg",
    "/resources/images/chat/roll.svg",
    "/resources/images/chat/heart.svg",
    "/resources/images/chat/grrr.svg",
    "/resources/images/chat/mhhh.svg",
    "/resources/images/chat/pls.svg",
    "/resources/images/chat/thx.svg",
    "/resources/images/chat/hey.svg",
    "/resources/images/chat/tick.svg",
    "/resources/images/chat/ding.svg",
    "/resources/images/avatar-guest.svg",
    "/animations.css",
    "/linotte.js",
    "/version.js",
    "/online.js",
    "/push.js",
    "/botlab-client.js",
    "/auth.js",
    "/stats.js",
    "/ads.js",
    "/ads.css",
    "/levels.css",
    "/i18n.js",
    "/lang/it.js",
    "/lang/fr.js",
    "/lang/es.js",
    "/lang/pt.js",
    "/lang/zh.js",
    "/demo.js",
    "/demo.css",
    "/config.js",
    "/vendor/socket.io.esm.min.js",
    "/vendor/confetti.browser.js",
    "/fonts/fonts.css",
    "/fonts/changa-one-latin-400-normal.woff2",
    "/fonts/atkinson-hyperlegible-latin-400-normal.woff2",
    "/fonts/atkinson-hyperlegible-latin-700-normal.woff2",
    "/fonts/noto-sans-sc-900-linotte.woff2",
    "/legal/terms.html",
    "/legal/privacy.html",
    "/legal/support.html",
    "/manifest.json",

    "/shared/accounts.js",
    "/shared/assets.js",
    "/shared/botAI.js",
    "/shared/chat.js",
    "/shared/level.js",
    "/shared/demoScripts.js",
    "/shared/fairyTrail.js",
    "/shared/gameController.js",
    "/shared/gameEngine.js",
    "/shared/pieces.js",
    "/shared/playerNames.js",
    "/shared/turn.js",
    "/shared/themes.js",
    "/themes/core/motion.js",
    "/themes/core/theme-host.js",
    "/themes/core/background.js",
    "/themes/core/core.css",
    "/themes/core/piece-fx.js",
    "/themes/core/theme-core.js",
    "/themes/manifests.js",
    "/themes/registry.js",
    "/themes/themes.json",
    "/themes/core/cards.js",
    "/themes/core/styles.js",
    "/shared/utils.js",


    "/resources/favicon/apple-touch-icon.png",
    "/resources/favicon/favicon-96x96.png",
    "/resources/favicon/favicon.ico",
    "/resources/favicon/favicon.svg",
    "/resources/favicon/web-app-manifest-192x192.png",
    "/resources/favicon/web-app-manifest-512x512.png",

    "/resources/images/board_n.svg",
    "/resources/images/board_p.svg",
    "/resources/images/board_t.svg",
    "/resources/images/g1.svg",
    "/resources/images/g10455.svg",
    "/resources/images/g10456.svg",
    "/resources/images/g10481.svg",
    "/resources/images/g10482.svg",
    "/resources/images/g10483.svg",
    "/resources/images/g10484.svg",
    "/resources/images/g10485.svg",
    "/resources/images/g10486.svg",
    "/resources/images/g10491.svg",
    "/resources/images/g10492.svg",
    "/resources/images/g10493.svg",
    "/resources/images/g10495.svg",
    "/resources/images/g10496.svg",
    "/resources/images/g10497.svg",
    "/resources/images/g10498.svg",
    "/resources/images/g2.svg",
    "/resources/images/g3.svg",
    "/resources/images/g4.svg",
    "/resources/images/g5.svg",
    "/resources/images/g6.svg",
    "/resources/images/g7.svg",
    "/resources/images/g8.svg",
    "/resources/images/p105-coin.svg",
    "/resources/images/p105-pawn.svg",
    "/resources/images/t001.svg",
    "/resources/images/t002.svg",
    "/resources/images/t003.svg",
    "/resources/images/t004.svg",
    "/resources/images/tie.svg",

    "/resources/sounds/combination.mp3",
    "/resources/sounds/roll.mp3",
    "/resources/sounds/ticTac.mp3",
    "/resources/sounds/timeOver.wav",
];

// The themes are blocks that are listed and run: the list (themes/themes.json) says which there are, and each brings the list of
// its own files (themes/<id>/files.json, written by `npm run themes:files`). This worker names no theme.
async function themeUrls() {
    const ids = await (await fetch("/themes/themes.json")).json();
    const lists = await Promise.all(ids.map(async (id) => {
        try {
            const files = await (await fetch(`/themes/${id}/files.json`)).json();
            return [`/themes/${id}/files.json`, ...files.map((file) => `/themes/${id}/${file}`)];
        } catch {
            return []; // a theme without its list is still used (the worker keeps what it loads), and must not stop the others being kept
        }
    }));
    return lists.flat();
}

self.addEventListener("install", (event) => {
    event.waitUntil(
        Promise.all([caches.open(CACHE_VERSION), themeUrls().catch((err) => { console.warn("[sw] themes list failed:", err); return []; })]).then(([cache, themeFiles]) =>
            // allSettled, not addAll: addAll aborts the ENTIRE precache if
            // even one of 130+ requests 404s -- one missing/renamed file
            // would otherwise silently leave the whole app uncached.
            Promise.allSettled(
                [...PRECACHE_URLS, ...themeFiles].map((url) =>
                    cache.add(url).catch((err) => console.warn("[sw] precache failed:", url, err))
                )
            )
        ).then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// HTML/CSS/JS/manifest: network-first, so a deploy reaches users on their next
// online visit instead of being hidden behind a cache-first copy forever;
// the cached copy is only the offline fallback.
function isAppShell(url) {
    if (url.origin !== self.location.origin) return false;
    return url.pathname === "/" || /\.(html|css|js|json)$/.test(url.pathname);
}

function putInCache(request, response) {
    // Only cache real, complete responses; "opaque" cross-origin ones
    // (status 0) can't be inspected but are still usable offline later.
    if (response && (response.status === 200 || response.type === "opaque")) {
        const copy = response.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
    }
}

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    const url = new URL(event.request.url);

    // Live game traffic (socket.io long-polling, same- or cross-origin) and
    // invite links must always hit the network -- a cached poll response
    // would feed the game stale or someone else's messages.
    if (url.pathname.startsWith("/socket.io/") || url.pathname.startsWith("/j/") || url.pathname === "/healthz") return;

    if (isAppShell(url)) {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    putInCache(event.request, response);
                    return response;
                })
                .catch(() =>
                    caches.match(event.request).then((cached) => {
                        if (cached) return cached;
                        if (event.request.mode === "navigate") return caches.match("/index.html");
                        return undefined;
                    })
                )
        );
        return;
    }

    // Our own art and sounds: stale-while-revalidate -- served instantly from
    // the cache (works offline), and refreshed from the network in the
    // background so a file replaced under the same URL (the app icons were)
    // shows up on the next open instead of being pinned to the old copy.
    if (url.origin === self.location.origin) {
        event.respondWith(
            caches.match(event.request).then((cached) => {
                const refresh = fetch(event.request)
                    .then((response) => {
                        putInCache(event.request, response);
                        return response;
                    })
                    .catch(() => undefined);
                return cached || refresh;
            })
        );
        return;
    }

    // Other sites (the sign-in service, the game server's API): live data,
    // never cached -- a copy would freeze it.
});
