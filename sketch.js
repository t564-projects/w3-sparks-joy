// linescape run
// A remix of "linescape game" (https://openprocessing.org/@lfares/3054716):
// the scrolling line landscape is now an endless runner. Jump over the pieces of the landscape!
//
// config.js  - settings    trace.js  - reads the hand-drawn PNGs
// pieces.js  - measures the pieces    check.js - drops pieces that are too hard
// game.js - rules    render.js - drawing

let assets1;
let assets2;
let acc = 0;

function preload() {
	assets1 = loadImage("twolineAssets.png");
	assets2 = loadImage("twoline2.png");
}

function setup() {
	const c = createCanvas(windowWidth, windowHeight);
	c.elt.style.touchAction = "none";
	c.elt.addEventListener("pointerdown", (e) => {
		e.preventDefault();
		onJumpPress();
	});
	buildPieceLibrary([assets1, assets2]);
	loadBest();
	startPieceCheck(); // tests the pieces a few at a time, the game starts when it is done
}

function draw() {
	if (checkQueue) {
		if (stepPieceCheck()) resetGame();
		drawChecking();
		return;
	}
	// fixed 60 steps per second, whatever the screen's refresh rate
	acc += Math.min(deltaTime, 50);
	while (acc >= 1000 / 60) {
		stepGame();
		acc -= 1000 / 60;
	}
	drawGame();
}

function keyPressed() {
	if (key === " " || keyCode === UP_ARROW || key === "w" || key === "W" || keyCode === ENTER) {
		onJumpPress();
		return false;
	}
	if (key === "r" || key === "R") {
		if (state !== "ready") resetGame();
		return false;
	}
}

function windowResized() {
	resizeCanvas(windowWidth, windowHeight);
}
