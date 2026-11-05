// Game state, rules and terrain generation (no drawing here, see render.js).

// Visible width of the game in game units (set from the window size, see updateView).
let viewW = LOGICAL_W;

let state = "ready"; // "ready" | "playing" | "over"
let overFrame = 0;

let dist = 0; // how far the world has scrolled
let speed = SPEED_START;
let h = 0; // height of the spark's feet above the ground line
let vy = 0;
let grounded = true;
let jumpsUsed = 0;
let coyote = 0;
let jumpBuffer = 0;

let cleared = 0;
let best = 0;
let doubleUnlocked = false;
let unlockAt = null; // obstacles cleared at which double jump unlocks
let banner = 0;

let pieces = []; // terrain: pieces placed in the world, left to right
let obstacles = []; // every obstacle's right edge in world x
let obstacleIdx = 0;
let genX = 0; // how far terrain has been generated
let genObstacles = 0;
let singlePhaseDone = false;
let lastPiece = null;

let particles = [];
let trail = [];
let spin = 0;

function loadBest() {
	try {
		best = parseInt(localStorage.getItem("linescape-best")) || 0;
	} catch (e) {
		best = 0;
	}
}

function saveBest() {
	try {
		localStorage.setItem("linescape-best", String(best));
	} catch (e) {}
}

// Reset the run (without building terrain).
function initRun() {
	dist = 0;
	speed = SPEED_START;
	h = 0;
	vy = 0;
	grounded = true;
	jumpsUsed = 0;
	coyote = COYOTE_FRAMES;
	jumpBuffer = 0;
	cleared = 0;
	doubleUnlocked = false;
	unlockAt = null;
	banner = 0;
	pieces = [];
	obstacles = [];
	obstacleIdx = 0;
	genX = 0;
	genObstacles = 0;
	singlePhaseDone = false;
	lastPiece = null;
	particles = [];
	trail = [];
	spin = 0;
}

function resetGame() {
	initRun();
	addFlat(START_GAP);
	generateAhead();
	state = "ready";
}

function startGame() {
	state = "playing";
}

// ---------- terrain ----------

function addFlat(len) {
	pieces.push({
		x0: genX,
		w: len,
		H: null,
		a: [{ x: 0, y: 0 }, { x: len, y: 0 }],
		b: [{ x: 0, y: 2 * SCALE }, { x: len, y: 2 * SCALE }],
		la: [0, len],
		lb: [0, len],
		f: 0,
		penSpeed: PEN_FLAT_SPEED,
	});
	genX += len;
}

function addPiece(p) {
	const arc = p.la[p.la.length - 1];
	pieces.push({
		x0: genX,
		w: p.w,
		H: p.H,
		a: p.a,
		b: p.b,
		la: p.la,
		lb: p.lb,
		f: 0,
		penSpeed: Math.max(PEN_FLAT_SPEED, arc / PEN_SHAPE_FRAMES),
	});
	for (const o of p.obstacles) obstacles.push(genX + o.end);
	genX += p.w;
	genObstacles += p.obstacles.length;
	lastPiece = p;
}

function spacer() {
	return random(170, 260) + (speed - SPEED_START) * 40;
}

function pickFrom(pool) {
	const options = pool.filter((p) => p !== lastPiece);
	const list = options.length ? options : pool;
	return list[Math.floor(random(list.length))];
}

function generateAhead() {
	while (genX < dist + viewW + 500) {
		if (!singlePhaseDone) {
			const remaining = SINGLE_ONLY_COUNT - genObstacles;
			let candidates = singlePool.filter((p) => p !== lastPiece && p.obstacles.length <= remaining);
			if (candidates.length === 0) candidates = singlePool;
			addPiece(pickFrom(candidates));
			addFlat(spacer());
			if (genObstacles >= SINGLE_ONLY_COUNT) {
				singlePhaseDone = true;
				unlockAt = genObstacles;
				addFlat(UNLOCK_GAP);
			}
		} else {
			// after the unlock, mix single and double jump pieces; doubles get more common
			const pDouble = constrain(0.5 + 0.015 * (genObstacles - unlockAt), 0.5, 0.75);
			const pool = doublePool.length && random() < pDouble ? doublePool : singlePool;
			addPiece(pickFrom(pool));
			addFlat(spacer());
		}
	}
	while (pieces.length > 1 && pieces[0].x0 + pieces[0].w < dist - 100) pieces.shift();
}

// Highest terrain under the spark's body.
function groundAt(cx) {
	const x0 = Math.floor(cx - HALF_W);
	const x1 = Math.floor(cx + HALF_W);
	let m = 0;
	for (const p of pieces) {
		if (p.H === null || p.x0 > x1 || p.x0 + p.w < x0) continue;
		const from = Math.max(x0, Math.floor(p.x0));
		const to = Math.min(x1, Math.floor(p.x0 + p.w));
		for (let x = from; x <= to; x++) {
			const v = p.H[x - Math.floor(p.x0)];
			if (v > m) m = v;
		}
	}
	return m;
}

