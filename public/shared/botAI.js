// Bot AI for Linotte — pure decision functions.
// These take game state and return decisions only; they never touch the
// DOM or dispatch actions themselves. That's left to whoever orchestrates
// the bot's turn (currently public/linotte.js), so this file can also be
// reused server-side later without changes.
//
// ---------------------------------------------------------------------
// Shared rules for BOTH strategies, in priority order, for every cell
// the bot considers placing on:
//   1. Does it realize a point (complete a 3/4/5-in-a-row)?
//   2. Is the tile itself rarer/harder to roll (see boardProbabilities)?
//   3. Does it block the opponent (sits in a line they're building)?
//   4. General bias: place close to the bot's own existing pieces.
//
// The ONLY difference between the two named strategies:
//   - "speed" races to complete an actual 5-in-a-row as fast as possible
//     (that's how you can win/end the game immediately).
//   - "points" tries to accumulate as many total points as possible
//     before the game ends, so it avoids rushing into a 5-in-a-row while
//     there's still plenty of board/pieces left to score with instead.
// ---------------------------------------------------------------------

import { tile } from "../shared/utils.js";

export const STRATEGIES = ["points", "speed"];

// Every combo type mapped to its fixed board cell(s), as "rc" strings.
const COMBO_CELLS = {
  brelan1: [tile.b11, tile.b12],
  brelan2: [tile.b21, tile.b22],
  brelan3: [tile.b31, tile.b32],
  brelan4: [tile.b41, tile.b42],
  brelan5: [tile.b51, tile.b52],
  brelan6: [tile.b61, tile.b62],
  full: [tile.fu1, tile.fu2],
  carre: [tile.ca1, tile.ca2],
  petit: [tile.pe1, tile.pe2],
  suite: [tile.su1, tile.su2],
  yam: [tile.yam],
  sec: [tile.se1, tile.se2],
  appel: [tile.ap1, tile.ap2],
};

// Probability (%) of each board cell coming up at all in a throw of 5
// dice — a 5x5 matrix in row-major order, matching the board layout.
// Lower = rarer/harder to get = more valuable to grab when it appears.
const boardProbabilities = [
  35.48, 35.48, 0.00, 35.48, 35.48,
  35.48, 29.08, 9.21, 36.29, 35.48,
  18.69, 36.29, 4.60, 0.00, 26.11,
  35.48, 9.21, 26.11, 18.69, 35.48,
  35.48, 35.48, 29.08, 35.48, 35.48,
];

function probabilityAt(r, c) {
  return boardProbabilities[r * 5 + c];
}

function faceCounts(diceValues) {
  const counts = [0, 0, 0, 0, 0, 0, 0]; // index 1..6
  diceValues.forEach((v) => counts[v]++);
  return counts;
}

// Which distinct values `diceValues` already covers from whichever
// straight (1-5 or 2-6) it's closer to completing. A straight needs the
// full SET of 5 specific values, not a contiguous run rolled out in
// order — a die showing 2 is exactly as worth keeping as one showing 5
// even with 3 and 4 still missing, since the gap gets filled by
// rerolling the *other* dice, not by these being adjacent.
function bestStraightMatch(diceValues) {
  const present = new Set(diceValues);
  const runs = [
    [1, 2, 3, 4, 5],
    [2, 3, 4, 5, 6],
  ];
  let best = [];
  for (const run of runs) {
    const have = run.filter((v) => present.has(v));
    if (have.length > best.length) best = have;
  }
  return best;
}

// ---------- Core board evaluation (shared by both strategies) ----------

// Total point count on the board for a player, using the same "any
// 3-length window fully theirs" rule the real scoring uses.
function totalPoints(table, player) {
  const flat = table.flat();
  let points = 0;
  const mark = String(player).repeat(3);

  for (let y = 0; y < 25; y += 5) {
    for (let x = 0; x < 3; x++) {
      if ([flat[y + x], flat[y + x + 1], flat[y + x + 2]].join("") === mark) points++;
    }
  }
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 25; y += 5) {
      if ([flat[y + x], flat[y + x + 5], flat[y + x + 10]].join("") === mark) points++;
    }
  }
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 15; y += 5) {
      if ([flat[y + x], flat[y + x + 6], flat[y + x + 12]].join("") === mark) points++;
    }
  }
  for (let x = 2; x < 5; x++) {
    for (let y = 0; y < 15; y += 5) {
      if ([flat[y + x], flat[y + x + 4], flat[y + x + 8]].join("") === mark) points++;
    }
  }
  return points;
}

function hasFiveInARow(table, player) {
  const flat = table.flat();
  const mark = String(player).repeat(5);
  for (let i = 0; i < 25; i += 5) {
    if ([flat[i], flat[i + 1], flat[i + 2], flat[i + 3], flat[i + 4]].join("") === mark) return true;
  }
  for (let i = 0; i < 5; i++) {
    if ([flat[i], flat[i + 5], flat[i + 10], flat[i + 15], flat[i + 20]].join("") === mark) return true;
  }
  if ([flat[0], flat[6], flat[12], flat[18], flat[24]].join("") === mark) return true;
  if ([flat[4], flat[8], flat[12], flat[16], flat[20]].join("") === mark) return true;
  return false;
}

// Longest run of consecutive same-player cells through (r,c), across
// all 4 directions, AFTER placing there. Used by "speed" to measure
// progress toward an actual 5-in-a-row.
function longestLineThrough(table, r, c, player) {
  const original = table[r][c];
  table[r][c] = player;

  const lines = [];
  lines.push([[r, 0], [r, 1], [r, 2], [r, 3], [r, 4]]); // row
  lines.push([[0, c], [1, c], [2, c], [3, c], [4, c]]); // col
  if (r === c) lines.push([0, 1, 2, 3, 4].map((i) => [i, i])); // main diag
  if (r + c === 4) lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i])); // anti diag

  let best = 1;
  for (const line of lines) {
    let run = 0;
    let maxRun = 0;
    for (const [rr, cc] of line) {
      if (table[rr][cc] === player) {
        run++;
        maxRun = Math.max(maxRun, run);
      } else {
        run = 0;
      }
    }
    best = Math.max(best, maxRun);
  }

  table[r][c] = original;
  return best;
}

function countInLine(table, r, c, player, direction) {
  let count = 0;
  if (direction === "row") {
    for (let cc = 0; cc < 5; cc++) if (cc !== c && table[r][cc] === player) count++;
  } else if (direction === "col") {
    for (let rr = 0; rr < 5; rr++) if (rr !== r && table[rr][c] === player) count++;
  } else if (direction === "diag") {
    if (r === c) {
      for (let i = 0; i < 5; i++) if (i !== r && table[i][i] === player) count++;
    }
    if (r + c === 4) {
      for (let i = 0; i < 5; i++) if (i !== r && table[i][4 - i] === player) count++;
    }
  }
  return count;
}

// Does this empty cell sit as the sole remaining gap in a row/col/diag
// where the opponent already holds every other cell — i.e. one placement
// away from their own 5-in-a-row. Used to make "speed" block urgently
// instead of treating this like any other opponent-occupied line.
function blocksOpponentFour(table, r, c, opponent) {
  const lines = [];
  lines.push([[r, 0], [r, 1], [r, 2], [r, 3], [r, 4]]);
  lines.push([[0, c], [1, c], [2, c], [3, c], [4, c]]);
  if (r === c) lines.push([0, 1, 2, 3, 4].map((i) => [i, i]));
  if (r + c === 4) lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i]));

  return lines.some((line) =>
    line.every(([rr, cc]) => (rr === r && cc === c) || table[rr][cc] === opponent)
  );
}


// An untouched yam tile only ever gets filled by a raw five-of-a-kind,
// for either player — it's not a normally-reachable cell. Counting it as
// a real, live path when judging some OTHER cell's line overstates that
// line's genuine potential almost as much as if the opponent already sat
// there. Only matters while it's still empty; once someone has actually
// placed on it, it's a concrete fact like any other cell.
function isEmptyYamTile(table, r, c) {
  return r === Number(tile.yam[0]) && c === Number(tile.yam[1]) && table[r][c] === 0;
}

// Does placing at (r,c) pair up with an existing own piece on some line
// where that specific pairing can never reach 3 — every window through it
// already blocked by the opponent, or only "open" because the one
// remaining cell is an untouched yam tile that's never realistically
// going to fill? A wasted piece even if this same cell still has SOME
// potential via a totally unrelated direction with no existing piece on
// it — hasFutureLinePotential alone wouldn't catch that, since it only
// asks "is any window through this cell still open at all."
function createsDeadPair(table, r, c, player, opponent) {
  const lines = [];
  lines.push([0, 1, 2, 3, 4].map((cc) => [r, cc])); // row
  lines.push([0, 1, 2, 3, 4].map((rr) => [rr, c])); // col
  if (r === c) lines.push([0, 1, 2, 3, 4].map((i) => [i, i]));
  if (r + c === 4) lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i]));

  for (const cells of lines) {
    const idx = cells.findIndex(([rr, cc]) => rr === r && cc === c);
    const pairsWithOwn = cells.some(
      ([rr, cc], i) => Math.abs(i - idx) === 1 && table[rr][cc] === player
    );
    if (!pairsWithOwn) continue;

    let anyWindowOpen = false;
    for (let start = Math.max(0, idx - 2); start <= Math.min(idx, cells.length - 3); start++) {
      const window = cells.slice(start, start + 3);
      const blocked = window.some(([rr, cc]) => table[rr][cc] === opponent);
      const onlyHopeIsYam = !blocked && window.some(([rr, cc]) => isEmptyYamTile(table, rr, cc));
      if (!blocked && !onlyHopeIsYam) {
        anyWindowOpen = true;
        break;
      }
    }
    if (!anyWindowOpen) return true;
  }
  return false;
}

function countAdjacentOwn(table, r, c, player) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr < 0 || rr > 4 || cc < 0 || cc > 4) continue;
      if (table[rr][cc] === player) count++;
    }
  }
  return count;
}

// How many of the (up to 4) row/col/diag lines through (r,c) already carry
// at least one of the player's own pieces, anywhere on that line — a real
// connection regardless of distance or gaps, unlike countAdjacentOwn's
// immediate-neighbor-only view.
function countLinesWithOwn(table, r, c, player) {
  const lines = [];
  lines.push([0, 1, 2, 3, 4].map((cc) => [r, cc]));
  lines.push([0, 1, 2, 3, 4].map((rr) => [rr, c]));
  if (r === c) lines.push([0, 1, 2, 3, 4].map((i) => [i, i]));
  if (r + c === 4) lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i]));
  return lines.filter((cells) =>
    cells.some(([rr, cc]) => (rr !== r || cc !== c) && table[rr][cc] === player)
  ).length;
}

