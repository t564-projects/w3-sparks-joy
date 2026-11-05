// Turns the traced PNG lines into game pieces and sorts them by how high they are.
// The pieces stay "unknown": nothing is labelled by hand, each one is measured at load.

let pieceLibrary = [];
let singlePool = [];
let doublePool = [];
let jumpStats = { single: 0, double: 0 };

// How high a single jump and a double jump (second press at the top of the first) reach.
function measureJumps() {
	let h = 0;
	let vy = JUMP_V;
	let apex1 = 0;
	for (;;) {
		vy -= GRAVITY;
		h += vy;
		apex1 = Math.max(apex1, h);
		if (vy <= 0) break;
	}
	vy = JUMP_V;
	let apex2 = apex1;
	for (;;) {
		vy -= GRAVITY;
		h += vy;
		apex2 = Math.max(apex2, h);
		if (vy <= 0) break;
	}
	return { single: apex1, double: apex2 };
}

// Find every pair of lines (top line + the line 2px under it) in one image.
function tracePairs(img) {
	img.loadPixels();
	const ends = findWireEnds(img, true);
	const wires = ends.map((ep) => traceWire(img, ep.x, ep.y, true));
	const pairs = [];
	for (const w of wires) {
		const origin = w[0];
		const pairEnd = wirePairing(ends, origin.x, origin.y);
		if (pairEnd == null) continue;
		const pw = getWireForStart(wires, pairEnd.x, pairEnd.y);
		if (pw == null) continue;
		// extend the flat ground at the end so there is room to land
		const endX = Math.max(w[w.length - 1].x, pw[pw.length - 1].x) + 50;
		w[w.length - 1].x = endX;
		pw[pw.length - 1].x = endX;
		pairs.push([w, pw]);
	}
	return pairs;
}

// Vertices relative to the piece start, in screen pixels. y is down, 0 = ground line.
function toLocal(wire, yOffsetUnits) {
	const z = zeroOffsetWire(wire);
	// the traced lines can end a pixel or two off the ground; put the end back on it
	z[z.length - 1].y = 0;
	if (z.length > 1 && Math.abs(z[z.length - 2].y) <= 8) z[z.length - 2].y = 0;
	return z.map((v) => ({ x: v.x * SCALE, y: (v.y + yOffsetUnits) * SCALE }));
}

// height[x] = how high the piece is at column x (0 = flat ground)
function buildHeights(lines, width) {
	const H = new Float32Array(width + 1);
	for (const line of lines) {
		for (let i = 1; i < line.length; i++) {
			const p = line[i - 1];
			const q = line[i];
			const x0 = Math.floor(Math.min(p.x, q.x));
			const x1 = Math.ceil(Math.max(p.x, q.x));
			for (let x = x0; x <= x1 && x <= width; x++) {
				let y;
				if (p.x === q.x) {
					y = Math.min(p.y, q.y);
				} else {
					const t = (x - p.x) / (q.x - p.x);
					y = p.y + (q.y - p.y) * Math.min(1, Math.max(0, t));
				}
				H[x] = Math.max(H[x], -y);
			}
		}
	}
	return H;
}

// Each separate bump or block in the piece is one "obstacle" for the score.
function findObstacles(H) {
	const RAISED = 8; // taller than this counts as an obstacle
	const MERGE = 14; // gaps narrower than this are bridged by the spark anyway
	const runs = [];
	let start = -1;
	for (let x = 0; x < H.length; x++) {
		if (H[x] > RAISED) {
			if (start < 0) start = x;
		} else if (start >= 0) {
			runs.push({ start, end: x });
			start = -1;
		}
	}
	if (start >= 0) runs.push({ start, end: H.length });
	const merged = [];
	for (const r of runs) {
		const last = merged[merged.length - 1];
		if (last && r.start - last.end <= MERGE) last.end = r.end;
		else merged.push({ start: r.start, end: r.end });
	}
	return merged;
}

// Running length along a line, so the pen can draw it part way.
function cumLengths(verts) {
	const cum = [0];
	for (let i = 1; i < verts.length; i++) {
		cum.push(cum[i - 1] + Math.hypot(verts[i].x - verts[i - 1].x, verts[i].y - verts[i - 1].y));
	}
	return cum;
}

// The point at a given distance along a line.
function pointAlong(verts, cum, d) {
	for (let i = 1; i < verts.length; i++) {
		if (cum[i] >= d) {
			const t = cum[i] === cum[i - 1] ? 1 : (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
			return {
				x: verts[i - 1].x + (verts[i].x - verts[i - 1].x) * t,
				y: verts[i - 1].y + (verts[i].y - verts[i - 1].y) * t,
			};
		}
	}
	return verts[verts.length - 1];
}

function makePiece(wa, wb) {
	const a = toLocal(wa, 0);
	const b = toLocal(wb, 2);
	const w = Math.ceil(a[a.length - 1].x);
	const H = buildHeights([a, b], w);
	let hmax = 0;
	for (const v of H) hmax = Math.max(hmax, v);
	return { a, b, la: cumLengths(a), lb: cumLengths(b), w, H, hmax, obstacles: findObstacles(H) };
}

function buildPieceLibrary(images) {
	pieceLibrary = [];
	for (const img of images) {
		for (const [wa, wb] of tracePairs(img)) {
			pieceLibrary.push(makePiece(wa, wb));
		}
	}
	jumpStats = measureJumps();
	const singleMax = jumpStats.single * SINGLE_MAX_FRAC;
	const doubleMin = jumpStats.single * DOUBLE_MIN_FRAC;
	const doubleMax = jumpStats.double * DOUBLE_MAX_FRAC;
	singlePool = pieceLibrary.filter((p) => p.obstacles.length > 0 && p.hmax <= singleMax);
	doublePool = pieceLibrary.filter((p) => p.hmax >= doubleMin && p.hmax <= doubleMax);
}
