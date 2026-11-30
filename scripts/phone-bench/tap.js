// During a game measurement: a tap on a die every second and a roll every sixth (the moments where a dropout was seen). bench.sh fills in __MS__.
const t0 = Date.now(); let k = 0;
while (Date.now() - t0 < __MS__) {
  await evaluate("(() => { const ds = document.querySelectorAll('.die'); const d = ds[" + (k % 5) + "]; if (d) d.click(); return ds.length; })()");
  k++;
  if (k % 6 === 0) await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }))`);
  await sleep(1000);
}
return k;