// Does any 3-length window through (r,c), in any direction, still have
// zero opponent pieces in it? If every window through this cell already
// has an opponent piece blocking it, this cell can never be part of a
// completed row/col/diag for this player — a "dead" placement.
//
// Yam sits at the board's busiest intersection — 4 lines run through it
// instead of the usual 2 (row + col) or 3 (plus one diagonal) — so
// "not literally blocked yet" is a far easier bar to clear there than
// anywhere else, without reflecting any real chance of completing a row
// through it. Treat yam as very low potential by default: an empty,
// merely-not-yet-blocked window doesn't count for it — only one that
// already has one of the player's own pieces in it, a real path rather
// than a theoretical one.
function hasFutureLinePotential(table, r, c, player, opponent) {
  const isYamCell = r === Number(tile.yam[0]) && c === Number(tile.yam[1]);
  const lines = [];
  lines.push({ cells: [0, 1, 2, 3, 4].map((cc) => [r, cc]) }); // row
  lines.push({ cells: [0, 1, 2, 3, 4].map((rr) => [rr, c]) }); // col
  if (r === c) lines.push({ cells: [0, 1, 2, 3, 4].map((i) => [i, i]) });
  if (r + c === 4) lines.push({ cells: [0, 1, 2, 3, 4].map((i) => [i, 4 - i]) });

  for (const { cells } of lines) {
    const idx = cells.findIndex(([rr, cc]) => rr === r && cc === c);
    for (let start = Math.max(0, idx - 2); start <= Math.min(idx, cells.length - 3); start++) {
      const window = cells.slice(start, start + 3);
      const blocked = window.some(([rr, cc]) => table[rr][cc] === opponent);
      if (blocked) continue;
      if (!isYamCell) return true;
      if (window.some(([rr, cc]) => table[rr][cc] === player)) return true;
    }
  }
  return false;
}

// Does (r,c) share a row, column, or (main/anti) diagonal with any of the
// player's existing pieces — i.e. could it still join a line with one of
// them, gap or no gap? This is the same connectivity a piece 2 tiles away
// with an empty cell between has: no immediate 8-neighbor adjacency, but
// a completely real, live line-building move.
function sharesLineWithOwn(table, r, c, player) {
  for (let rr = 0; rr < 5; rr++) {
    for (let cc = 0; cc < 5; cc++) {
      if (table[rr][cc] !== player) continue;
      if (rr === r || cc === c) return true;
      if (r === c && rr === cc) return true;
      if (r + c === 4 && rr + cc === 4) return true;
    }
  }
  return false;
}

// How many of the (up to 4) row/col/diag directions through (r,c) still
// have a genuinely open window in them — no opponent piece, and not
// propped up by an untouched yam tile alone. Counts a direction once even
// if it has more than one open window in it.
function countOpenDirections(table, r, c, opponent) {
  const lines = [];
  lines.push([0, 1, 2, 3, 4].map((cc) => [r, cc]));
  lines.push([0, 1, 2, 3, 4].map((rr) => [rr, c]));
  if (r === c) lines.push([0, 1, 2, 3, 4].map((i) => [i, i]));
  if (r + c === 4) lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i]));

  let openDirections = 0;
  for (const cells of lines) {
    const idx = cells.findIndex(([rr, cc]) => rr === r && cc === c);
    for (let start = Math.max(0, idx - 2); start <= Math.min(idx, cells.length - 3); start++) {
      const window = cells.slice(start, start + 3);
      const blocked = window.some(([rr, cc]) => table[rr][cc] === opponent);
      const onlyHopeIsYam = !blocked && window.some(([rr, cc]) => isEmptyYamTile(table, rr, cc));
      if (!blocked && !onlyHopeIsYam) {
        openDirections++;
        break;
      }
    }
  }
  return openDirections;
}

// Is this cell disconnected from every row/col/diag the player already
// has a piece on, AND too weak a prospect to justify starting a fresh
// line there instead? Only meaningful once the player has an actual
// cluster going (fewer than 3 pieces placed = no real "assembly" to be
// far from). Being disconnected from the old cluster isn't automatically
// bad — hasFutureLinePotential already guarantees at least one open
// window here — but a single lone opening is a weak, one-off prospect;
// genuinely being worth abandoning the existing cluster for takes real
// room to grow, so this asks for at least two independently open
// directions before calling it a real fresh start.
function isTooFarFromAssembly(table, r, c, player, opponent) {
  const ownPieceCount = table.flat().filter((v) => v === player).length;
  if (ownPieceCount < 3) return false; // too early to judge "far"
  if (sharesLineWithOwn(table, r, c, player)) return false;
  return countOpenDirections(table, r, c, opponent) < 2;
}

// Hard veto: true only when a cell can never contribute anything at all —
// no alignment potential of our own, and no blocking/denial/score value
// either. The only reason chooseBestMove should ever place nothing when
// a legal cell exists — everything else below is a preference, not a ban.
function isDeadPlacement(state, candidate, player, opponent, strategy = null) {
  if (candidate.wouldWinGame) return false; // an outright win is never dead weight
  if (candidate.pointsGained > 0) return false;
  // The points bot plays to score, not to get in the way: only a block that matters keeps a cell with nothing for the
  // bot alive: one that stops the opponent winning on the spot, completes a four of theirs, or takes 2 points or more.
  if (strategy === "points" ? candidate.criticalBlock || candidate.urgentBlock || candidate.deniedPoints >= 2 : candidate.criticalBlock || candidate.urgentBlock || candidate.deniesPoint) return false;
  return !hasFutureLinePotential(state.table, candidate.r, candidate.c, player, opponent);
}

// Soft preference: a cell worth avoiding when a better-behaved option is
// also on the table this same throw, but never worth passing the whole
// turn over on its own — taking the least-bad option beats declining
// entirely, since nothing guarantees a future throw offers anything
// better. Per the shared rules: prefer to avoid a tile with no future
// line potential (already vetoed above), one that's isolated from the
// bot's main cluster with no real room to start fresh, one that pairs
// into an already-dead row, or one that's common and scarcely worth it
// while pieces are scarce.
function isLowPriorityPlacement(state, candidate, player, opponent, strategy = null) {
  if (candidate.wouldWinGame) return false; // an outright win is never low priority
  if (candidate.pointsGained > 0) return false; // always take a scoring placement

  // A cell we can never build our own alignment on is still worth a piece
  // when it takes a point (or the game) away from the opponent (the points bot
  // only for a block that matters: see isDeadPlacement).
  if (strategy === "points" ? candidate.criticalBlock || candidate.urgentBlock || candidate.deniedPoints >= 2 : candidate.criticalBlock || candidate.urgentBlock || candidate.deniesPoint) return false;

  // The flip side of wouldWinGame: completing our own five here would end
  // the game with FEWER points than the opponent already has — a
  // self-inflicted loss. Never a hard veto (it's still legal, and might be
  // the only legal cell left), but always the last cell to reach for.
  if (candidate.wouldLoseGame) return true;

  // Yam is the rarest tile on the board — once it's realized and cleared
  // the hard veto above (a real future line, not just a theoretical one),
  // take it regardless of whether it happens to connect to the bot's
  // existing pieces yet, or whether that specific connection is itself a
  // dead end. The checks below exist to avoid wasting pieces on ordinary
  // tiles; they shouldn't cost the bot a combo this hard to see again.
  const isYamCell = candidate.r === Number(tile.yam[0]) && candidate.c === Number(tile.yam[1]);
  if (isYamCell) return false;

  // A placement that pairs up with an existing piece but can never reach 3
  // on that specific line is a wasted piece even if some OTHER, unrelated
  // direction through this same cell is technically still open — a dead
  // row of 2 is only worth building when it's really a block in disguise,
  // already handled by the criticalBlock/urgentBlock/deniesPoint check above.
  if (createsDeadPair(state.table, candidate.r, candidate.c, player, opponent)) return true;

  if (isTooFarFromAssembly(state.table, candidate.r, candidate.c, player, opponent)) return true;

  const piecesLeft = state.players[player].remainingPieces;
  // clusterScore only sees immediate 8-neighbor adjacency, so on its own
  // it would wrongly call a piece 2 tiles away (gap in between, same
  // row/col/diag) "low value" — sharesLineWithOwn catches that real
  // connection even without direct adjacency.
  const lowValue =
    candidate.rarity < 65 &&
    candidate.clusterScore === 0 &&
    !sharesLineWithOwn(state.table, candidate.r, candidate.c, player);
  if (piecesLeft <= 3 && lowValue) return true;

  return false;
}

// Point-diff and other per-cell metrics, evaluated via a cheap clone
// (5x5 board, negligible cost) for clarity over cleverness.
function cloneTable(table) {
  return table.map((row) => row.slice());
}

// Would leaving this cell open let the opponent place there next and
// complete their own 5-in-a-row with at least as many points as the bot
// currently has — i.e. would it hand them the win outright? This is a
// stronger, strategy-independent condition than plain urgentBlock (which
// only checks they have 4 in a row here, regardless of who'd end up ahead).
function wouldGiveOpponentTheWin(state, r, c, opponent, botPoints) {
  const trial = cloneTable(state.table);
  trial[r][c] = opponent;
  if (!hasFiveInARow(trial, opponent)) return false;
  return totalPoints(trial, opponent) >= botPoints;
}

// How far the opponent's best line through (r,c) has got: the most pieces of theirs in a row, column or main diagonal through
// the cell that has none of the player's own (so it can still become a line for them). 4 is a line that this cell completes
// to five (see blocksOpponentFour); 3 is a line that starts to be worth blocking.
function opponentLineThreat(table, r, c, player, opponent) {
  const lines = [[0, 1, 2, 3, 4].map((cc) => [r, cc]), [0, 1, 2, 3, 4].map((rr) => [rr, c])];
  if (r === c) lines.push([0, 1, 2, 3, 4].map((i) => [i, i]));
  if (r + c === 4) lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i]));
  let best = 0;
  for (const cells of lines) {
    if (cells.some(([rr, cc]) => table[rr][cc] === player)) continue;
    const count = cells.filter(([rr, cc]) => (rr !== r || cc !== c) && table[rr][cc] === opponent).length;
    if (count > best) best = count;
  }
  return best;
}

