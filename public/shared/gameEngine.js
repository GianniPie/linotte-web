
import { tile, rndNum, matrixFill, matrixCheck } from "../shared/utils.js";


export function updateGame(state, action) {
    switch (action.type) {
        case "ROLL_DICE":
            return rollDice(state, action.values);
        case "STOP_ROLL":
            return stopRoll(state);
        case "LOCK_DICE":
            return lockDice(state, action.locked);
        case "SELEC_CALL":
            return selectCall(state, action.called);
        case "PLACE_PIECE":
            return placePiece(state, action.coordinates, action.player);
        case "END_TURN":
            return endTurn(state);
        default:
            return state;
    }
}


// `values` (online only): the five faces the server rolled. Every client and
// the server apply the same action with the same faces, so the dice never
// depend on a client's own Math.random. Offline/bot games omit it and the
// engine rolls locally as before.
function rollDice(state, values) {
    if (!canRoll(state)) return state;
    for (let i = 0; i < 5; i++) {
        if (!state.dice.locked[i]) {
            state.dice.values[i] = values ? values[i] : rndNum(1, 6);
        }
    }
    state.dice.rollsLeft--;
    return state;
}


function stopRoll(state) {
    findCombinations(state);
    return state;
}


function lockDice(state, locked) {
    state.dice.locked = locked;
    // A call still open that these locks make impossible is dropped (any call
    // with all 5 dice kept): see callAllowed.
    for (let i = 3; i < 8; i++) if (state.called[i] && !callAllowed(state, i)) state.called[i] = 0;
    return state;
}


// Only allowed calls are kept, one at most. (While the dice roll no call can
// be made at all: the app and the server both refuse it.)
function selectCall(state, called) {
    const next = [null, null, null, 0, 0, 0, 0, 0];
    const pick = [3, 4, 5, 6, 7].find((i) => called[i] && callAllowed(state, i));
    if (pick !== undefined) next[pick] = 1;
    state.called = next;
    return state;
}


//--------- the rules of a roll and a call ---------
const lockedCount = (state) => state.dice.locked.filter(Boolean).length;

// ROLL needs a roll left and at least one die free to roll.
export function canRoll(state) {
    return state.dice.rollsLeft > 0 && lockedCount(state) < 5;
}

// Four or more of the dice values, kept, are the same: a Carré (or a Yam) already made with the locked dice.
export function carreLocked(values, locked) {
    const kept = values.filter((v, i) => locked[i] && v > 0);
    return kept.some((v) => kept.filter((w) => w === v).length >= 4);
}

// Why a call (index 3..7: full, carre, petite, suite, yam) can't be made now,
// or null when it can: after the turn's first roll and before its last
// (it can change before each roll, never while the dice roll); never with all
// 5 dice locked (nothing left to roll); a Carré also with 4 dice locked (the
// fifth die is the gamble), but not when the locked dice already hold the Carré
// (a Carré on the dice that is not kept can still be rolled away, so it can be called).
export function callBlockedBy(state, index) {
    if (state.dice.rollsLeft === 3 || state.dice.rollsLeft <= 0) return "timing";
    if (lockedCount(state) >= 5) return "all_locked";
    if (index === 4 && carreLocked(state.dice.values, state.dice.locked)) return "carre_made";
    return null;
}
export const callAllowed = (state, index) => callBlockedBy(state, index) === null;


function placePiece(state, coordinates, player) {
    // player: 0 is how linotte.js's removePiece() asks to cancel a
    // tentative (not yet END_TURN-committed) placement -- state.table
    // itself was never touched for it in the first place (that only
    // happens in endTurn()), so cancelling just means forgetting
    // currentPosition again, whatever cell it was for.
    if (player === 0) {
        state.currentPosition = null;
        return state;
    }

    const cellValue = matrixCheck(coordinates, state.table);
    if (cellValue !== 0) return state; // already occupied, or invalid coordinates

    state.currentPosition = coordinates;
    return state;
}


