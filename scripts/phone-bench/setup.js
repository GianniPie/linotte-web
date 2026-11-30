// Puts the game in the state to be measured (bench.sh fills the __NAMES__ in and runs it through cdp.mjs):
// the looks are set by cookies (ids, "<theme>:<name>"), then the page opens the home, the menu or a game against the bot until
// __N__ pieces are on the board.
const BG = "__BG__", BS = "__BS__", PC = "__PC__", DF = "__DF__", SCREEN = "__SCREEN__", N = __N__, FX = __FX__;
await evaluate(`(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k);
  localStorage.setItem('linotte-role','admin'); localStorage.setItem('linotte-dev-pro','dev-admin'); localStorage.setItem('linotte-consent','1'); localStorage.removeItem('linotte-saved-game');
  for (const c of ['background=${BG}','boardSkin=${BS}','piece=${PC}','diceFaces=${DF}','fxOn=${FX}']) document.cookie = c + '; path=/; max-age=31536000'; return 1; })()`);
await send("Page.reload"); await sleep(5000);
if (SCREEN === "menu") { await evaluate(`(() => { const b = document.querySelector('.home-settings'); b && b.click(); return 1; })()`); await sleep(2500); }
if (SCREEN === "game") {
  await evaluate(`(() => { const b = document.getElementById('home-vs-bot-btn'); if (b && b.offsetParent) b.click(); return 1; })()`); await sleep(1500);
  await evaluate(`(() => { const o = [...document.querySelectorAll('.button, button')].find(e => /points/i.test(e.textContent) && e.offsetParent); o && o.click(); return 1; })()`); await sleep(4500);
  let last = 0; const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < 240000) {
    n = await evaluate(`[...document.querySelectorAll('.tile .piece')].filter(p => p.style.backgroundImage && p.style.backgroundImage !== 'none' || p.classList.contains('pfx-on')).length`);
    if (n >= N) break;
    if (Date.now() - last > 6500) { last = Date.now();
      await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }))`); await sleep(2300);
      await evaluate(`(() => { const r = document.querySelector('.result.highlighted') || document.querySelector('.result.selectable'); r && r.click(); for (const t of document.querySelectorAll('.tile')) t.click(); return true; })()`); await sleep(1200);
      await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', code: 'KeyD' }))`);
    }
    await sleep(400);
  }
  await sleep(2500);
}
return await evaluate(`({ ink: document.body.className.match(/ink-[\\w-]+/)?.[0], fxOff: document.body.classList.contains('fx-off'), opts: !!document.getElementById('options-overlay')?.offsetParent, home: !!document.getElementById('home-overlay')?.offsetParent, pieces: [...document.querySelectorAll('.tile .piece')].filter(p => p.style.backgroundImage && p.style.backgroundImage !== 'none' || p.classList.contains('pfx-on')).length })`);