function evaluateCandidate(state, r, c, player, opponent, piecesLeftAfter) {
  const before = totalPoints(state.table, player);

  const trial = cloneTable(state.table);
  trial[r][c] = player;
  const after = totalPoints(trial, player);
  const pointsGained = after - before;

  const wouldBeFive = hasFiveInARow(trial, player);
  // Any five-in-a-row ends the game immediately (see gameEngine.js), so it's
  // never a "maybe" — it either locks in a win/tie right now (opponent's
  // points, which this placement can't touch, stay exactly what they are)
  // or it locks in a loss right now. There's no in-between "safe to rush or
  // not" case once wouldBeFive is true.
  const opponentPoints = totalPoints(state.table, opponent);
  const wouldWinGame = wouldBeFive && after >= opponentPoints;
  const leadAfter = after - opponentPoints; // our lead once this piece is down (before the opponent's reply)
  const wouldLoseGame = wouldBeFive && after < opponentPoints;
  const longestLineAfter = longestLineThrough(cloneTable(state.table), r, c, player);
  const rarity = 100 - probabilityAt(r, c);
  const blockScore =
    countInLine(state.table, r, c, opponent, "row") +
    countInLine(state.table, r, c, opponent, "col") +
    countInLine(state.table, r, c, opponent, "diag");
  const urgentBlock = blocksOpponentFour(state.table, r, c, opponent);
  const criticalBlock = wouldGiveOpponentTheWin(state, r, c, opponent, before);
  // How many points the opponent would actually score by taking this exact
  // cell next turn — not just "would it deny them something," but how much.
  // Denying a point is worth exactly as much as scoring one (both move the
  // final score difference the same amount), so this is measured on the
  // same scale as pointsGained rather than as a separate always-wins flag:
  // a 1-point block from an isolated pair or a "1_1" gap shouldn't outrank
  // the bot's own bigger scoring move, only an equal-or-bigger denial should.
  const opponentTrial = cloneTable(state.table);
  opponentTrial[r][c] = opponent;
  const deniedPoints = totalPoints(opponentTrial, opponent) - opponentPoints;
  const deniesPoint = deniedPoints > 0;
  const clusterScore = countAdjacentOwn(state.table, r, c, player);
  // clusterScore only sees immediate 8-neighbor adjacency, so it's blind to
  // a real, live connection to an own piece several tiles away on the same
  // row/col/diagonal (e.g. the other end of a shared column) — exactly the
  // kind of placement worth preferring over a merely-adjacent-but-otherwise
  // unrelated cell. lineConnection counts how many of this cell's (up to 4)
  // lines actually carry one of the bot's own pieces, gap or no gap.
  const lineConnection = countLinesWithOwn(state.table, r, c, player);
  // The wish to block grows with the opponent's line: a three starts to be worth it (more when the cell also builds the
  // bot's own lines), a four is a priority.
  const threat = opponentLineThreat(state.table, r, c, player, opponent);
  const propedeutic = lineConnection >= 1 || clusterScore >= 1;

  return {
    threat,
    propedeutic,
    r,
    c,
    pointsGained,
    wouldBeFive,
    wouldWinGame,
    wouldLoseGame,
    leadAfter,
    longestLineAfter,
    rarity,
    blockScore,
    urgentBlock,
    criticalBlock,
    deniesPoint,
    deniedPoints,
    clusterScore,
    lineConnection,
    piecesLeftAfter,
  };
}

// Comparator implementing the shared priority ladder: game outcome >
// blocking severity > net points > concrete board value (connection,
// clustering, block pressure) > abstract rarity.
// wouldWinGame/wouldLoseGame come first, above even criticalBlock: any
// five-in-a-row ends the game right then (see gameEngine.js), so a cell
// that locks in a win this instant is strictly better than blocking a
// threat that will never get the chance to materialize, and a cell that
// locks in a loss this instant is strictly worse than leaving any threat
// unblocked. criticalBlock/urgentBlock stay separate hard overrides above
// everything else — both are about an actual win or near-win, which no
// amount of scoring offsets.
//
// A denial only joins pointsGained in that same top tier once it's
// substantial (2+ points — multiple overlapping lines, a real dent in the
// opponent's score): that's worth exactly what scoring the same amount
// is, since both shift the final score difference equally. A single point
// from an isolated pair or a gapped "1_1" is real but minor — nowhere
// near as valuable as it looks in isolation, because it's a one-off,
// capped gain, while a strong position (lineConnection, clusterScore)
// compounds into potentially several future points. So a bare 1-point
// denial is judged much later, not before it.
//
// rarity is checked LAST, after every concrete, board-state-dependent
// factor (connection, clustering, block pressure) — it's a real thing
// worth caring about (grab a hard-to-get tile while it's on offer), but
// it's a static property of the CELL, blind to what's actually happening
// on the board right now. A cell that's connected to the bot's own
// pieces AND denies the opponent a point is concretely better than a
// merely rare, disconnected one, even if the rare one's tile is harder
// to land on in general — so those concrete signals are checked first,
// and rarity only breaks a tie once they're all equal.
// A denial is worth LESS than the same number of points scored directly,
// even once it's substantial (2+) — scoring is certain the moment the
// piece lands, while a denial only pays off if the opponent would
// actually have taken that exact cell with one of their remaining
// placements, which is never guaranteed and gets less likely the fewer
// pieces they have left to spend. 0.75 keeps a genuinely large denial
// (say 3+ points, several overlapping lines) clearly ahead of a small
// score, while no longer letting a borderline 2-point denial edge out a
// real, certain point the bot could bank instead.
const DENIAL_DISCOUNT = 0.75;

function bigScore(c) {
  return c.pointsGained + (c.deniedPoints >= 2 ? c.deniedPoints * DENIAL_DISCOUNT : 0);
}

// The points bot's own scale: what a move is worth to it, in points. It plays for its own points, and the wish to block
// grows with the threat (see blockValue): a three, then a cell that would score the opponent 2 points or more, then a four
// (a priority), then a five that would win them the game. A point of its own beats a block of a three or a crossing, a four beats it.
const CRITICAL_BLOCK_VALUE = 3;
// What blocking is worth, in points, as the threat grows: nothing for a two; for a three 0.4 (0.8 when the cell also builds the
// bot's own lines); for a cell that would score the opponent 2 points or more by crossing two lines 0.9 (1.2 when it builds
// the bot's own lines), and 0.3 more for each point beyond the second, never as much as a four; a four is a priority (2);
// a five that would win them the game, above all (CRITICAL_BLOCK_VALUE). So a point of its own comes before blocking a
// three or a crossing, unless the block builds its own lines, and a four comes before a point of its own.
function blockValue(c) {
  if (c.criticalBlock) return CRITICAL_BLOCK_VALUE;
  if (c.threat >= 4) return 2;
  if (c.deniedPoints >= 2) return Math.min(1.8, (c.propedeutic ? 1.2 : 0.9) + 0.3 * (c.deniedPoints - 2));
  if (c.threat === 3) return c.propedeutic ? 0.8 : 0.4;
  return 0;
}
// The same for the speed bot's ladder (see compareSpeed): only a three counts there (a four is a hard tier of its own).
const speedThreat = (c) => (c.threat === 3 && !c.urgentBlock ? (c.propedeutic ? 2 : 1) : 0);
function pointsValue(c) {
  return c.pointsGained + blockValue(c);
}

function comparePoints(a, b) {
  if (a.wouldWinGame !== b.wouldWinGame) return a.wouldWinGame ? -1 : 1;
  if (a.wouldLoseGame !== b.wouldLoseGame) return a.wouldLoseGame ? 1 : -1;

  const aScore = pointsValue(a);
  const bScore = pointsValue(b);
  if (bScore !== aScore) return bScore - aScore;
  if (b.lineConnection !== a.lineConnection) return b.lineConnection - a.lineConnection;
  if (b.clusterScore !== a.clusterScore) return b.clusterScore - a.clusterScore;
  if (b.rarity !== a.rarity) return b.rarity - a.rarity;
  return 0;
}

// Comparator for "speed": progress toward 5-in-a-row dominates, then
// falls back to the same shared ladder (see comparePoints for why
// wouldWinGame/wouldLoseGame lead, criticalBlock/urgentBlock stay separate
// hard overrides, a substantial denial joins pointsGained while a minor
// one and rarity are judged after every concrete board signal). A plain
// wouldBeFive is deliberately NOT a tier of its own here anymore —
// rushing into a five that would actually lose (opponent already has more
// points) is never "speed" toward anything worth reaching.
function compareSpeed(a, b) {
  if (a.wouldWinGame !== b.wouldWinGame) return a.wouldWinGame ? -1 : 1; // own win first — the opponent never gets another turn
  if (a.wouldLoseGame !== b.wouldLoseGame) return a.wouldLoseGame ? 1 : -1;
  if (a.criticalBlock !== b.criticalBlock) return a.criticalBlock ? -1 : 1;
  if (a.urgentBlock !== b.urgentBlock) return a.urgentBlock ? -1 : 1;
  if (b.longestLineAfter !== a.longestLineAfter) return b.longestLineAfter - a.longestLineAfter;

  const aScore = bigScore(a);
  const bScore = bigScore(b);
  if (bScore !== aScore) return bScore - aScore;
  if (speedThreat(b) !== speedThreat(a)) return speedThreat(b) - speedThreat(a); // an opponent's three starts to be worth blocking
  if (b.lineConnection !== a.lineConnection) return b.lineConnection - a.lineConnection;
  if (b.clusterScore !== a.clusterScore) return b.clusterScore - a.clusterScore;
  if (b.blockScore !== a.blockScore) return b.blockScore - a.blockScore;
  if (b.deniedPoints !== a.deniedPoints) return b.deniedPoints - a.deniedPoints;
  if (b.rarity !== a.rarity) return b.rarity - a.rarity;
  return 0;
}

// ---------- Learned weights for the "speed" placement (bot lab) ----------
// Everything above the four hard tiers (win/lose, critical block, urgent
// block) in compareSpeed is a fixed ladder. The bot lab (public/botlab.html)
// lets a person correct where the bot put a piece; those corrections are
// turned into a weight for each of the signals below (see botLearning.js)
// and, once set here, replace the ladder's tail by a weighted sum. Nothing
// sets them by default, and the game server never does, so the shipped bot
// is exactly the ladder.
export const SPEED_FEATURES = ["longest", "big", "conn", "cluster", "block", "minorDeny", "rarity"];
// The same priorities as the ladder, as weights (the speed weights of
// candidateWeight): a line one longer is worth 10 points, and so on.
export const SPEED_PRIOR = [10000, 1000, 4, 2, 1, 1, 1];

export function speedFeatures(c) {
  return [
    c.longestLineAfter,
    bigScore(c),
    c.lineConnection,
    c.clusterScore,
    c.blockScore,
    c.deniedPoints < 2 ? c.deniedPoints : 0,
    c.rarity / 100,
  ];
}

let speedWeights = null;
export function setSpeedWeights(weights) {
  speedWeights = Array.isArray(weights) && weights.length === SPEED_FEATURES.length && weights.every(Number.isFinite) ? weights.slice() : null;
}
export const getSpeedWeights = () => (speedWeights ? speedWeights.slice() : null);

export function speedScore(c, weights = speedWeights) {
  const f = speedFeatures(c);
  return f.reduce((sum, x, i) => sum + x * weights[i], 0);
}

// The four hard tiers of compareSpeed, as one comparable number: same tier,
// same league (only then do the weights decide).
export function hardTier(c) {
  return `${c.wouldWinGame ? 1 : 0}${c.wouldLoseGame ? 1 : 0}${c.criticalBlock ? 1 : 0}${c.urgentBlock ? 1 : 0}`;
}

