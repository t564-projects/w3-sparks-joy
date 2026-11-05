# w3-sparks-joy

A remix of [linescape game](https://openprocessing.org/@lfares/3054716) on OpenProcessing: a scrolling landscape drawn with one continuous white line, built with [p5.js](https://p5js.org/).

This project is part of the EDU T564A class, Week 3: build something that sparks joy by remixing projects from the OpenProcessing community.

## Run it

1. In this folder, start a local server: `python3 -m http.server`
2. Open <http://localhost:8000>

A server is needed because the sketch loads images, which browsers block from `file://`.

## Files

- `index.html` loads p5 and the scripts
- `sketch.js` is the main sketch
- `Tracer.js` and `ScrollingTracer.js` draw and scroll the line
- `twolineAssets.png` and `twoline2.png` are the shapes the line follows
