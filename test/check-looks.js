// Checks how the looks (dice, backgrounds, board skins, pieces) are known (themes/manifests.js): by an id that its theme writes.
// What is saved and sent is the id, never the number this page gives the option for its lists, which may be different somewhere else.
//   node test/check-looks.js
import assert from "node:assert/strict";
import { ALL_THEMES, optionsOf, lookToWire, lookFromWire } from "../public/themes/manifests.js";
import { pieceColor, pieces } from "../public/shared/assets.js";

for (const kind of ["background", "board", "dice", "piece"]) {
  const list = optionsOf(kind);
  const handles = new Set();
  for (const option of list) {
    if (!option) continue;
    assert.match(option.id, /^[a-z0-9-]+:[a-z0-9-]+$/, `${kind} id "${option.id}" is not "<theme>:<name>"`);
    assert.ok(option.id.startsWith(option.theme + ":"), `${option.id} is not its theme's (${option.theme})`);
    assert.ok(!handles.has(option.index), `${kind} number ${option.index} is given twice`);
    handles.add(option.index);
    // what is saved and sent: the id; and it means the same option when it comes back
    const wire = lookToWire(kind, option.index);
    assert.equal(wire, option.id, `${option.id}: what is saved`);
    assert.equal(lookFromWire(kind, wire), option.index, `${option.id}: it comes back as itself`);
    assert.equal(lookFromWire(kind, option.id), option.index, `${option.id}: by its id`);
  }
  assert.equal(lookFromWire(kind, -1), -1, "-1 is no choice");
  assert.equal(lookFromWire(kind, "nothing:here"), null, "an id nobody has");
  assert.equal(lookFromWire(kind, 3), null, "a number from an old version means nothing now");
  assert.equal(lookFromWire(kind, "3"), null, "nor an old number kept as text (a cookie)");
  assert.equal(lookFromWire(kind, null), null);
  assert.equal(lookToWire(kind, -1), -1);
}

// a theme (the main one apart, which has the plain pieces) has three pieces
for (const theme of ALL_THEMES) if (!theme.free) assert.equal(theme.piece.length, 3, `${theme.id}: a theme has three pieces (it has ${theme.piece.length})`);

// a piece's colour is in its manifest: "#rrggbb"
for (const theme of ALL_THEMES) for (const o of theme.piece) assert.match(o.color, /^#[0-9a-f]{6}$/, `${o.id} needs a colour like "#3d6df0"`);
for (let i = 0; i < pieces.length; i++) assert.match(pieceColor(i), /^#[0-9a-f]{6}$/);

console.log(`ok: ${["background", "board", "dice", "piece"].map((k) => optionsOf(k).filter(Boolean).length + " " + k).join(", ")} known by id, saved and sent as ids`);
