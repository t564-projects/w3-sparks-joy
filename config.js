// Game settings. Everything you might want to tweak lives here.

// The game is 540 units tall and at least 960 wide. It is scaled to fit the window and
// uses the full width (wider windows just see further ahead), so it plays the same everywhere.
const LOGICAL_W = 960; // minimum width
const LOGICAL_H = 540;
const GROUND_Y = 410; // y of the ground line
const SCALE = 3; // screen pixels per pixel of the hand-drawn PNGs
const STROKE_W = 4;

// The line draws itself, like in the original sketch: a pen scribbles the landscape ahead
// of the spark (fast, independent of the scroll), and the oldest part of the line fades
// away on the left.
const PEN_OVERSHOOT = 30; // the pen draws out to just past the right edge of the screen
const PEN_FLAT_SPEED = 14; // pen speed on flat ground, in pixels per frame
const PEN_SHAPE_FRAMES = 45; // a tree or tower is scribbled in about this many frames
const LEFT_FADE = 170; // width of the fade on the left edge

// Spark (the player)
const PLAYER_X = 200; // fixed x on screen
const SPARK_R = 13; // drawn radius
const HALF_W = 9; // half width of the hitbox (a bit smaller than the drawing)
const STEP_TOL = 8; // ledges lower than this are walked up, higher ones are walls

// Physics (units per frame at 60 frames per second)
const GRAVITY = 0.8;
const JUMP_V = 13.9;
const COYOTE_FRAMES = 5; // can still jump this long after running off a ledge
const BUFFER_FRAMES = 7; // a jump pressed this early before landing still counts

// Speed
const SPEED_START = 5.5;
const SPEED_MAX = 8.5;
const SPEED_PER_OBSTACLE = 0.07;

// Progression
const SINGLE_ONLY_COUNT = 10; // obstacles cleared before double jump unlocks
const UNLOCK_GAP = 800; // flat ground after the 10th obstacle, to read the message
const START_GAP = 1100; // flat ground at the start
const BANNER_FRAMES = 240; // how long the "double jump unlocked" message shows

// How tall a piece may be, relative to what the jump can reach.
// Pieces between "single" and "double" are left out so the two kinds are clearly different.
const SINGLE_MAX_FRAC = 0.8; // single-jump pieces: at most 80% of a single jump's height
const DOUBLE_MIN_FRAC = 1.15; // double-jump pieces: taller than a single jump can reach
const DOUBLE_MAX_FRAC = 0.8; // ...but at most 80% of a double jump's height

// Every piece is tested at load by playing it with many different jump timings. A piece is only
// used if it can be beaten comfortably, at both the starting speed and the top speed.
const MIN_SINGLE_WINDOW = 12; // single-jump pieces: frames in which pressing jump still clears it
const MIN_DOUBLE_PAIRS = 250; // double-jump pieces: working (first press, second press) timings
