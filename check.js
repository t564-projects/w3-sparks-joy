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

// How many first-press frames clear the piece with a single jump.
function singleWindow(piece, speedCleared) {
	let n = 0;
	for (let f = 0; f < 200; f++) if (playPiece(piece, [f], false, speedCleared)) n++;
	return n;
}

// How many (first press, second press) timings clear the piece with a double jump
// (counted on a coarse grid and scaled up to the full count).
function doublePairs(piece, speedCleared) {
	const STEP = 3;
	let n = 0;
	for (let f = 0; f < 200; f += STEP) {
		for (let d = 1; d <= 40; d += STEP) {
			if (playPiece(piece, [f, f + d], true, speedCleared)) n++;
		}
	}
	return n * STEP * STEP;
}

function dropUnbeatablePieces() {
	simulating = true;
	const t0 = performance.now();
	const report = [];
	const keep = (pool, test, min) =>
		pool.filter((p) => {
			const w = Math.min(test(p, 0), test(p, 100));
			if (w < min) report.push("dropped piece " + pieceLibrary.indexOf(p) + " (timing window " + w + ")");
			return w >= min;
		});
	singlePool = keep(singlePool, singleWindow, MIN_SINGLE_WINDOW);
	doublePool = keep(doublePool, doublePairs, MIN_DOUBLE_PAIRS);
	simulating = false;
	const ms = Math.round(performance.now() - t0);
	console.log("piece check: " + singlePool.length + " single + " + doublePool.length + " double pieces kept in " + ms + " ms" + (report.length ? "; " + report.join(", ") : ""));
}
