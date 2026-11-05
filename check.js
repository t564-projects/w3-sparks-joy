// Tests every piece by playing it with the real game rules and many jump timings,
// then drops the pieces that are too hard (for example two houses so close together that
// you would need to press jump in a 1/30 s window).

// Plays one piece with the given jump presses. Returns true if the spark gets past it.
function playPiece(piece, presses, doubleOn, speedCleared) {
	initRun();
	addFlat(600);
	addPiece(piece);
	const end = genX;
	addFlat(400);
	cleared = speedCleared;
	doubleUnlocked = doubleOn;
	state = "playing";
	for (let f = 0; f < 400; f++) {
		if (presses.includes(f) && !tryJump()) jumpBuffer = BUFFER_FRAMES;
		stepGame();
		if (state !== "playing") return false;
		if (dist + PLAYER_X > end + 60) return true;
	}
	return true;
}

// How many first-press frames clear the piece with a single jump (stops counting at `need`).
function singleWindow(piece, speedCleared, need) {
	let n = 0;
	for (let f = 0; f < 200 && n < need; f++) if (playPiece(piece, [f], false, speedCleared)) n++;
	return n;
}

// How many (first press, second press) timings clear the piece with a double jump
// (counted on a coarse grid and scaled up to the full count; stops counting at `need`).
function doublePairs(piece, speedCleared, need) {
	const STEP = 3;
	let n = 0;
	for (let f = 0; f < 200 && n * STEP * STEP < need; f += STEP) {
		for (let d = 1; d <= 40; d += STEP) {
			if (playPiece(piece, [f, f + d], true, speedCleared)) n++;
		}
	}
	return n * STEP * STEP;
}

// The check runs a little at a time, one piece after another, while the "checking pieces"
// screen is showing, so it never blocks the page for long (some sites stop long loops).
let checkQueue = null;
let checkKept = { single: [], double: [] };
let checkDropped = [];
let checkTotal = 0;
let checkMs = 0;

function startPieceCheck() {
	checkQueue = [
		...singlePool.map((piece) => ({ piece, kind: "single" })),
		...doublePool.map((piece) => ({ piece, kind: "double" })),
	];
	checkTotal = checkQueue.length;
	checkKept = { single: [], double: [] };
	checkDropped = [];
	checkMs = 0;
}

function checkProgress() {
	return checkTotal ? 1 - checkQueue.length / checkTotal : 1;
}

// Tests the next piece (one piece per call keeps each step short).
// Returns true when every piece has been tested.
function stepPieceCheck() {
	const t0 = performance.now();
	simulating = true;
	const { piece, kind } = checkQueue.shift();
	const need = kind === "single" ? MIN_SINGLE_WINDOW : MIN_DOUBLE_PAIRS;
	const test = kind === "single" ? singleWindow : doublePairs;
	const w = Math.min(test(piece, 0, need), test(piece, 100, need));
	if (w >= need) checkKept[kind].push(piece);
	else checkDropped.push("piece " + pieceLibrary.indexOf(piece) + " (window " + w + ")");
	simulating = false;
	checkMs += performance.now() - t0;
	if (checkQueue.length) return false;
	singlePool = checkKept.single;
	doublePool = checkKept.double;
	console.log(
		"piece check: " + singlePool.length + " single + " + doublePool.length + " double pieces kept in " +
			Math.round(checkMs) + " ms" + (checkDropped.length ? "; dropped " + checkDropped.join(", ") : "")
	);
	checkQueue = null;
	return true;
}