function endTurn(state) {
    if(state.currentPosition) {
        matrixFill(state.currentPosition, state.currentPlayer, state.table);
    }
    countPoints(state);
    countPieces(state);
    state.currentPosition = null;
    state.currentPlayer = state.currentPlayer === 1 ? 2 : 1;
    state.dice.rollsLeft = 3;
    state.dice.locked.fill(false);
    state.combinationsRealized.fill(0);
    state.possibleMoves = Array.from({ length: 5 }, () => Array(5).fill(0));
    // The call (appel) only lasts for the turn it was made in. The client
    // also clears it in clearForNextTurn(); the server relies on this one.
    state.called = [null, null, null, false, false, false, false, false];

    return state;
}

    //   gameState.dice.rollsLeft = 3;
    //   gameState.dice.locked.fill(false);
    //   gameState.dice.values.fill(0);
    //   gameState.combinationsRealized.fill(0);
    //   gameState.possibleMoves = Array.from({ length: 5 }, () => Array(5).fill(0));
    //   gameState.called = [null, null, null, false, false, false, false, false];
    //   gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;




function findCombinations(state) {
    let isRealized = false;
    state.possibleMoves = Array.from({ length: 5 }, () => Array(5).fill(0));
    state.combinationsRealized.fill(0);

    const dice = state.dice.values;
    let c1 = dice.filter(v => v === 1).length; //Numers of ones
    let c2 = dice.filter(v => v === 2).length;
    let c3 = dice.filter(v => v === 3).length;
    let c4 = dice.filter(v => v === 4).length;
    let c5 = dice.filter(v => v === 5).length;
    let c6 = dice.filter(v => v === 6).length; //Number of sixs

    //brelan
    if (c1 >= 3) {
        matrixFill(tile.b11, 1, state.possibleMoves);
        matrixFill(tile.b12, 1, state.possibleMoves);
        state.combinationsRealized[0] = 1;
    } else if (c2 >= 3) {
        matrixFill(tile.b21, 1, state.possibleMoves);
        matrixFill(tile.b22, 1, state.possibleMoves);
        state.combinationsRealized[0] = 2;
    } else if (c3 >= 3) {
        matrixFill(tile.b31, 1, state.possibleMoves);
        matrixFill(tile.b32, 1, state.possibleMoves);
        state.combinationsRealized[0] = 3;
    } else if (c4 >= 3) {
        matrixFill(tile.b41, 1, state.possibleMoves);
        matrixFill(tile.b42, 1, state.possibleMoves);
        state.combinationsRealized[0] = 4;
    } else if (c5 >= 3) {
        matrixFill(tile.b51, 1, state.possibleMoves);
        matrixFill(tile.b52, 1, state.possibleMoves);
        state.combinationsRealized[0] = 5;
    } else if (c6 >= 3) {
        matrixFill(tile.b61, 1, state.possibleMoves);
        matrixFill(tile.b62, 1, state.possibleMoves);
        state.combinationsRealized[0] = 6;
    }

    //full
    if (((c1 == 3) || (c2 == 3) || (c3 == 3) || (c4 == 3) || (c5 == 3) || (c6 == 3)) &&
        ((c1 == 2) || (c2 == 2) || (c3 == 2) || (c4 == 2) || (c5 == 2) || (c6 == 2))) {
        matrixFill(tile.fu1, 1, state.possibleMoves);
        matrixFill(tile.fu2, 1, state.possibleMoves);
        state.combinationsRealized[3] = 1;
        isRealized = true;
    }

    //carre
    if ((c1 >= 4) || (c2 >= 4) || (c3 >= 4) || (c4 >= 4) || (c5 >= 4) || (c6 >= 4)) {
        matrixFill(tile.ca1, 1, state.possibleMoves);
        matrixFill(tile.ca2, 1, state.possibleMoves);
        state.combinationsRealized[4] = 1;
        isRealized = true;
    }

    //petit
    let diceSum = state.dice.values.reduce((diceTotal, diceVal) => diceTotal + diceVal, 0);
    if (diceSum < 9) {
        matrixFill(tile.pe1, 1, state.possibleMoves);
        matrixFill(tile.pe2, 1, state.possibleMoves);
        state.combinationsRealized[5] = 1;
        isRealized = true;
    }

    //suite
    if (((c1 == 1) && (c2 == 1) && (c3 == 1) && (c4 == 1) && (c5 == 1) && (c6 == 0)) ||
        ((c1 == 0) && (c2 == 1) && (c3 == 1) && (c4 == 1) && (c5 == 1) && (c6 == 1))) {
        matrixFill(tile.su1, 1, state.possibleMoves);
        matrixFill(tile.su2, 1, state.possibleMoves);
        state.combinationsRealized[6] = 1;
        isRealized = true;
    }

    //yam
    if ((c1 == 5) || (c2 == 5) || (c3 == 5) || (c4 == 5) || (c5 == 5) || (c6 == 5)) {
        matrixFill(tile.yam, 1, state.possibleMoves);
        state.combinationsRealized[7] = 1;
        isRealized = true;
    }

    //sec
    if ((!state.dice.locked.some(Boolean)) && (isRealized == true)) {
        matrixFill(tile.se1, 1, state.possibleMoves);
        matrixFill(tile.se2, 1, state.possibleMoves);
        state.combinationsRealized[1] = 1;
    }

    //appel
    for (let i = 3; i < 8; i++) {
        if (state.called[i] && state.combinationsRealized[i]) {
            state.combinationsRealized[2] = 1;
            matrixFill(tile.ap1, 1, state.possibleMoves);
            matrixFill(tile.ap2, 1, state.possibleMoves);
            break;
        }
    }

    //possibleMoves ready to use
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if(state.table[r][c] !== 0) {
                state.possibleMoves[r][c] = 0;
            }
        }
    }
    //console.log(state.possibleMoves);
}


