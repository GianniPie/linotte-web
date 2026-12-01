// Opens a game against the bot (no move is played), pauses it and puts the lab on it. Placeholders are filled in by lab-run.sh.
await evaluate(`(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k);
  localStorage.setItem('linotte-role','admin'); localStorage.setItem('linotte-dev-pro','dev-admin'); localStorage.setItem('linotte-consent','1'); localStorage.removeItem('linotte-saved-game');
  for (const c of ['background=__BG__','boardSkin=__BS__','piece=__PC__','diceFaces=__DF__','fxOn=true']) document.cookie = c + '; path=/; max-age=31536000'; return 1; })()`);
await send("Page.reload"); await sleep(5000);
await evaluate(`(() => { const b = document.getElementById('home-vs-bot-btn'); if (b && b.offsetParent) b.click(); return 1; })()`); await sleep(1500);
await evaluate(`(() => { const o = [...document.querySelectorAll('.button, button')].find(e => /points|punti/i.test(e.textContent) && e.offsetParent); o && o.click(); return 1; })()`);
await sleep(12000); // the countdown and the coin flip
await evaluate(fs.readFileSync(new URL("lab.js", "file://" + process.cwd() + "/lab/").pathname, "utf8"));
await evaluate(`__lab.freeze('__THEME__', __PERIOD__)`);
await sleep(1500);
return await evaluate(`__lab.snapshot()`);
