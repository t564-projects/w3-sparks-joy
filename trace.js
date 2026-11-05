// Tracing helpers from the original "linescape game" sketch (unchanged).
// They read the hand-drawn PNGs and turn each white line into a list of vertices.

const NORTH = 1;
const EAST = 2;
const SOUTH = 4;
const WEST = 8;

const directions = [NORTH, EAST, SOUTH, WEST];
const directions_opp = [SOUTH, WEST, NORTH, EAST];

function traceWire(inImg, startx, starty, onlyInflections = true) {
	let verts = [];
	let pxls = [];
	let atx = startx;
	let aty = starty;
	let lastx = atx;
	let lasty = aty;
	let dir = directionsSame(inImg, startx, starty, false);
	let foundEnd = false;
	let iter = 0;
	let dx = 0;
	let dy = 0;
	if (dir == NORTH) {
		dy = -1;
	} else if (dir == SOUTH) {
		dy = 1;
	} else if (dir == EAST) {
		dx = 1;
	} else if (dir == WEST) {
		dx = -1;
	}
	verts.push({
		x: startx,
		y: starty
	});
	let srcW = inImg.width;
	pxls.push(starty * srcW + startx);

	while (!foundEnd && iter < 5000) {
		iter++;
		atx += dx;
		aty += dy;
		let pxldir = directionsSame(inImg, atx, aty, false);
		let oppdir = directions_opp[directions.indexOf(dir)];
		pxldir -= oppdir;
		//pixels on wire would have two directions out, we can subtract the direction we came from to get direction continuing forwatd
		if (directions.indexOf(pxldir) >= 0) { //make sure result is a valid direction
			if (pxldir == dir) {
				//same direction, vertex unnecessary
				if (!onlyInflections) {
					verts.push({
						x: atx,
						y: aty
					});
				}
			} else {
				//new direction, record vertices
				verts.push({
					x: lastx,
					y: lasty
				});
				verts.push({
					x: atx,
					y: aty
				});

			}
			dir = pxldir;
			dx = 0;
			dy = 0;
			if (dir == NORTH) {
				dy = -1;
			} else if (dir == SOUTH) {
				dy = 1;
			} else if (dir == EAST) {
				dx = 1;
			} else if (dir == WEST) {
				dx = -1;
			}
		} else {
			//is it end?
			let dcount = directionsSame(inImg, atx, aty, true);
			if (dcount == 1) {
				//end of wire
				foundEnd = true;
			} else {
				//bad move
				foundEnd = true;
			}
		}
		pxls.push(aty * srcW + atx);
		lastx = atx;
		lasty = aty;
	}
	return verts;
}

function findWireEnds(inImg, onlyRight = false) {
	let endpoints = [];
	for (let p = 0; p < inImg.height; p++) {
		for (let i = 0; i < inImg.width; i++) {
			let pxl = inImg.get(i, p);
			if (alpha(pxl) > 0) {
				let dSame = directionsSame(inImg, i, p, true);
				if (dSame == 1) {
					if (onlyRight) {
						let ddir = directionsSame(inImg, i, p, false);
						if (ddir == EAST) {
							endpoints.push({
								x: i,
								y: p
							});
						}
					} else {
						endpoints.push({
							x: i,
							y: p
						});
					}

				}
			}
		}
	}
	return endpoints;
}

function wirePairing(ends, wsx, wsy) {
	//wires that are tightly coupled in parallel path together
	//origins are always same x and y, y + 2
	for (let i = 0; i < ends.length; i++) {
		let e = ends[i];
		if (e.x == wsx) {
			if (e.y == (wsy + 2)) {
				return e;

			}
		}
	}
	return null;
}

function getWireForStart(wireSet, ex, ey) {
	for (let i = 0; i < wireSet.length; i++) {
		let w = wireSet[i];
		let firstVertex = w[0];
		if (firstVertex.x == ex) {
			if (firstVertex.y == ey) {
				return w;
			}
		}
	}
	return null;
}

function colorSame(colA, colB) {
	//source is black and white so checking red is enough
	if (red(colA) == red(colB)) {
		return true;
	}
	return false;
}

function directionsSame(inImg, px, py, getCount = false) {
	let qcol = inImg.get(px, py);
	let sum = 0;
	if (px > 0) {
		let colW = inImg.get(px - 1, py);
		if (colorSame(qcol, colW)) {
			if (getCount) {
				sum++;
			} else {
				sum += WEST;
			}

		}
	}
	if (px < inImg.width - 1) {
		let colE = inImg.get(px + 1, py);
		if (colorSame(qcol, colE)) {
			if (getCount) {
				sum++;
			} else {
				sum += EAST;
			}
		}
	}
	if (py > 0) {
		let colN = inImg.get(px, py - 1);
		if (colorSame(qcol, colN)) {
			if (getCount) {
				sum++;
			} else {
				sum += NORTH;
			}
		}
	}
	if (py < inImg.height - 1) {
		let colS = inImg.get(px, py + 1);
		if (colorSame(qcol, colS)) {
			if (getCount) {
				sum++;
			} else {
				sum += SOUTH;
			}
		}
	}
	return sum;
}

function zeroOffsetWire(wire) {
	let outwire = [];
	let startx = wire[0].x;
	let starty = wire[0].y;
	for (let i = 0; i < wire.length; i++) {
		let p = wire[i];
		let zerop = {
			x: p.x - startx,
			y: p.y - starty
		};
		outwire.push(zerop);
	}
	return outwire;
}

function offsetWire(wire, offx = 0, offy = 0) {
	for (let i = 0; i < wire.length; i++) {
		let p = wire[i];
		p.x += offx;
		p.y += offy;
	}
}