export function compareSpeedWeighted(weights) {
  return (a, b) => {
    if (a.wouldWinGame !== b.wouldWinGame) return a.wouldWinGame ? -1 : 1;
    if (a.wouldLoseGame !== b.wouldLoseGame) return a.wouldLoseGame ? 1 : -1;
    if (a.criticalBlock !== b.criticalBlock) return a.criticalBlock ? -1 : 1;
    if (a.urgentBlock !== b.urgentBlock) return a.urgentBlock ? -1 : 1;
    return speedScore(b, weights) - speedScore(a, weights);
  };
}

function comparatorFor(strategy) {
  if (strategy !== "speed") return comparePoints;
  return speedWeights ? compareSpeedWeighted(speedWeights) : compareSpeed;
}

// ---------- Learned roll decisions (bot lab) ----------
// Besides where the piece goes, the lab teaches three decisions taken while the
// dice are in the air: which combination to chase (aim), which one to call, and
// when to stop rolling. Each is a small weight vector, null (the built-in
// rules) unless the lab has sent one. Like the placement weights, only the
// "speed" bot ever uses them.
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const finiteArray = (v, n) => (Array.isArray(v) && v.length === n && v.every(Number.isFinite) ? v.slice() : null);
const clampLog = (x, floor) => Math.log(Math.max(x, floor));

// AIM: the combos chooseTarget can chase. Score = wc*ln(value of the best cell) +
// wp*ln(chance of landing it) + a taste for the combo itself; the built-in
// choice is the same product (value x chance), so [1, 1, 0...] changes nothing.
export const AIM_COMBOS = ["brelan1", "brelan2", "brelan3", "brelan4", "brelan5", "brelan6", "full", "carre", "petit", "suite", "yam", "sec"];
export const AIM_PRIOR = [1, 1, ...AIM_COMBOS.map(() => 0)];
export function aimFeatures(o) {
  const combo = o.comboKey ?? o.combo;
  return [clampLog(o.cellWeight, 0.01), clampLog(o.probability, 1e-6), ...AIM_COMBOS.map((k) => (k === combo ? 1 : 0))];
}

// CALL: the five callable combos, or no call. Score = ln(1 + built-in score) +
// wp*chance + a taste for the combo / for not calling at all.
export const CALL_COMBOS = ["full", "carre", "petit", "suite", "yam", "none"];
// the last signal marks a `soft` option (calling the combo being chased, to reach the appel
// tile): the prior keeps it out of every choice until a correction asks for it.
export const CALL_PRIOR = [1, 0, ...CALL_COMBOS.map(() => 0), -20];
export function callFeatures(o) {
  return [Math.log(1 + Math.max(0, o.score)), o.probability, ...CALL_COMBOS.map((k) => (k === o.combo ? 1 : 0)), o.soft ? 1 : 0];
}
const NO_CALL = { combo: "none", score: 0, probability: 0 };

// STOP: stop when the weighted sum is above 0. The first signal is what the
// built-in rules say (+1 stop, -1 roll) with a heavy prior, so the lab's
// corrections only add to it.
export const STOP_FEATURES = ["rules", "bias", "need", "rollsLeft", "longShot", "hasMove", "moveVsChase", "scores"];
export const STOP_PRIOR = [3, 0, 0, 0, 0, 0, 0, 0];

let speedModels = { aim: null, call: null, stop: null };
export function setSpeedModels(models = {}) {
  speedModels = {
    aim: finiteArray(models.aim, AIM_PRIOR.length),
    call: finiteArray(models.call, CALL_PRIOR.length),
    stop: finiteArray(models.stop, STOP_PRIOR.length),
  };
}
export const getSpeedModels = () => ({ ...speedModels });

// A single scalar used only to compare *combo targets* while deciding
// which dice to chase (see chooseTarget below) — same priorities, just
// collapsed into weighted terms with big gaps so higher tiers dominate.
function candidateWeight(cand, strategy) {
  // A cell that locks in a win outranks literally everything else — the
  // game is over the instant it lands. One that locks in a loss outranks
  // nothing; it's pushed below every other term instead, including a bare
  // 0. Both dominate every other weight below by a full order of magnitude.
  const winBonus = cand.wouldWinGame ? 10_000_000 : 0;
  const losePenalty = cand.wouldLoseGame ? 10_000_000 : 0;
  // A substantial denial (2+ points — see bigScore/comparePoints) is worth
  // exactly what scoring the same amount is, so it's weighted on the same
  // per-point scale as pointsGained. A minor, single-point denial is real
  // but capped and one-off, so it gets its own much smaller weight instead.
  const minorDenial = cand.deniedPoints < 2 ? cand.deniedPoints : 0;
  // rarity is a static property of the cell, blind to what's actually
  // happening on the board — it's weighted last (fractionally, so its
  // whole ~65-100 range stays below one unit of any concrete signal
  // below), same reasoning as comparePoints/compareSpeed: a connected,
  // blocking cell beats a merely rare, disconnected one.
  if (strategy === "speed") {
    return (
      winBonus -
      losePenalty +
      (cand.criticalBlock ? 900_000 : 0) +
      (cand.urgentBlock ? 400_000 : 0) +
      cand.longestLineAfter * 10_000 +
      bigScore(cand) * 1_000 +
      speedThreat(cand) * 600 +
      cand.lineConnection * 4 +
      cand.clusterScore * 2 +
      cand.blockScore +
      minorDenial +
      cand.rarity * 0.01
    );
  }
  // "points": its own points (see pointsValue), then how well the cell is connected.
  return (
    winBonus -
    losePenalty +
    pointsValue(cand) * 100_000 +
    cand.lineConnection * 8 +
    cand.clusterScore * 4 +
    cand.rarity * 0.01
  );
}

// ---------- Whether/what to call (appel) ----------
// state.called is indexed the same way as state.combinationsRealized:
// 3=full, 4=carre, 5=petit, 6=suite, 7=yam. Those are the only five
// combinations that can ever be called.
const CALL_INDEX = { full: 3, carre: 4, petit: 5, suite: 6, yam: 7 };

function anyCellFree(table, cells) {
  return cells.some((rc) => rc && table[Number(rc[0])][Number(rc[1])] === 0);
}

// Cells `comboKey` could actually be placed on right now: its own tile(s),
// plus the appel tiles too if it's the actively called combo and appel
// still has room. An uncalled combo's own tiles are placeable regardless
// of any call, so nothing else gets the appel bonus.
function placementCellsFor(comboKey, state) {
  const callIndex = CALL_INDEX[comboKey];
  return callIndex !== undefined && state.called[callIndex] && anyCellFree(state.table, COMBO_CELLS.appel)
    ? COMBO_CELLS[comboKey].concat(COMBO_CELLS.appel)
    : COMBO_CELLS[comboKey];
}

function comboHasAvailableCell(comboKey, state) {
  return anyCellFree(state.table, placementCellsFor(comboKey, state));
}

// Cells worth locking dice TOWARD while picking a target (see chooseTarget
// below) — a superset of placementCellsFor's "placeable right now" list.
// A combo whose own two tiles are BOTH already taken is still worth
// chasing when it's callable and appel is still open: landing it this
// throw and then calling it is the only way it can ever place again, and
// it may well be the best (sometimes the only) live shot on the board —
// e.g. two pairs sitting right there make full a near-lock, but full's
// own tiles filled up turns ago. Without this, such a combo is invisible
// to target selection forever, even though chooseCallToMake would gladly
// call it once picked, and a bot that's already committed to a call
// still also gets its normal own-tiles-plus-appel view here.
function targetCellsFor(comboKey, state) {
  const callIndex = CALL_INDEX[comboKey];
  if (callIndex === undefined) return COMBO_CELLS[comboKey];
  if (!anyCellFree(state.table, COMBO_CELLS.appel)) return COMBO_CELLS[comboKey];
  if (state.called[callIndex]) return COMBO_CELLS[comboKey].concat(COMBO_CELLS.appel);
  const ownFree = anyCellFree(state.table, COMBO_CELLS[comboKey]);
  return ownFree ? COMBO_CELLS[comboKey] : COMBO_CELLS.appel;
}

