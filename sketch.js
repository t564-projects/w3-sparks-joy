//LINES  WCCC
//a scrolling landscape is drawn with continuous lines. I had initially hoped for several layers in parallax but it is a mess just trying to keep one layer synced correctly.
//also the approach to generating the assets wasn't working so I had to draw these shapes manually- they're not super complicated but it's not trivial to describe them with code!

const NORTH = 1;
const EAST = 2;
const SOUTH = 4;
const WEST = 8;

const directions = [NORTH, EAST, SOUTH, WEST];
const directions_opp = [SOUTH, WEST, NORTH, EAST];

let cursor;

let lastrees = [];

let stracer;
let ttracer;


let assets1;
let assets2;

let assets_wires = [];
let topWires = [];

let wirePairings = new Map();

function preload() {
	assets1 = loadImage("twolineAssets.png");
	assets2 = loadImage("twoline2.png");
}

function setup() {
	createCanvas(windowWidth, windowHeight);
	background(0);
	cursor = createVector(5, 400);

	traceAssets(assets1);
	traceAssets(assets2);

	strokeWeight(4);
	
	init();
	
}

function init(){
	
	stracer = new ScrollingTracer(4);
	stracer.init(5,600);
}

function draw() {
	background(0);
	
	stroke(color('white'));
	noFill();
	if(stracer.update()){
		
	}else{
		init();
	}
	
}

function renderWire(verts, atx, aty) {
	noFill();
	push();
	translate(atx, aty);
	beginShape();
	for (let i = 0; i < verts.length; i++) {
		let v = verts[i];
		vertex(v.x, v.y);
	}
	endShape();
	pop();
}

function traceAssets(inimg) {
	inimg.loadPixels();
	let ends = findWireEnds(inimg, true);

	for (let i = 0; i < ends.length; i++) {
		let ep = ends[i];
		let nuwire = traceWire(inimg, ep.x, ep.y, true);
		assets_wires.push(nuwire);
	}

	for (let i = 0; i < assets_wires.length; i++) {
		let w = assets_wires[i];
		let origin = w[0];
		let pair = wirePairing(ends, origin.x, origin.y);
		if (pair != null) {
			let pairWire = getWireForStart(assets_wires, pair.x, pair.y);
			if (pairWire != null) {
				wirePairings.set(w, pairWire);
				topWires.push(w);
				//wirePairings.set(pairWire, w);
				let endingxw = w[w.length - 1].x;
				let endingpw = pairWire[pairWire.length - 1].x;
				//console.log("ending wire x = "+endingxw+" pair end = "+endingpw);
				let endingyw = w[w.length - 1].y;
				let endingpy = pairWire[pairWire.length - 1].y;
				//console.log("ending wire y = "+endingyw+" pair end y = "+endingpy);
				let maxx = max(endingxw, endingpw);
				let embigenx = maxx + 50;
				w[w.length - 1].x = embigenx;
				pairWire[pairWire.length - 1].x = embigenx;
			}
		}
	}

}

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

function wireTree(baseWidth, treeHeight) {
	let tmid = floor(baseWidth * 0.5);
	let vertices = [];
	let upsideCnt = floor(treeHeight / 5);
	vertices.push(createVector(0, 0));
	vertices.push(createVector(tmid - 1, 0));
	let atx = tmid - 1;
	let aty = 0;
	let bmaxl = tmid - 4;
	let ubmax = bmaxl;
	for (let i = 0; i < upsideCnt; i++) {
		aty -= 3;
		vertices.push(createVector(atx, aty));
		let blen = 3 + floor(random(ubmax - 3));
		atx -= blen;
		vertices.push(createVector(atx, aty));
		aty -= 3;
		vertices.push(createVector(atx, aty));
		atx += blen;
		vertices.push(createVector(atx, aty));
		ubmax = round(map(i, 0, upsideCnt, bmaxl, 3));
	}
	aty -= floor(random(5));
	vertices.push(createVector(atx, aty));
	atx += 3;
	vertices.push(createVector(atx, aty));
	aty += floor(random(5));
	vertices.push(createVector(atx, aty));
	for (let i = 0; i < upsideCnt; i++) {
		let blen = 3 + floor(random(ubmax - 3));
		atx += blen;
		vertices.push(createVector(atx, aty));
		aty += 3;
		vertices.push(createVector(atx, aty));
		atx -= blen;
		vertices.push(createVector(atx, aty));
		aty += 3;
		vertices.push(createVector(atx, aty));
		ubmax = round(map(i, 0, upsideCnt, 3, bmaxl));
	}
	vertices.push(createVector(baseWidth - 1, aty));
	return vertices;
}