// ---------- spark ----------

function tryJump() {
	if ((grounded || coyote > 0) && jumpsUsed === 0) {
		vy = JUMP_V;
		grounded = false;
		coyote = 0;
		jumpsUsed = 1;
		burst(PLAYER_X, GROUND_Y - h, 4, 2.5);
		return true;
	}
	if (doubleUnlocked && !grounded && jumpsUsed < 2) {
		vy = JUMP_V;
		jumpsUsed++;
		burst(PLAYER_X, GROUND_Y - h - SPARK_R, 8, 4);
		return true;
	}
	return false;
}

function burst(x, y, n, power) {
	for (let i = 0; i < n; i++) {
		const a = random(TWO_PI);
		particles.push({ x, y, vx: Math.cos(a) * power * random(0.5, 1), vy: Math.sin(a) * power * random(0.5, 1), life: 22 });
	}
}

function die() {
	state = "over";
	overFrame = frameCount;
	banner = 0;
	if (cleared > best) {
		best = cleared;
		saveBest();
	}
	burst(PLAYER_X, GROUND_Y - h - SPARK_R, 14, 6);
}

// Jump button / key / click / tap.
function onJumpPress() {
	if (state === "ready") {
		startGame();
		jumpBuffer = BUFFER_FRAMES;
	} else if (state === "playing") {
		if (!tryJump()) jumpBuffer = BUFFER_FRAMES;
	} else if (state === "over" && frameCount - overFrame > 20) {
		resetGame();
	}
}

// The pen draws the first piece that is not finished yet, as fast as it can,
// but never further right than the edge of the screen (plus PEN_OVERSHOOT).
function stepPen() {
	const p = pieces.find((q) => q.f < 1);
	if (!p) return;
	const total = p.la[p.la.length - 1];
	// if the pen has fallen behind the right edge of the screen, it hurries to catch up
	const now = pointAlong(p.a, p.la, p.f * total);
	const behind = p.x0 + now.x - dist < viewW - 80;
	const nf = Math.min(1, p.f + (p.penSpeed * (behind ? PEN_CATCHUP : 1)) / total);
	const tip = pointAlong(p.a, p.la, nf * total);
	if (p.x0 + tip.x - dist <= viewW + PEN_OVERSHOOT) p.f = nf;
}

// One simulation step (1/60 s).
function stepGame() {
	updateParticles();
	stepPen();
	if (state !== "playing") return;

	speed = Math.min(SPEED_MAX, SPEED_START + cleared * SPEED_PER_OBSTACLE);

	if (grounded) coyote = COYOTE_FRAMES;
	else if (coyote > 0) coyote--;
	if (jumpBuffer > 0) {
		jumpBuffer--;
		if (tryJump()) jumpBuffer = 0;
	}

	// up / down
	vy -= GRAVITY;
	h += vy;
	const g = groundAt(dist + PLAYER_X);
	grounded = false;
	if (h <= g && vy <= 0) {
		h = g;
		vy = 0;
		grounded = true;
		jumpsUsed = 0;
	}

	// forward, one pixel at a time so that speed never changes what counts as a wall:
	// small steps are climbed, a wall taller than STEP_TOL ends the run
	let travel = speed;
	while (travel > 0) {
		const d = Math.min(1, travel);
		travel -= d;
		dist += d;
		const gx = groundAt(dist + PLAYER_X);
		if (h < gx - STEP_TOL) {
			die();
			return;
		}
		if (h < gx) {
			h = gx;
			if (vy < 0) vy = 0;
			grounded = vy <= 0;
			if (grounded) jumpsUsed = 0;
		}
	}
	const g2 = groundAt(dist + PLAYER_X);
	if (grounded && h > g2 + 0.5) grounded = false; // ran off an edge

	// score: an obstacle counts once the spark has passed it
	const frontX = dist + PLAYER_X - HALF_W;
	while (obstacleIdx < obstacles.length && obstacles[obstacleIdx] <= frontX) {
		obstacleIdx++;
		cleared++;
	}
	if (!doubleUnlocked && unlockAt !== null && cleared >= unlockAt) {
		doubleUnlocked = true;
		banner = BANNER_FRAMES;
		burst(PLAYER_X, GROUND_Y - h - SPARK_R, 18, 7);
	}
	if (banner > 0) banner--;

	spin += grounded ? 0.12 : 0.22;
	trail.unshift(h);
	if (trail.length > 16) trail.pop();

	generateAhead();
}

function updateParticles() {
	for (const p of particles) {
		p.x += p.vx;
		p.y += p.vy;
		p.life--;
	}
	particles = particles.filter((p) => p.life > 0);
}