// Calling declares intent to chase one of the five main combinations.
// It's always free and, if the called combination is realized on a
// later roll this turn, it also opens the appel tiles (ap1/ap2) as an
// extra placement option on top of the combo's own tiles. Only one
// call can be active at a time, only after the first throw, and never
// with all 5 dice fixed. Returns the call index (3-7), or null to make
// no call / clear the current one.
//
// A combo's own tiles are always placeable once realized regardless of
// any call, so calling only ever adds value in three cases: the combo's
// own tiles are already taken (appel becomes the *only* way to place
// it), the appel tiles sit somewhere urgently needed to block the
// opponent, or the appel tiles simply beat the best own tile available.
// The call does NOT have to match whichever combo the bot is actually
// locking dice toward — that combo's own tiles already cover it, call
// or not, so the call is better spent as a hedge on a *different*
// plausible outcome from the same dice (e.g. locking for full but
// calling carre, so a carre landing instead still has somewhere to go).
function callOptions(state, player, strategy, focus = null) {
  if (state.dice.rollsLeft === 3) return null; // only possible after the first throw
  if (state.dice.locked.every(Boolean)) return null; // not possible to fix 5 dice and call

  const freeAppelCells = COMBO_CELLS.appel.filter(
    (rc) => rc && state.table[Number(rc[0])][Number(rc[1])] === 0
  );
  if (freeAppelCells.length === 0) return null; // nothing left to unlock by calling

  const opponent = player === 1 ? 2 : 1;
  const needed = neededDiceEstimate(state.dice.values);

  // Judge every candidate call against the dice the bot is actually going
  // to keep this roll, so a call can only ever be a hedge on an outcome
  // still compatible with that lock (e.g. holding a triple covers both
  // full and carre) — never on one the reroll is about to destroy.
  const target = chooseTarget(state, player, strategy, focus);
  const actualLock = target
    ? lockForTarget(state.dice.values, target.comboKey)
    : state.dice.values.map(() => false);

  const appelRarity = Math.max(
    ...freeAppelCells.map((rc) => 100 - probabilityAt(Number(rc[0]), Number(rc[1])))
  );
  // (the points bot doesn't call to block)
  const appelIsUrgentBlock = strategy !== "points" && freeAppelCells.some((rc) =>
    blocksOpponentFour(state.table, Number(rc[0]), Number(rc[1]), opponent)
  );
  // Would placing on the best free appel tile complete a real alignment
  // right now, not just land on a rare tile? A scoring appel tile is worth
  // hedging even a longer shot for — e.g. chasing petit but also calling
  // full "just in case", so a full landing instead still has somewhere to
  // go — since the payoff if it lands is real points, not just rarity.
  const appelPointsGained = Math.max(
    0,
    ...freeAppelCells.map((rc) => {
      const r = Number(rc[0]);
      const c = Number(rc[1]);
      const trial = cloneTable(state.table);
      trial[r][c] = player;
      return totalPoints(trial, player) - totalPoints(state.table, player);
    })
  );

  const keptValues = state.dice.values.filter((_, i) => actualLock[i] || state.dice.locked[i]);

  const options = [];
  // The dice that will be locked for the next roll: with all five there is
  // no roll to call for. (With four kept a Carré can be called: the fifth die is the gamble.)
  const lockedNext = actualLock.filter((l, i) => l || state.dice.locked[i]).length;
  if (lockedNext >= 5) return null;

  for (const comboKey of Object.keys(CALL_INDEX)) {
    const option = { combo: comboKey, eligible: false, reason: "", score: 0, probability: 0 };
    options.push(option);
    // Not possible to call carre if the dice kept already hold the carre (a carre on the dice that is not kept can still be rolled away).
    if (comboKey === "carre" && keptValues.some((v) => v > 0 && keptValues.filter((w) => w === v).length >= 4)) { option.reason = "the dice kept already hold a carré"; continue; }

    // Calling the very combo already being chased is only ever useful when
    // its own two tiles are both taken — then the call is the ONLY way it
    // could ever be placed, appel or nothing (see targetCellsFor). If its
    // own tile is still free, it'll be placed there regardless of any
    // call, so "calling" it adds nothing and only crowds out a genuine
    // hedge on a DIFFERENT combo that might land from the same reroll —
    // e.g. chasing petit but calling full "just in case" (see below),
    // never chasing petit and then also calling petit.
    // The bot lab can still teach it ("go for the appel tile"): such an option is
    // `soft` — never taken by the built-in rule, but available to a learned model.
    const callsChased = comboKey === target?.comboKey && anyCellFree(state.table, COMBO_CELLS[comboKey]);

    // Live chance of this combo actually landing, given the dice truly
    // still free to reroll toward it and the rolls truly left — not the
    // static first-throw table, and not a flat need-vs-rollsLeft cutoff.
    // Computed early so petit — whose mechanic is a total, not a die
    // count — can be judged by this same accurate, lock-aware number
    // instead of a separate, cruder estimate.
    const probability = liveProbability(comboKey, state, needed, actualLock);
    option.probability = probability;
    if (probability <= 0) { option.reason = "no chance from here"; continue; }

    // A called combo only pays off if it actually lands this turn. Petit
    // doesn't have a clean "N dice away" bar the way the others below do
    // (it's a constraint on the total, not on a die count), so it gets an
    // equivalent probability floor instead — matching the roughly 30%
    // chance a "1 die away" carre/yam/suite call has in its least
    // favorable case (see the binomial floor noted below).
    if (comboKey === "petit" && appelPointsGained === 0 && probability < 0.3) { option.reason = "petit under 30% and the appel tile scores nothing"; continue; }

    // A call is a hedge, not a hope — it only makes sense when what's
    // actually being kept already leaves it close, e.g. carre only makes
    // sense with a triple already in hand (whether that's the whole plan,
    // or a second option kept open while chasing full). A random single
    // die kept for something else is not a real shot at carre, even if
    // it's technically the least-bad of several long shots.
    //
    // The bar differs by combo because neededUnderLock's units aren't all
    // the same size: for carre/yam/suite each one is a single specific
    // face, a clean 1-in-6 shot, so "1 away" is the natural cutoff (its
    // worst case — 1 free die, 1 roll left — is a plain 1-in-6 ≈ 17%; with
    // more free dice or rolls left it climbs well past 30%). For full,
    // neededUnderLock's own tiers are 0 (already there), 1 (two pairs,
    // one just needs to match the other), 2 (a triple, needs any pair
    // among the rest), 3 (a bare pair), 5 (no pair at all) — so "2" is
    // full's equivalent close cutoff, not "1".
    // A scoring appel tile, or one urgently needed to block, changes the
    // math: even a longer shot is worth gambling on when the reward is
    // real points or preventing the opponent's near-win, not just a rare
    // tile — the proximity bar exists to stop calling something
    // implausible for a bare rarity grab, and doesn't apply once either
    // of those is on the line.
    const proximityLimit = { carre: 1, yam: 1, suite: 1, full: 2 }[comboKey];
    if (
      appelPointsGained === 0 &&
      !appelIsUrgentBlock &&
      proximityLimit !== undefined &&
      neededUnderLock(comboKey, keptValues) > proximityLimit
    ) {
      option.reason = "too far from what is being kept";
      continue;
    }

    const freeOwnCells = COMBO_CELLS[comboKey].filter(
      (rc) => rc && state.table[Number(rc[0])][Number(rc[1])] === 0
    );
    const ownRarity = freeOwnCells.length
      ? Math.max(...freeOwnCells.map((rc) => 100 - probabilityAt(Number(rc[0]), Number(rc[1]))))
      : -1; // no own tile left at all — the call is the only way this combo could ever be placed

    // Calling only helps when appel beats (or replaces) the best own tile
    // — or scores real points outright, which always beats a plain tile.
    if (ownRarity >= 0 && !appelIsUrgentBlock && appelPointsGained === 0 && appelRarity <= ownRarity) {
      option.reason = "its own tile is rarer than the appel tiles";
      continue;
    }

    const urgencyBonus = appelIsUrgentBlock ? 100_000 : 0;
    const noFallbackBonus = ownRarity < 0 ? 10_000 : 0;
    const pointsBonus = appelPointsGained * 200_000;
    const score = (urgencyBonus + noFallbackBonus + pointsBonus + appelRarity * 10) * probability;

    option.eligible = !callsChased;
    option.soft = callsChased;
    option.reason = callsChased ? "it is the combo being chased and its own tile is free: the bot never calls it, only the lab can teach that (to go for the appel tile)" : "";
    option.score = score;
  }

  return { options };
}

// The call the built-in rule (best score) or the learned call model prefers: a
// combo key, or null for no call. "none" competes only when a model is set.
export function pickCall(options, model = null) {
  const eligible = options.filter((o) => o.eligible || (model && o.soft));
  if (!eligible.length) return null;
  let best = null;
  let bestScore = -Infinity;
  if (model) { best = NO_CALL; bestScore = dot(model, callFeatures(NO_CALL)); }
  for (const o of eligible) {
    const score = model ? dot(model, callFeatures(o)) : o.score;
    if (!best || score > bestScore) { best = o; bestScore = score; }
  }
  return best.combo === "none" ? null : best.combo;
}

export function chooseCallToMake(state, player, strategy, focus = null) {
  const result = callOptions(state, player, strategy, focus);
  if (!result) return null;
  const combo = pickCall(result.options, strategy === "speed" ? speedModels.call : null);
  return combo ? CALL_INDEX[combo] : null;
}


// ---------- Which combo to chase this roll ----------
// Every combo worth chasing right now, with what it is worth.
function targetOptions(state, player, strategy) {
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const needed = neededDiceEstimate(state.dice.values);

  const options = [];
  for (const comboKey of Object.keys(COMBO_CELLS)) {
    if (comboKey === "appel") continue; // not chaseable via locking (needs the call mechanic)
    if (comboKey === "sec") {
      if (state.dice.locked.some(Boolean)) continue; // any lock already made loses sec for this turn
      // Sec isn't something to build toward across throws — it's only true
      // when a combo lands raw, with nothing locked. Treating it as always
      // "cheapest" (see needed.sec) would have the bot gambling with all 5
      // dice unlocked turn after turn instead of reacting to what actually
      // came up. Only take it once it's already real on this throw.
      if (needed.sec > 0) continue;
    }
    // If this combo is the one currently called, a later realization also
    // opens the appel tiles — chase those too, and actively pursue them
    // when they're the better (or only) placement, e.g. to block a
    // near-complete opponent line. If it's NOT called yet but its own
    // tiles are both taken, it's only reachable via appel too — see
    // targetCellsFor.
    const cells = targetCellsFor(comboKey, state);

    let bestCellWeight = null;
    for (const rc of cells) {
      if (!rc) continue;
      const r = Number(rc[0]);
      const c = Number(rc[1]);
      if (state.table[r][c] !== 0) continue; // already occupied

      const cand = evaluateCandidate(state, r, c, player, opponent, piecesLeftAfter);
      const w = candidateWeight(cand, strategy);
      if (bestCellWeight === null || w > bestCellWeight) bestCellWeight = w;
    }
    if (bestCellWeight === null) continue; // combo is dead, both cells taken

    const need = needed[comboKey] ?? 3;
    // Expected value of chasing this combo: full weight once it's already
    // realized (probability 1), scaled down by the actual live chance of
    // getting there — e.g. yam naturally comes out far less attractive
    // than carre from a bare brelan, since it genuinely needs one more
    // matching die, without needing a hand-tuned "yam is risky" penalty.
    const probability = liveProbability(comboKey, state, needed);
    const attractiveness = bestCellWeight * probability;
    options.push({ comboKey, attractiveness, need, cellWeight: bestCellWeight, probability, viaAppel: cells.some((rc) => COMBO_CELLS.appel.includes(rc)) });
  }
  return options;
}

// The option the built-in rule (value x chance) or the learned aim prefers.
export function pickTarget(options, model = null) {
  let best = null;
  let bestScore = -Infinity;
  for (const o of options) {
    const score = model ? dot(model, aimFeatures(o)) : o.attractiveness;
    if (!best || score > bestScore) { best = o; bestScore = score; }
  }
  return best;
}

// ---------- Blocking comes first ----------
// A cell the opponent must not get: it would give them the win (criticalBlock: a five worth at least the bot's own
// points, so above all when they are ahead) or complete any line of theirs that is four short of five (urgentBlock). If such a cell cannot be placed with the dice as they are but a combo that reaches it still can come
// up with the rolls left, the bot goes for that combo and does not settle for another good combination, however good:
// only a placement that wins the game outright (or blocks anyway) is worth more.
function blockPlan(state, player, strategy) {
  if (state.dice.rollsLeft <= 0) return null;
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const mustBlock = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (state.table[r][c] !== 0) continue;
      const cand = evaluateCandidate(state, r, c, player, opponent, piecesLeftAfter);
      if (cand.criticalBlock || cand.urgentBlock) mustBlock.push(`${r}${c}`);
    }
  }
  if (mustBlock.length === 0) return null;
  if (mustBlock.some((rc) => state.possibleMoves[Number(rc[0])][Number(rc[1])] === 1)) return null; // it can be placed now: the placement ranking takes it
  const needed = neededDiceEstimate(state.dice.values);
  // The chance is worked out as if every die were free: the bot sets the locks anew for each roll, so what it kept before
  // is no obstacle. A combo that the dice kept so far make impossible is still tried, by rolling the others (or all) again.
  const fresh = { ...state, dice: { ...state.dice, locked: state.dice.locked.map(() => false) } };
  let best = null;
  for (const comboKey of Object.keys(COMBO_CELLS)) {
    if (comboKey === "appel") continue;
    if (!placementCellsFor(comboKey, state).some((rc) => rc && mustBlock.includes(rc))) continue;
    // (the sec tile: a combo raw with no die kept, so every die is rolled again, as often as there are rolls left)
    const probability = comboKey === "sec" ? secChance(state.dice.rollsLeft) : liveProbability(comboKey, fresh, needed);
    if (probability > 0 && (!best || probability > best.probability)) {
      best = { comboKey, attractiveness: 1e9, need: needed[comboKey] ?? 3, cellWeight: 1e9, probability, viaAppel: false };
    }
  }
  return best;
}