function countPoints(state) {
    state.players[1].points = 0;
    state.players[2].points = 0;
    let tableArray = state.table.flat();

    //check Horizontal
    for (var y = 0; y < 25; y += 5) {
        for (var x = 0; x < 3; x++) {
            const tris = [tableArray[y + x], tableArray[y + x + 1], tableArray[y + x + 2]].join("");
            if (tris == "111") { state.players[1].points++; }
            if (tris == "222") { state.players[2].points++; }
        }
    }


    //check Vertical 
    for (var x = 0; x < 5; x++) {
        for (var y = 0; y < 25; y += 5) {
            const tris = [tableArray[y + x], tableArray[y + x + 5], tableArray[y + x + 10]].join("");
            if (tris == "111") { state.players[1].points++; }
            if (tris == "222") { state.players[2].points++; }
        }
    }


    //check Diagonal
    for (var x = 0; x < 3; x++) {
        for (var y = 0; y < 15; y += 5) {
            const tris = [tableArray[y + x], tableArray[y + x + 6], tableArray[y + x + 12]].join("");
            if (tris == "111") { state.players[1].points++; }
            if (tris == "222") { state.players[2].points++; }
        }
    }


    //check Diagonal
    for (var x = 2; x < 5; x++) {
        for (var y = 0; y < 15; y += 5) {
            const tris = [tableArray[y + x], tableArray[y + x + 4], tableArray[y + x + 8]].join("");
            if (tris == "111") { state.players[1].points++; }
            if (tris == "222") { state.players[2].points++; }
        }
    }

    //check 5 in a row
    var five = 0;
    //check Horizontal
    for (var i = 0; i < 25; i += 5) {
        five = [tableArray[i + 0], tableArray[i + 1], tableArray[i + 2], tableArray[i + 3], tableArray[i + 4]].join("");
        if (five == "11111") { state.isFive = true; return; }
        if (five == "22222") { state.isFive = true; return; }
    }

    //check Vertical 
    for (var i = 0; i < 25; i++) {
        five = [tableArray[i + 0], tableArray[i + 5], tableArray[i + 10], tableArray[i + 15], tableArray[i + 20]].join("");
        if (five == "11111") { state.isFive = true; return; }
        if (five == "22222") { state.isFive = true; return; }
    }

    //check Diagonal
    five = [tableArray[0], tableArray[6], tableArray[12], tableArray[18], tableArray[24]].join("");
    if (five == "11111") { state.isFive = true; return; }
    if (five == "22222") { state.isFive = true; return; }

    five = [tableArray[4], tableArray[8], tableArray[12], tableArray[16], tableArray[20]].join("");
    if (five == "11111") { state.isFive = true; return; }
    if (five == "22222") { state.isFive = true; return; }
}


function countPieces(state) {
    state.players[1].remainingPieces = 12 - state.table.flat().filter(v => v === 1).length;
    state.players[2].remainingPieces = 12 - state.table.flat().filter(v => v === 2).length;
}