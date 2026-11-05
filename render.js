// Everything that gets drawn.

// Scale the game to the window height and use the full window width.
// Returns the scale (screen pixels per game unit).
function updateView() {
	const k = Math.min(width / LOGICAL_W, height / LOGICAL_H);
	viewW = width / k;
	return k;
}

const SPARK_COLOR = [255, 214, 79];

function drawGame() {
	background(0);
	push();
	const k = updateView();
	translate(0, (height - LOGICAL_H * k) / 2);
	scale(k);
	drawingContext.beginPath();
	drawingContext.rect(0, 0, viewW, LOGICAL_H);
	drawingContext.clip();

	drawTerrain();
	drawBuildLabel();
	drawTrail();
	if (state !== "over") drawSpark();
	drawParticles();
	drawHud();
	if (state === "ready") drawStart();
	if (state === "over") drawGameOver();
	pop();
}

// The landscape is drawn by the pen (see stepPen in game.js): each piece shows only the part
// drawn so far, so you watch the line scribble the trees and towers into place.
function drawTerrain() {
	stroke(255);
	strokeWeight(STROKE_W);
	noFill();
	for (const p of pieces) {
		const sx = p.x0 - dist;
		if (sx > viewW + 20 || sx + p.w < -20 || p.f <= 0) continue;
		drawLine(p.a, p.la, sx, p.f);
		drawLine(p.b, p.lb, sx, p.f);
	}
	drawGroundAhead();
	drawLeftFade();
}

// Plain ground lines from the pen to the right edge, so the screen is never empty
// while the pen is still scribbling the trees and towers on top of them.
function drawGroundAhead() {
	const p = pieces.find((q) => q.f < 1);
	if (!p) return;
	const tip = pointAlong(p.a, p.la, p.f * p.la[p.la.length - 1]);
	const x0 = Math.max(0, p.x0 + tip.x - dist);
	line(x0, GROUND_Y, viewW + 20, GROUND_Y);
	line(x0, GROUND_Y + 2 * SCALE, viewW + 20, GROUND_Y + 2 * SCALE);
}

// Draws the line up to fraction f of its length; returns where the pen tip is.
function drawLine(verts, cum, sx, f) {
	const target = f * cum[cum.length - 1];
	let tip = null;
	beginShape();
	for (let i = 0; i < verts.length; i++) {
		const v = verts[i];
		if (cum[i] <= target) {
			vertex(sx + v.x, GROUND_Y + v.y);
			tip = { x: sx + v.x, y: GROUND_Y + v.y };
		} else {
			const t = (target - cum[i - 1]) / (cum[i] - cum[i - 1]);
			const u = verts[i - 1];
			tip = { x: sx + u.x + (v.x - u.x) * t, y: GROUND_Y + u.y + (v.y - u.y) * t };
			vertex(tip.x, tip.y);
			break;
		}
	}
	endShape();
	return tip;
}

// The oldest part of the line fades out on the left, like the original sketch's vanishing tail.
function drawLeftFade() {
	const ctx = drawingContext;
	ctx.save();
	const grad = ctx.createLinearGradient(0, 0, LEFT_FADE, 0);
	grad.addColorStop(0, "rgba(0,0,0,1)");
	grad.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, LEFT_FADE, LOGICAL_H);
	ctx.restore();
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

// Small label so it is obvious which version of the game is loaded.
function drawBuildLabel() {
	noStroke();
	fill(90);
	textFont("monospace");
	textSize(12);
	textAlign(LEFT, BOTTOM);
	text("build: pen v5", 16, LOGICAL_H - 12);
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
	text("BEST " + best, viewW - 24, 20);

	// jump mode, top centre
	textAlign(CENTER, TOP);
	textSize(16);
	if (doubleUnlocked) {
		fill(...SPARK_COLOR);
		text("DOUBLE JUMP ON  -  press again in mid-air", viewW / 2, 24);
	} else {
		fill(170);
		const left = unlockAt === null ? SINGLE_ONLY_COUNT - cleared : unlockAt - cleared;
		text("SINGLE JUMP  -  double jump unlocks in " + Math.max(left, 0), viewW / 2, 24);
	}

	if (banner > 0) {
		const a = Math.min(255, banner * 4);
		const pop = 1 + 0.06 * Math.sin(frameCount * 0.3);
		fill(SPARK_COLOR[0], SPARK_COLOR[1], SPARK_COLOR[2], a);
		textSize(44 * pop);
		text("DOUBLE JUMP UNLOCKED!", viewW / 2, 90);
		textSize(20);
		text("press jump again while you are in the air", viewW / 2, 145);
	}
}

function drawStart() {
	noStroke();
	textAlign(CENTER, CENTER);
	fill(255);
	textSize(40);
	text("linescape run", viewW / 2, 200);
	fill(...SPARK_COLOR);
	textSize(20);
	text("press SPACE, UP or click to jump", viewW / 2, 250);
}

function drawGameOver() {
	noStroke();
	fill(0, 170);
	rect(0, 0, viewW, LOGICAL_H);
	textAlign(CENTER, CENTER);
	fill(255);
	textSize(48);
	text("GAME OVER", viewW / 2, 180);
	textSize(22);
	text("cleared " + cleared + (cleared >= best && cleared > 0 ? "  (new best!)" : ""), viewW / 2, 230);
	// restart button
	stroke(...SPARK_COLOR);
	strokeWeight(3);
	noFill();
	rect(viewW / 2 - 150, 275, 300, 52, 6);
	noStroke();
	fill(...SPARK_COLOR);
	textSize(20);
	text("RESTART  (R / SPACE)", viewW / 2, 301);
}
