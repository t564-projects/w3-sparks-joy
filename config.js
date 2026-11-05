// Game settings. Everything you might want to tweak lives here.

// The game is drawn on a fixed 960x540 canvas that is scaled to fit the window,
// so it plays the same on every screen size.
const LOGICAL_W = 960;
const LOGICAL_H = 540;
const GROUND_Y = 410; // y of the ground line
const SCALE = 3; // screen pixels per pixel of the hand-drawn PNGs
const STROKE_W = 4;

// The line draws itself, like in the original sketch: a pen scribbles the landscape ahead
// of the spark (fast, independent of the scroll), and the oldest part of the line fades
// away on the left.
const PEN_MAX_X = 700; // the pen never draws further right than this on screen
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