function wireTree2(baseWidth, treeHeight) {
	let tmid = floor(baseWidth * 0.5);
	let vertices = [];

	vertices.push(createVector(0, 0));

	let atx = 1
	let aty = 0;
	let bmaxl = 5;
	let ubmax = bmaxl;
	let cnt = 0;

	while (aty > (0 - treeHeight)) {
		cnt++;
		let jmp = 2 + floor(random(3));
		aty -= jmp;
		vertices.push(createVector(atx, aty));
		let blen = 2 + floor(random(ubmax - 2));
		atx += blen;
		vertices.push(createVector(atx, aty));
		jmp = 2 + floor(random(3));
		aty -= jmp;
		vertices.push(createVector(atx, aty));
		blen = 1 + floor(random(ubmax - 1));
		atx += blen;
		vertices.push(createVector(atx, aty));
		ubmax = round(map(aty, 0, -treeHeight, bmaxl, 1));
		let idealx = round(map(aty, 0, -treeHeight, 1, tmid - 1));
		let diffideal = abs(atx - idealx);
		if (diffideal > 4) {
			atx = idealx;
			vertices.push(createVector(atx, aty));
		}
	}
	aty -= floor(random(5));
	vertices.push(createVector(atx, aty));
	atx += 3;
	vertices.push(createVector(atx, aty));
	aty += floor(random(5));
	vertices.push(createVector(atx, aty));

	while (aty < 0) {
		cnt++;
		let jmp = 2 + floor(random(3));
		aty += jmp;
		vertices.push(createVector(atx, aty));
		let blen = 1 + floor(random(ubmax - 1));
		atx += blen;
		vertices.push(createVector(atx, aty));
		jmp = 2 + floor(random(3));
		aty += jmp;
		vertices.push(createVector(atx, aty));
		blen = 2 + floor(random(ubmax - 2));
		atx += blen;
		vertices.push(createVector(atx, aty));
		ubmax = round(map(aty, 0, -treeHeight, bmaxl, 1));
		let idealx = round(map(aty, -treeHeight, 0, tmid - 1, baseWidth - 1));
		let diffideal = abs(atx - idealx);
		if (diffideal > 4) {
			atx = idealx;
			vertices.push(createVector(atx, aty));
		}
	}

	vertices.push(createVector(baseWidth - 1, aty));
	return vertices;
}

function landscaperLines(numobj = 6) {
	let tline1 = [];
	let tline2 = [];
	let tcursor1 = createVector(0, 0);
	let tcursor2 = createVector(0, 2);
	for (let i = 0; i < numobj; i++) {
		//let rasset = assets_wires[floor(random(assets_wires.length))];
		let rasset = topWires[floor(random(topWires.length))];
		let assetPair = wirePairings.get(rasset);
		if (assetPair != null) {
			let za = zeroOffsetWire(rasset);
			let zb = zeroOffsetWire(assetPair);
			let lastpa = za[za.length - 1];
			tcursor1.x += lastpa.x;
			tcursor1.y += lastpa.y;
			offsetWire(za, tcursor1.x, tcursor1.y);
			tline1 = tline1.concat(za);
			let lastpb = zb[zb.length - 1];
			tcursor2.x += lastpb.x;
			tcursor2.y += lastpb.y;
			offsetWire(zb, tcursor2.x, tcursor2.y);
			tline2 = tline2.concat(zb);
		}
	}
	let tlines = [tline1, tline2];
	let endp1x = tline1[tline1.length - 1].x;
	let endp2x = tline2[tline2.length - 1].x;
	//console.log("landscaper ending, x1 = "+endp1x+" x2 = "+endp2x);
	return tlines;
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

function treeline(numt = 6) {
	let tline = [];
	let tcursor = createVector(0, 0);
	for (let i = 0; i < numt; i++) {
		let tree = wireTree(70, 150);
		let lastp = tree[tree.length - 1];
		tcursor.x += lastp.x;
		tcursor.y += lastp.y;
		offsetWire(tree, tcursor.x, tcursor.y);
		tline = tline.concat(tree);
	}
	return tline;
}

function treeline2(numt = 6) {
	let tline = [];
	let tcursor = createVector(0, 0);
	for (let i = 0; i < numt; i++) {
		let tree = wireTree2(70, 150);
		let lastp = tree[tree.length - 1];
		tcursor.x += lastp.x;
		tcursor.y += lastp.y;
		offsetWire(tree, tcursor.x, tcursor.y);
		tline = tline.concat(tree);
	}
	return tline;
}