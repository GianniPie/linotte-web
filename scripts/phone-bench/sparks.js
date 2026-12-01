// During a game measurement (SPARKS=1 in bench.sh): the sparks of a line cross the board every 4 seconds, as when a line is made, so that what the
// themes do while sparks play is measured. HOLD=1 puts the old rule back (the fire stands still during the sparks) to compare. bench.sh fills in __MS__ and __HOLD__.
const HOLD = __HOLD__;
if (HOLD) await evaluate("(() => { const s = document.createElement('style'); s.textContent = 'body.fx-held .fx-anim { background-image: var(--fx-still) !important; }'; document.head.append(s); return 1; })()");
const t0 = Date.now(); let k = 0;
while (Date.now() - t0 < __MS__) {
  await evaluate("(async () => { const m = await import('/shared/fairyTrail.js'); const r = " + (k % 5) + "; m.playFairyTrail([[r,0],[r,1],[r,2],[r,3],[r,4]], {}); return 1; })()");
  k++;
  await sleep(4000);
}
return k;