// The chance that a roll of all five dice is a yam, carré, full, suite or petit as it falls (what the sec tile asks for):
// about 10% (a yam 6/7776, a carré about 1.9%, a full 3.9%, a suite 3.1%, a petit 0.7%), tried again with each roll left.
const SEC_CHANCE_PER_ROLL = 0.1;
const secChance = (rollsLeft) => 1 - (1 - SEC_CHANCE_PER_ROLL) ** Math.max(0, rollsLeft);

// The sec tile is what scores points at once (and nothing placeable now does): the bot rolls all five dice again and again
// for it, as many times as it has rolls, and stops as soon as something that scores at once can be placed (a brelan, say).
function secScorePlan(state, player, strategy) {
  if (state.dice.rollsLeft <= 0) return null;
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const scoring = COMBO_CELLS.sec.some((rc) => {
    const r = Number(rc[0]);
    const c = Number(rc[1]);
    return state.table[r][c] === 0 && evaluateCandidate(state, r, c, player, opponent, piecesLeftAfter).pointsGained > 0;
  });
  if (!scoring) return null;
  if (COMBO_CELLS.sec.some((rc) => state.possibleMoves[Number(rc[0])][Number(rc[1])] === 1)) return null; // it is there now
  const best = bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy);
  if (best && best.pointsGained > 0) return null; // something else already scores at once
  return { comboKey: "sec", attractiveness: 1e9, need: 0, cellWeight: 1e9, probability: secChance(state.dice.rollsLeft), viaAppel: false };
}

// `focus` ({ ignoreBlock, ignoreSec }): for the humanized bot, which loses its focus on the block or on the sec tile now and then;
// the perfect bot never passes it.
function chooseTarget(state, player, strategy, focus = null) {
  const plan = (!focus?.ignoreBlock && blockPlan(state, player, strategy)) || (!focus?.ignoreSec && secScorePlan(state, player, strategy)) || null;
  if (plan) return plan;
  const options = targetOptions(state, player, strategy);
  return pickTarget(options, strategy === "speed" ? speedModels.aim : null);
}

// ---------- Live achievability probability ----------
// The static boardProbabilities table above is only accurate for a
// fresh, all-5-dice-free throw. From the second throw on, some dice are
// already locked, so the real odds of completing a combo depend on how
// many dice are actually still free to reroll and how many rolls are
// actually left — this computes that directly instead of reusing the
// first-throw-only numbers or a flat per-die guess.
function nChooseK(n, k) {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 0; i < k; i++) result = (result * (n - i)) / (i + 1);
  return result;
}

// Probability of at least `k` successes across `n` independent trials,
// each with success probability `p`.
function binomialAtLeast(n, k, p) {
  if (k <= 0) return 1;
  if (k > n) return 0;
  let prob = 0;
  for (let i = k; i <= n; i++) {
    prob += nChooseK(n, i) * p ** i * (1 - p) ** (n - i);
  }
  return prob;
}

// Chance (0-1) that a single still-free die shows one of `successFaces`
// target faces at least once across the rolls remaining.
function perDieHitChance(successFaces, rollsLeft) {
  const missChancePerRoll = 1 - successFaces / 6;
  return 1 - missChancePerRoll ** Math.max(0, rollsLeft);
}

// Exact chance that `n` freshly rolled dice total `target` or less, by
// convolving the single-die distribution n times. Petit is a constraint on
// the TOTAL, so it can't be modelled as independent per-die successes the
// way the face-matching combos can: three dice each landing "low" (1-3)
// still busts petit if they all land on 3.
function chanceSumAtMost(n, target) {
  if (n <= 0) return target >= 0 ? 1 : 0;
  if (target < n) return 0; // even all 1s overshoot
  if (target >= 6 * n) return 1; // even all 6s fit

  let dist = [1]; // P(sum = 0) = 1 before any die is rolled
  for (let i = 0; i < n; i++) {
    const next = new Array(dist.length + 6).fill(0);
    for (let s = 0; s < dist.length; s++) {
      if (dist[s] === 0) continue;
      for (let face = 1; face <= 6; face++) next[s + face] += dist[s] / 6;
    }
    dist = next;
  }

  let prob = 0;
  for (let s = 0; s <= target && s < dist.length; s++) prob += dist[s];
  return prob;
}

// Probability (0-1) of `comboKey` becoming achievable from here, given
// the dice actually still available to reroll toward it — excluding any
// die that's already locked in (from an earlier throw this turn) and
// can never change again — and the rolls actually left.
// How many more dice a combo still needs once only `keptValues` are held
// and everything else is rerolled. Needed because a call has to be judged
// against the dice the bot is ACTUALLY keeping — measuring it against the
// lock it would only make if it were chasing that combo instead is how it
// ends up calling a suite while rerolling the straight away.
function neededUnderLock(comboKey, keptValues) {
  const counts = faceCounts(keptValues);
  const sorted = counts.slice(1).sort((a, b) => b - a);

  if (comboKey.startsWith("brelan")) {
    return Math.max(0, 3 - counts[Number(comboKey.slice(6))]);
  }
  if (comboKey === "carre") return Math.max(0, 4 - sorted[0]);
  if (comboKey === "yam") return Math.max(0, 5 - sorted[0]);
  if (comboKey === "suite") return 5 - bestStraightMatch(keptValues).length;
  if (comboKey === "full") {
    if (sorted[0] >= 3 && sorted[1] >= 2) return 0;
    if (sorted[0] >= 3) return 2; // triple held, the whole pair still to come
    if (sorted[0] === 2 && sorted[1] === 2) return 1; // two pairs, one must match
    if (sorted[0] === 2) return 3;
    return 5;
  }
  return 3;
}

function liveProbability(comboKey, state, needed, lockMask) {
  if (state.dice.rollsLeft <= 0) return (needed[comboKey] ?? 3) <= 0 ? 1 : 0;

  const wouldLock = lockMask ?? lockForTarget(state.dice.values, comboKey);
  const isKept = (i) => wouldLock[i] || state.dice.locked[i];
  const keptValues = state.dice.values.filter((_, i) => isKept(i));
  const freeDice = state.dice.values.length - keptValues.length;

  if (comboKey === "petit") {
    // Petit is about the total, not about matching faces: whatever is kept
    // eats into the budget of 8, and the rerolled dice have to fit in what
    // is left of it. Re-rolling is a fresh attempt each time.
    const keptTotal = keptValues.reduce((total, v) => total + v, 0);
    if (freeDice === 0) return keptTotal < 9 ? 1 : 0;
    const perRoll = chanceSumAtMost(freeDice, 8 - keptTotal);
    return 1 - (1 - perRoll) ** state.dice.rollsLeft;
  }

  const need = lockMask ? neededUnderLock(comboKey, keptValues) : needed[comboKey] ?? 3;
  if (need <= 0) return 1;
  if (need > freeDice) return 0;

  // Every other combo needs a specific face on each missing die: a 1-in-6
  // shot per die, retried across the rolls that are left.
  const p = perDieHitChance(1, state.dice.rollsLeft);
  return binomialAtLeast(freeDice, need, p);
}

function neededDiceEstimate(diceValues) {
  const counts = faceCounts(diceValues);
  const sorted = counts.slice(1).sort((a, b) => b - a);

  const needed = {};
  for (let face = 1; face <= 6; face++) {
    needed[`brelan${face}`] = Math.max(0, 3 - counts[face]);
  }
  needed.carre = Math.max(0, 4 - sorted[0]);
  needed.yam = Math.max(0, 5 - sorted[0]);

  if (sorted[0] >= 3 && sorted[1] >= 2) needed.full = 0;
  else if (sorted[0] >= 3) needed.full = 1;
  else if (sorted[0] === 2 && sorted[1] === 2) needed.full = 1;
  else if (sorted[0] === 2) needed.full = 2;
  else needed.full = 3;

  // Petit is a constraint on the TOTAL (under 9), not on any single face,
  // so counting "dice showing 4+" misses hands like 2,2,2,2,2 (total 10,
  // nothing high, still not a petit). Instead drop the highest dice one
  // at a time — each rerolled die comes back a 1 at best — and count how
  // many have to go before the total can fall under 9.
  const sum = diceValues.reduce((a, b) => a + b, 0);
  if (sum < 9) {
    needed.petit = 0;
  } else {
    const highestFirst = diceValues.slice().sort((a, b) => b - a);
    let bestCaseTotal = sum;
    let toReroll = 0;
    while (bestCaseTotal >= 9 && toReroll < highestFirst.length) {
      bestCaseTotal -= highestFirst[toReroll] - 1;
      toReroll++;
    }
    needed.petit = toReroll;
  }

  needed.suite = Math.max(0, 5 - bestStraightMatch(diceValues).length);

  needed.sec = Math.min(needed.yam, needed.carre, needed.full, needed.suite, needed.petit);

  return needed;
}

// ---------- Which dice to lock before the next roll ----------
export function chooseDiceToLock(diceValues, state, player, strategy, focus = null) {
  const target = chooseTarget(state, player, strategy, focus);
  if (!target) return diceValues.map(() => false);
  return lockForTarget(diceValues, target.comboKey);
}

