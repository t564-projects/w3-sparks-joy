class Tracer {
	constructor(inx, iny, inscalar) {
		this.x = inx;
		this.y = iny;
		this.scalar = inscalar;
		if (this.x % this.scalar != 0) {
			let gx = floor(this.x / this.scalar);
			this.x = gx * this.scalar;
		}
		if (this.y % this.scalar != 0) {
			let gy = floor(this.y / this.scalar);
			this.y = gy * this.scalar;
		}

		this.traceWire = null;
		this.tracingIdx = 0;
		this.path = [];
		this.maxPath = 150;
		this.nextTargetX = this.x;
		this.nextTargetY = this.y;
		this.velocity = this.scalar;
		this.underliner = null;
		this.isUnderliner = false;
		
	}

	setTrace(inwire) {
		this.traceWire = this.convertVerticesToOffsets(inwire);
		this.tracingIdx = 0;
		this.traceLen = this.totalDistance();
	}

	tracingProgress(){
		return (this.tracingIdx / this.traceWire.length);
	}

	finishTrace(){
		let ov = this.velocity;
		this.velocity = 1000;
		let rv = this.update();
		if (rv < 0){
			this.velocity = ov;
			return true;
		}
		return false;
	}

	totalDistance(){
		let totald = 0;
		for (let i = 0; i < this.traceWire.length; i++){
			let offf = this.traceWire[i];
			totald += offf.x;
			totald += offf.y;
		}
		return totald;
	}

	convertVerticesToOffsets(verts){
		let offsets = [];
		for (let i = 1; i < verts.length; i++){
			let v = verts[i];
			let lv = verts[i - 1];
			let offx = v.x - lv.x;
			let offy = v.y - lv.y;
			offsets.push(createVector(offx, offy));
		}
		return offsets;
	}

	updateSegment(traveldist) {
		let dx = this.nextTargetX - this.x;
		let dy = this.nextTargetY - this.y;
		let unusedTravel = 0;
		if (dx == 0 && dy == 0) {
			return 0; //reached target
		}
		if (dx != 0) {
			if (dx > 0) {
				if (dx < traveldist) {
					this.x += dx;
					unusedTravel = traveldist - dx;
				} else {
					this.x += traveldist;
				}
			} else {
				if (abs(dx) < traveldist) {
					this.x -= (abs(dx));
					unusedTravel = traveldist - abs(dx);
				} else {
					this.x -= traveldist;
				}

			}
		} else {
			if (dy > 0) {
				if (dy < traveldist) {
					this.y += dy;
					unusedTravel = traveldist - dy;
				} else {
					this.y += traveldist;
				}

			} else {
				if (abs(dy) < traveldist) {
					this.y -= (abs(dy));
					unusedTravel = traveldist - abs(dy);
				} else {
					this.y -= traveldist;
				}

			}
		}
		if (unusedTravel > 0) {
			return unusedTravel;
		}
		return -1;
	}

	updateTarget() {
		if (this.tracingIdx < this.traceWire.length) {
			let nextOffset = this.traceWire[this.tracingIdx];
			this.nextTargetX += (nextOffset.x * this.scalar);
			this.nextTargetY += (nextOffset.y * this.scalar);
			this.tracingIdx++;
			return 1;
		} else {
			return -1;
		}
	}

	pushPath() {
		this.path.push({
			x: this.x,
			y: this.y
		});
		if (this.path.length > this.maxPath) {
			this.path.shift();
		}
	}
	update() {

		if (this.traceWire != null) {
			let keepOn = true;
			let tdist = this.velocity;
			while (keepOn) {
				let segup = this.updateSegment(tdist);
				this.pushPath();
				if (segup >= 0) {
					let tupdate = this.updateTarget();
					if (tupdate < 0) {
						keepOn = false;
						return -1;
					} else {
						keepOn = true;
						if (segup > 0) {
							tdist = segup;
						} else {
							keepOn = false;
						}
					}
				} else {
					keepOn = false;
				}
			}
			
			
		} else {
			return -1;
		}
		return 1;
	}
	
	renderPath() {
		beginShape();
		for (let i = 0; i < this.path.length; i++) {
			let p = this.path[i];
			vertex(p.x, p.y);
		}
		endShape();
	}
	
	
	
}