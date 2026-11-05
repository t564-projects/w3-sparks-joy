// Everything that gets drawn.

const SPARK_COLOR = [255, 214, 79];

function drawGame() {
	background(0);
	push();
	const k = Math.min(width / LOGICAL_W, height / LOGICAL_H);
	translate((width - LOGICAL_W * k) / 2, (height - LOGICAL_H * k) / 2);
	scale(k);
	drawingContext.beginPath();
	drawingContext.rect(0, 0, LOGICAL_W, LOGICAL_H);
	drawingContext.clip();

	drawTerrain();
	drawTrail();
	if (state !== "over") drawSpark();
	drawParticles();
	drawHud();
	if (state === "ready") drawStart();
	if (state === "over") drawGameOver();
	pop();
}

function drawTerrain() {
	stroke(255);
	strokeWeight(STROKE_W);
	noFill();
	for (const p of pieces) {
		const sx = p.x0 - dist;
		if (sx > LOGICAL_W + 20 || sx + p.w < -20) continue;
		drawLine(p.a, sx);
		drawLine(p.b, sx);
	}
}

function drawLine(verts, sx) {
	beginShape();
	for (const v of verts) vertex(sx + v.x, GROUND_Y + v.y);
	endShape();
}

function drawSpark() {
	push();
	translate(PLAYER_X, GROUND_Y - h - SPARK_R);
	rotate(spin);
	stroke(...SPARK_COLOR);
	strokeWeight(3);
	fill(0);
	beginShape();
	for (let i = 0; i < 8; i++) {
		const r = i % 2 === 0 ? SPARK_R : SPARK_R * 0.4;
		const a = (i * PI) / 4;
		vertex(Math.cos(a) * r, Math.sin(a) * r);
	}
	endShape(CLOSE);
	pop();
}

function drawTrail() {
	if (state === "over") return;
	strokeWeight(2);
	for (let i = 1; i < trail.length; i++) {
		const a = map(i, 0, trail.length, 160, 0);
		stroke(SPARK_COLOR[0], SPARK_COLOR[1], SPARK_COLOR[2], a);
		const x0 = PLAYER_X - (i - 1) * speed * 1.4 - SPARK_R;
		const x1 = PLAYER_X - i * speed * 1.4 - SPARK_R;
		line(x0, GROUND_Y - trail[i - 1] - SPARK_R, x1, GROUND_Y - trail[i] - SPARK_R);
	}
}

function drawParticles() {
	strokeWeight(2);
	for (const p of particles) {
		stroke(SPARK_COLOR[0], SPARK_COLOR[1], SPARK_COLOR[2], map(p.life, 0, 22, 0, 255));
		line(p.x, p.y, p.x - p.vx * 2, p.y - p.vy * 2);
	}
}

function drawHud() {
	noStroke();
	textFont("monospace");
	fill(255);
	textSize(22);
	textAlign(LEFT, TOP);
	text("CLEARED " + cleared, 24, 20);
	textAlign(RIGHT, TOP);
	fill(170);
	text("BEST " + best, LOGICAL_W - 24, 20);

	// jump mode, top centre
	textAlign(CENTER, TOP);
	textSize(16);
	if (doubleUnlocked) {
		fill(...SPARK_COLOR);
		text("DOUBLE JUMP ON  -  press again in mid-air", LOGICAL_W / 2, 24);
	} else {
		fill(170);
		const left = unlockAt === null ? SINGLE_ONLY_COUNT - cleared : unlockAt - cleared;
		text("SINGLE JUMP  -  double jump unlocks in " + Math.max(left, 0), LOGICAL_W / 2, 24);
	}

	if (banner > 0) {
		const a = Math.min(255, banner * 4);
		const pop = 1 + 0.06 * Math.sin(frameCount * 0.3);
		fill(SPARK_COLOR[0], SPARK_COLOR[1], SPARK_COLOR[2], a);
		textSize(44 * pop);
		text("DOUBLE JUMP UNLOCKED!", LOGICAL_W / 2, 90);
		textSize(20);
		text("press jump again while you are in the air", LOGICAL_W / 2, 145);
	}
}

function drawStart() {
	noStroke();
	textAlign(CENTER, CENTER);
	fill(255);
	textSize(40);
	text("linescape run", LOGICAL_W / 2, 200);
	fill(...SPARK_COLOR);
	textSize(20);
	text("press SPACE, UP or click to jump", LOGICAL_W / 2, 250);
}

function drawGameOver() {
	noStroke();
	fill(0, 170);
	rect(0, 0, LOGICAL_W, LOGICAL_H);
	textAlign(CENTER, CENTER);
	fill(255);
	textSize(48);
	text("GAME OVER", LOGICAL_W / 2, 180);
	textSize(22);
	text("cleared " + cleared + (cleared >= best && cleared > 0 ? "  (new best!)" : ""), LOGICAL_W / 2, 230);
	// restart button
	stroke(...SPARK_COLOR);
	strokeWeight(3);
	noFill();
	rect(LOGICAL_W / 2 - 150, 275, 300, 52, 6);
	noStroke();
	fill(...SPARK_COLOR);
	textSize(20);
	text("RESTART  (R / SPACE)", LOGICAL_W / 2, 301);
}