function lockForTarget(diceValues, comboKey) {
  if (comboKey === "sec") {
    // Only way to realize sec: throw all 5 dice unlocked and hope one of
    // yam/carre/full/suite/petit comes up naturally. Locking anything
    // forfeits sec for the rest of the turn, so lock nothing.
    return diceValues.map(() => false);
  }

  if (comboKey.startsWith("brelan") || comboKey === "carre" || comboKey === "yam") {
    const face = comboKey.startsWith("brelan") ? Number(comboKey.slice(6)) : null;
    if (face) return diceValues.map((v) => v === face);
    const counts = faceCounts(diceValues);
    const topFace = counts.indexOf(Math.max(...counts.slice(1)));
    return diceValues.map((v) => v === topFace);
  }

  if (comboKey === "full") {
    // A full is exactly three of one face plus two of another (the engine
    // checks for counts of exactly 3 and exactly 2), so only pairs and
    // triples are ever worth keeping: a lone die contributes nothing, and
    // a carre's fourth die is better rerolled into the missing pair than
    // kept. So: keep a triple if there is one, keep a pair alongside it,
    // and with no triple keep whichever pairs exist (one or two).
    const counts = faceCounts(diceValues);
    const pairedFaces = [1, 2, 3, 4, 5, 6]
      .filter((face) => counts[face] >= 2)
      .sort((a, b) => counts[b] - counts[a]);

    const keepPerFace = {};
    let haveTriple = false;
    for (const face of pairedFaces) {
      if (Object.keys(keepPerFace).length >= 2) break;
      if (!haveTriple && counts[face] >= 3) {
        keepPerFace[face] = 3; // never keep more than 3 — a full needs exactly 3
        haveTriple = true;
      } else {
        keepPerFace[face] = 2;
      }
    }

    const keptSoFar = {};
    return diceValues.map((v) => {
      const quota = keepPerFace[v];
      if (quota === undefined) return false;
      keptSoFar[v] = (keptSoFar[v] ?? 0) + 1;
      return keptSoFar[v] <= quota;
    });
  }

  if (comboKey === "petit") {
    // Petit needs all five dice to total under 9, so only genuinely low
    // dice are worth keeping. A 3 already eats most of that budget, so
    // it's only worth locking when at least two 1s are there to absorb
    // it; anything 4 or above is never worth keeping.
    const onesCount = diceValues.filter((v) => v === 1).length;
    const highestWorthKeeping = onesCount >= 2 ? 3 : 2;
    return diceValues.map((v) => v <= highestWorthKeeping);
  }

  if (comboKey === "suite") {
    const run = new Set(bestStraightMatch(diceValues));
    const used = new Set();
    return diceValues.map((v) => {
      if (run.has(v) && !used.has(v)) {
        used.add(v);
        return true;
      }
      return false;
    });
  }

  return diceValues.map(() => false);
}

// ---------- Whether to stop rolling early ----------
// Would the dice lock chosen for `target`'s own realization pin down at
// least one die? Every comboKey except "sec" (and, rarely, a full/petit/
// suite chase with nothing worth keeping yet) locks something — so this is
// the general test for "does continuing toward `target` cost us the
// freedom to reroll everything again."
function nextLockWouldTouchDice(state, target) {
  if (!target) return false;
  return lockForTarget(state.dice.values, target.comboKey).some(Boolean);
}

// Rolling on, with something already in hand, is only worth it for a combo whose tile is free AND that pays when it lands:
// it would score points at once (the cells around make a line), or block a line of the opponent's four short of five, or
// leave the promise of points later (a line through the tile that is not blocked by the opponent: hasFutureLinePotential,
// which for the yam tile, nearly always free, asks for a piece of the bot's own on it). A free tile alone is no reason.
// The yam's promise of later points counts only from a carré (`fromCarre`): from a brelan it must pay at once or block.
function worthRollingFor(comboKey, state, player, { fromCarre = false } = {}) {
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  for (const rc of targetCellsFor(comboKey, state)) {
    if (!rc) continue;
    const r = Number(rc[0]);
    const c = Number(rc[1]);
    if (state.table[r][c] !== 0) continue;
    const cand = evaluateCandidate(state, r, c, player, opponent, piecesLeftAfter);
    if (cand.pointsGained > 0 || cand.urgentBlock || cand.criticalBlock) return true;
    if (comboKey === "yam" && !fromCarre) continue;
    if (hasFutureLinePotential(state.table, r, c, player, opponent)) return true;
  }
  return false;
}

function holdsWinningPlacement(state, player, strategy) {
  if (!state.possibleMoves.some((row) => row.some((v) => v === 1))) return false;
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const best = bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy);
  return Boolean(best && best.wouldWinGame);
}

function botShouldStop(state, player, strategy, focus = null) {
  const hasAnyLegalMove = state.possibleMoves.some((row) => row.some((v) => v === 1));
  if (!hasAnyLegalMove) return false; // keep rolling, nothing to place yet

  // What is in hand already wins the game (a five, with the lead): nothing a roll can add is worth the risk, whatever
  // the chase for blocks, sec, an upgrade or a point would say.
  if (holdsWinningPlacement(state, player, strategy)) return true;

  // Blocking comes first: with a cell the opponent must not get still to be reached (see blockPlan) the bot keeps rolling for it,
  // unless what it holds already wins the game.
  if ((!focus?.ignoreBlock && blockPlan(state, player, strategy)) || (!focus?.ignoreSec && secScorePlan(state, player, strategy))) {
    const opponentNow = player === 1 ? 2 : 1;
    const piecesLeft = Math.max(0, state.players[player].remainingPieces - 1);
    const best = bestPlaceableCandidate(state, player, opponentNow, piecesLeft, strategy);
    if (!(best && best.wouldWinGame)) return false;
  }

  const target = chooseTarget(state, player, strategy, focus);
  if (!target) return true; // nothing left worth chasing, take what we have

  // Sec only counts landing raw with zero dice ever locked this turn.
  // If it's true on this exact throw but the next roll is going to chase
  // something else, that next roll necessarily locks at least one die
  // (lockForTarget's whole point) — which forfeits sec for the rest of the
  // turn, permanently, win or lose on the gamble. A guaranteed loss for a
  // merely probabilistic gain is never worth it, no matter how that gain
  // is weighed, so this is checked before any weight comparison at all.
  const secRealizedNow = state.combinationsRealized[1] === 1;
  if (
    state.dice.rollsLeft > 0 &&
    secRealizedNow &&
    comboHasAvailableCell("sec", state) &&
    target.comboKey !== "sec" &&
    nextLockWouldTouchDice(state, target)
  ) {
    return true;
  }

  // Same idea for an active call: state.combinationsRealized[2] is only
  // ever set (see gameEngine.js) when SOME called combo is realized on
  // THIS exact throw, making the appel tiles legally placeable right now.
  // The dice lock only protects it when the chosen target IS that same
  // called combo (chooseDiceToLock then keeps exactly its dice) — any
  // other target's lock can scatter it on the next roll, and the call
  // itself doesn't come with a second guaranteed shot this turn.
  const appelRealizedNow = state.combinationsRealized[2] === 1;
  if (
    state.dice.rollsLeft > 0 &&
    appelRealizedNow &&
    anyCellFree(state.table, COMBO_CELLS.appel) &&
    nextLockWouldTouchDice(state, target)
  ) {
    const calledComboKey = Object.keys(CALL_INDEX).find(
      (key) => state.called[CALL_INDEX[key]] && state.combinationsRealized[CALL_INDEX[key]] === 1
    );
    if (target.comboKey !== calledComboKey) return true;
  }

  if (target.need === 0) {
    // The target is already realized, but brelan/carre only constrain a
    // subset of the dice (the matching face) — the rest are free. Locking
    // just that subset, like chooseDiceToLock already does, can never lose
    // the combo already in hand: rerolling the free dice is pure upside
    // (a shot at full/carre/yam/petit) with no way to undo what's secured —
    // but only when that upside actually has somewhere to go. If the next
    // tier up's tile(s) are already taken, chasing it is a wasted roll no
    // matter how the dice land, so take the lower combo instead.
    const isSubsetCombo = target.comboKey.startsWith("brelan") || target.comboKey === "carre";
    const hasFreeDice = lockForTarget(state.dice.values, target.comboKey).some((locked) => !locked);
    // The combos to roll on for: carré and full from a brelan, yam from a carré, each only if worth it (worthRollingFor).
    const upperCombos = target.comboKey.startsWith("brelan")
      ? ["carre", "full", "yam"]
      : target.comboKey === "carre"
      ? ["yam"]
      : [];
    const upperAvailable = upperCombos.some((comboKey) => comboHasAvailableCell(comboKey, state)
      && worthRollingFor(comboKey, state, player, { fromCarre: target.comboKey === "carre" }));
    if (isSubsetCombo && hasFreeDice && upperAvailable && state.dice.rollsLeft > 0) {
      // The target combo's own realization is guaranteed safe — but this
      // throw's dice can raw-realize OTHER combos too (petit, full, a
      // different brelan face…), each with their own cell in
      // possibleMoves right now. Rerolling the "free" dice only leaves
      // the target's own matching dice fixed, so any of those other,
      // currently-realized combos can be changed or lost outright.
      // Don't gamble that away if it's already a critical/urgent block
      // or a real score — those don't come back just because the reroll
      // didn't pan out.
      const opponent = player === 1 ? 2 : 1;
      const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
      const current = bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy);
      // What the locked dice secure is not at risk: a placement on the target's own tile (the carré's, or the brelan's;
      // with the call on it, the appel tiles too) is still there after the reroll, so it never holds the bot back.
      const safe = current && placementCellsFor(target.comboKey, state).includes(`${current.r}${current.c}`);
      const tooGoodToRisk = current && !safe
        && (current.criticalBlock || current.urgentBlock || current.pointsGained > 0);
      if (!tooGoodToRisk) return false;
    }
    return true;
  }

  // Something is already placeable and the chase is for another combo: the same rule as for the upgrades above. A combo
  // whose tile is taken (or that would pay nothing) is no reason to roll on (sec is left to its own rule).
  if (target.comboKey !== "sec" && !worthRollingFor(target.comboKey, state, player, { fromCarre: state.combinationsRealized[4] === 1 })) {
    return true;
  }

  // Every throw can create a different useful combination by chance. Compare
  // the best one now available with the value of continuing the old chase;
  // when the new opportunity is at least as good, use it instead of rerolling.
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const available = bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy);
  if (available && candidateWeight(available, strategy) >= target.attractiveness) {
    return true;
  }

  // Do not spend a whole turn repeatedly fishing for the same tile from a
  // poor opening throw.  A target that still needs more dice than there are
  // throws remaining is a long shot, while a legal tile is already available
  // on the board.  Take the reliable opportunity instead.  This deliberately
  // leaves the bot rolling when it has no current placement at all.
  return target.need > state.dice.rollsLeft;
}

// The signals the stop model weighs, next to what the built-in rules decided.
export function stopFeatures(state, player, strategy, botStops) {
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const target = chooseTarget(state, player, strategy);
  const available = bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy);
  const availableWeight = available ? candidateWeight(available, strategy) : null;
  const ratio = available && target
    ? Math.max(-5, Math.min(5, clampLog(availableWeight, 1) - clampLog(target.attractiveness, 1)))
    : 0;
  return [
    botStops ? 1 : -1,
    1,
    target ? Math.min(target.need, 5) : 0,
    state.dice.rollsLeft,
    target && target.need > state.dice.rollsLeft ? 1 : 0,
    available ? 1 : 0,
    ratio,
    available && available.pointsGained > 0 ? 1 : 0,
  ];
}

export function shouldStopRolling(state, player, strategy, focus = null) {
  const botStops = botShouldStop(state, player, strategy, focus);
  if (botStops && holdsWinningPlacement(state, player, strategy)) return true; // (no taught model argues with a win)
  const model = strategy === "speed" ? speedModels.stop : null;
  if (!model) return botStops;
  // nothing to place yet: stopping isn't possible, whatever was taught
  if (!state.possibleMoves.some((row) => row.some((v) => v === 1))) return botStops;
  return dot(model, stopFeatures(state, player, strategy, botStops)) > 0;
}

