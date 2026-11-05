class ScrollingTracer {
	constructor(dscalar = 4, intype = "LANDSCAPE") {
		this.dscalar = dscalar;
		this.tracer = null;
		this.underliner = null;
		this.pathOffsetX = 0;
		this.type = intype;
		this.finishFrames = 15;
		this.offsync = 0;
	}

	init(sx = 5, sy = 400) {
		if (this.type == "LANDSCAPE") {
			let llllines = landscaperLines(2);
			this.tracer = new Tracer(sx, sy, this.dscalar);
			this.tracer.setTrace(llllines[0]);
			this.tracer.maxPath = 600;
			this.tracer.velocity = (this.tracer.traceLen / this.finishFrames);
			this.underliner = new Tracer(sx, sy + (2 * this.dscalar), this.dscalar);
			this.underliner.setTrace(llllines[1]);
			this.underliner.maxPath = 600;
			this.underliner.velocity = (this.underliner.traceLen / this.finishFrames);
			this.tracer.underliner = this.underliner;
			this.underliner.isUnderliner = true;
		} else if (this.type == "TREES") {
			let treeln = treeline(6);
			this.tracer = new Tracer(sx, sy, this.dscalar);
			this.tracer.setTrace(treeln);
			this.tracer.maxPath = 600;
			this.tracer.velocity = (this.tracer.traceLen / this.finishFrames);
		}
	}

	update() {
		if (this.type == "LANDSCAPE") {
			let rv = this.tracer.update();
			if (rv < 0) {
				//finished current trace

				let uprog = this.underliner.tracingProgress();
				//console.log("underliner progress = "+uprog);
				if (uprog < 1) {
					if (this.underliner.finishTrace()) {

					}
				}
				let nllln = landscaperLines(2);

				let nextrace_asset = nllln[0];
				this.tracer.setTrace(nextrace_asset);

				let pair = nllln[1];

				this.underliner.setTrace(pair);
				//console.log("tracer x = "+tracer.x+" underliner x = "+tracer.underliner.x);
				this.tracer.velocity = (this.tracer.traceLen / this.finishFrames);
				this.underliner.velocity = (this.underliner.traceLen / this.finishFrames);

				//console.log("on new, 1 = "+this.tracer.x+" u = "+this.underliner.x);
				//let maxx = max(this.underliner.x, this.tracer.x);

				let outsync = abs(this.underliner.x - this.tracer.x)
				if (outsync > 0){
					this.offsync++;
					if (this.offsync > 2){
						//cant get it to Sync juSt reSet it!
						return false;
					}
				}else{
					this.offsync = 0;
				}
				//force the lineS back together
				this.underliner.x = this.tracer.x;
				this.underliner.y = this.tracer.y + 2;
			}

			if (this.tracer.x + this.pathOffsetX > 900) {
				this.pathOffsetX -= 6;
			}
			if (this.tracer.x + this.pathOffsetX > 700) {
				this.pathOffsetX -= 4;
			}
			if (this.tracer.x + this.pathOffsetX > 500) {
				this.pathOffsetX--;
			}
			push();
			translate(this.pathOffsetX, 0);

			this.tracer.renderPath();
			let rv2 = this.underliner.update();
			if (rv2 < 0) {
				//finished trace
			}
			this.underliner.renderPath();
			pop();
		}else if (this.type == "TREES"){
			let rv = this.tracer.update();
			if (rv < 0) {
				let treeln = treeline(6);
				this.tracer.setTrace(treeln);
				this.tracer.velocity = (this.tracer.traceLen / this.finishFrames);
			}
			
			if (this.tracer.x + this.pathOffsetX > 900) {
				this.pathOffsetX -= 4;
			}
			if (this.tracer.x + this.pathOffsetX > 700) {
				this.pathOffsetX -= 2;
			}
			if (this.tracer.x + this.pathOffsetX > 500) {
				this.pathOffsetX--;
			}
			push();
			translate(this.pathOffsetX, 0);

			this.tracer.renderPath();
			pop();
		}
		return true;
	}
}