# w3-sparks-joy

**linescape run** is an endless runner made by remixing [linescape game](https://openprocessing.org/@lfares/3054716) on OpenProcessing. The line landscape, still drawn live by a pen, is now the course: run as a little spark and jump over the trees and towers, built with [p5.js](https://p5js.org/).

This project is part of the EDU T564A class, Week 3: build something that sparks joy by remixing projects from the OpenProcessing community.

## How to play

- **Jump:** SPACE, UP, W, click or tap.
- **Score:** every obstacle you clear counts. Your best score is saved in the browser.
- **Double jump:** the first 10 obstacles only need a single jump. After the 10th, double jump unlocks (a message shows at the top). Press jump again in mid-air to jump a second time, and taller obstacles start to appear.
- **Restart:** press R or SPACE, or click the Restart button.
- The game gets a little faster as you go.

## Run it

1. In this folder, start a local server: `python3 -m http.server`
2. Open <http://localhost:8000>

A server is needed because the sketch loads images, which browsers block from `file://`.

## Two versions

- **Local version** (the files in this folder): the full game, run with the server above. Edit this one.
- **OpenProcessing version** (`openprocessing/sketch.js`): the same game as a single file to paste into an OpenProcessing sketch. It is generated from the local files, so never edit it by hand: change the local files and run `python3 make-openprocessing.py`. It skips the piece check (OpenProcessing stops long loops) and uses the list of pieces the check already dropped, and it has no build label.

To publish on OpenProcessing: open your sketch, set p5.js to 1.11.x, keep the two PNGs in the sketch files, and replace the code with the contents of `openprocessing/sketch.js` (one tab named `sketch.js`; delete the other tabs).

## How it works

The line draws itself, like in the original sketch: a pen scribbles each tree and tower into place ahead of the spark (fast, on its own pace, not tied to the scroll), and the oldest part of the line fades away on the left.

The landscape pieces are still the hand-drawn shapes from the original sketch, picked at random. When the game loads, it measures how tall each piece is and sorts them using the jump height: short pieces can be cleared with one jump, taller ones need a double jump. Nothing is labelled by hand. It then plays every piece in the background with many different jump timings and drops the ones that are too hard to beat (about a third of a second at load).

[PROMPT-LOG.md](PROMPT-LOG.md) records the prompts used to build it.

## Files

- `index.html` loads p5 and the scripts
- `config.js` has the settings (jump, speed, when double jump unlocks)
- `trace.js` reads the PNGs and turns the lines into shapes (from the original sketch)
- `pieces.js` measures the pieces and sorts them into single and double jump pieces
- `check.js` plays every piece in the background and drops the ones that are too hard
- `game.js` has the rules: jumping, collisions, score, terrain
- `render.js` draws everything
- `sketch.js` connects it all to p5
- `make-openprocessing.py` builds `openprocessing/sketch.js` from the files above
- `twolineAssets.png` and `twoline2.png` are the hand-drawn shapes