// ---- what the bot lab records for each roll ----
const keep = (x) => Number(Number(x).toPrecision(6));

export function labAim(state, player, strategy) {
  const options = targetOptions(state, player, strategy);
  if (!options.length) return null;
  return {
    chosen: pickTarget(options, strategy === "speed" ? speedModels.aim : null).comboKey,
    builtin: pickTarget(options, null).comboKey,
    options: options.map((o) => ({ combo: o.comboKey, need: o.need, probability: keep(o.probability), cellWeight: keep(o.cellWeight), value: keep(o.attractiveness), viaAppel: o.viaAppel })),
  };
}

export function labCall(state, player, strategy) {
  const result = callOptions(state, player, strategy);
  if (!result) return null;
  return {
    chosen: pickCall(result.options, strategy === "speed" ? speedModels.call : null) ?? "none",
    builtin: pickCall(result.options, null) ?? "none",
    options: result.options.map((o) => ({ combo: o.combo, eligible: o.eligible, soft: Boolean(o.soft), reason: o.reason, score: keep(o.score), probability: keep(o.probability) })),
  };
}

// The dice kept: what the bot keeps now, and what each combo it could chase
// would keep (the keep is a function of the combo being chased, so teaching a
// keep is teaching an aim). Masks are strings of five 0/1, die by die.
const maskOf = (locked) => locked.map((l) => (l ? "1" : "0")).join("");
export function labLock(state, player, strategy) {
  const options = targetOptions(state, player, strategy);
  return {
    chosen: maskOf(chooseDiceToLock(state.dice.values, state, player, strategy)),
    options: options.map((o) => ({ combo: o.comboKey, mask: maskOf(lockForTarget(state.dice.values, o.comboKey)) })),
  };
}

export function labStop(state, player, strategy) {
  if (state.dice.rollsLeft <= 0) return null;
  const applicable = state.possibleMoves.some((row) => row.some((v) => v === 1));
  const botStops = botShouldStop(state, player, strategy);
  return {
    applicable,
    builtin: botStops ? "stop" : "roll",
    chosen: shouldStopRolling(state, player, strategy) ? "stop" : "roll",
    x: stopFeatures(state, player, strategy, botStops).map(keep),
  };
}

// "points" plays for as many points as it can with ALL its pieces, so it does not close a
// five early by default: the five stays on the board (whoever is ahead can close it later,
// whoever is behind loses by closing) and the bot builds points elsewhere, until its last piece
// (or five turns in a row without a piece down, see `passStreak`, so a game can't stall).
// It weighs the closing, though (POINTS_CLOSING): it closes early when
//  - it has few pieces left and is clearly ahead (little more to gain, nothing to gain by waiting), or
//  - the opponent has few pieces left but enough to overturn the lead (waiting only gives them the chance).
// With a long way to go, or a lead the opponent's pieces cannot reach, it keeps building.
// "speed" is the opposite: it closes at once (see compareSpeed).
export const POINTS_CLOSING = {
  piecesLeft: 0, // with no piece left after this one it always closes
  fewPieces: 3, // "few pieces left" for the bot (after the closing piece)...
  clearLead: 3, // ...and the lead (after closing) that counts as clear
  oppPieces: 4, // "few pieces left" for the opponent...
  perPiece: 1, // ...each worth about this many points to them...
  slack: 1, // ...and a lead of up to their reach plus this could still be overturned
};
// Turns in a row without a piece down after which the points bot takes a closing five anyway.
export const POINTS_PASS_LIMIT = 5;

function holdsOffClosing(candidate, opponentPiecesLeft) {
  if (!candidate.wouldWinGame) return false;
  if (candidate.piecesLeftAfter <= POINTS_CLOSING.piecesLeft) return false;
  const lead = candidate.leadAfter;
  if (lead < 1) return true; // a draw is not worth closing on: build on
  if (candidate.piecesLeftAfter <= POINTS_CLOSING.fewPieces && lead >= POINTS_CLOSING.clearLead) return false;
  if (opponentPiecesLeft >= 1 && opponentPiecesLeft <= POINTS_CLOSING.oppPieces
    && lead <= opponentPiecesLeft * POINTS_CLOSING.perPiece + POINTS_CLOSING.slack) return false;
  return true;
}

function allCandidates(state, player, opponent, piecesLeftAfter, strategy = null, passStreak = 0) {
  const candidates = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (state.possibleMoves[r][c] === 1) {
        candidates.push(evaluateCandidate(state, r, c, player, opponent, piecesLeftAfter));
      }
    }
  }
  // The points bot holds back a winning five (if it has nothing else worth a piece it
  // keeps the piece and plays on), but not for ever: after POINTS_PASS_LIMIT turns running without a piece down
  // (`passStreak`) it closes, which keeps a game from stalling.
  // `passStreak`, how many turns in a row it placed nothing, keeps a game from stalling.
  if (strategy === "points" && passStreak < POINTS_PASS_LIMIT) return candidates.filter((c) => !holdsOffClosing(c, state.players[opponent].remainingPieces));
  return candidates;
}

// The best cell actually worth spending a piece on. Dead cells — ones that
// can never be part of one of our own 3-in-a-rows and don't deny the
// opponent anything either — are dropped from the running entirely (the
// only case where nothing at all is worth taking). Among what's left,
// low-priority cells (isolated, a dead pair, a scarce low-value tile
// late-game) are avoided only when a better-behaved cell is also on
// offer — if every survivor is low-priority, the least-bad one still
// beats passing the whole turn, since nothing guarantees a better throw
// next time.
function bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy, passStreak = 0) {
  const all = allCandidates(state, player, opponent, piecesLeftAfter, strategy, passStreak);
  const alive = all.filter((candidate) => !isDeadPlacement(state, candidate, player, opponent, strategy));
  // The points bot uses all its pieces: with nothing but dead cells it still puts one down.
  const usable = alive.length === 0 && strategy === "points" ? all : alive;
  if (usable.length === 0) return null;

  const preferred = usable.filter(
    (candidate) => !isLowPriorityPlacement(state, candidate, player, opponent, strategy)
  );
  const pool = preferred.length > 0 ? preferred : usable;

  pool.sort(comparatorFor(strategy));
  return pool[0];
}

// ---------- Which tile to place a piece on ----------
// Returns a "rc" coordinate string (matching the app's existing format,
// e.g. "23"), or null if no legal placement exists.
export function chooseBestMove(state, player, strategy, { passStreak = 0 } = {}) {
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const best = bestPlaceableCandidate(state, player, opponent, piecesLeftAfter, strategy, passStreak);
  if (!best) return null;

  return `${best.r}${best.c}`;
}

// ---------- Diagnostics ----------
// Everything below is read-only reporting for a live decision log (see
// public/bot-log.html) — it never changes what the bot actually does, it
// just runs the exact same internal pipeline chooseBestMove/chooseTarget
// use and exposes the full picture instead of only the winning pick, so a
// logged turn can be compared cell-by-cell against what a person thinks
// should have happened.

const TILE_NAME_BY_RC = Object.fromEntries(Object.entries(tile).map(([name, rc]) => [rc, name]));

function tileNameAt(r, c) {
  return TILE_NAME_BY_RC[`${r}${c}`] ?? "?";
}

function annotateCandidate(candidate, tag) {
  return { ...candidate, rc: `${candidate.r}${candidate.c}`, tile: tileNameAt(candidate.r, candidate.c), tag };
}

// Full breakdown of chooseBestMove's reasoning: every legal cell this
// throw, tagged and ranked exactly like the real decision, plus which one
// was actually chosen and why (preferred vs. a low-priority fallback vs.
// dead weight that was never even in the running).
export function explainPlacement(state, player, strategy, { passStreak = 0 } = {}) {
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  const all = allCandidates(state, player, opponent, piecesLeftAfter, strategy, passStreak);
  const alive = all.filter((c) => !isDeadPlacement(state, c, player, opponent, strategy));
  const usable = alive.length === 0 && strategy === "points" ? all : alive;
  const dead = all.filter((c) => !usable.includes(c));
  const lowPriority = new Set(usable.filter((c) => isLowPriorityPlacement(state, c, player, opponent, strategy)));
  const preferred = usable.filter((c) => !lowPriority.has(c));
  const pool = preferred.length > 0 ? preferred : usable;
  pool.sort(comparatorFor(strategy));

  const tagFor = (c) => (lowPriority.has(c) ? "low-priority" : "preferred");
  return {
    chosen: pool[0] ? annotateCandidate(pool[0], preferred.length > 0 ? tagFor(pool[0]) : "low-priority-fallback") : null,
    ranked: pool.map((c) => annotateCandidate(c, tagFor(c))),
    declined: dead.map((c) => annotateCandidate(c, "dead")),
    // usable cells left out of the running because a better-behaved one was on offer
    skipped: usable.filter((c) => !pool.includes(c)).map((c) => annotateCandidate(c, "low-priority-skipped")),
  };
}

// Every legal cell of this throw with all the signals the placement
// compares, for the bot lab: `tag` is "preferred", "low" or "dead" whatever
// the pool ended up being, so the lab can redo the choice with other weights.
export function labCandidates(state, player) {
  const opponent = player === 1 ? 2 : 1;
  const piecesLeftAfter = Math.max(0, state.players[player].remainingPieces - 1);
  return allCandidates(state, player, opponent, piecesLeftAfter).map((c) => {
    const tag = isDeadPlacement(state, c, player, opponent) ? "dead" : isLowPriorityPlacement(state, c, player, opponent) ? "low" : "preferred";
    return {
      rc: `${c.r}${c.c}`, tile: tileNameAt(c.r, c.c), tag,
      pointsGained: c.pointsGained, deniedPoints: c.deniedPoints, rarity: Math.round(c.rarity * 100) / 100,
      lineConnection: c.lineConnection, clusterScore: c.clusterScore, blockScore: c.blockScore, longestLineAfter: c.longestLineAfter,
      wouldWinGame: c.wouldWinGame, wouldLoseGame: c.wouldLoseGame, criticalBlock: c.criticalBlock, urgentBlock: c.urgentBlock,
    };
  });
}

// What the bot would pick among labCandidates() with the given weights (null:
// the ladder), exactly as bestPlaceableCandidate does with the real ones.
export function pickSpeedPlacement(candidates, weights = null) {
  const usable = candidates.filter((c) => c.tag !== "dead");
  if (!usable.length) return null;
  const preferred = usable.filter((c) => c.tag === "preferred");
  const pool = (preferred.length ? preferred : usable).slice();
  pool.sort(weights ? compareSpeedWeighted(weights) : compareSpeed);
  return pool[0];
}

// What chooseTarget is chasing while dice are still in the air — the
// combo it's decided is worth the most, how many more dice it needs, and
// the expected-value number 03.7 in the bot logic doc compares against.
export function explainTarget(state, player, strategy) {
  return chooseTarget(state, player, strategy);
}
