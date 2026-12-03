let swirlImg;
let pts = [];

const BG = '#D9D9D9';

let palette = [];

const BASE_PALETTE = [
  [79, 147, 226],
  [58, 165, 171],
  [67, 153, 70],
  [240, 197, 60],
  [238, 145, 82],
  [167, 154, 180],
  [197, 205, 214],
  [150, 171, 117],
  [193, 184, 176]
];

const SAT_MULT = 1.56;

const textureCombos = [
  [4, 0, 2],
  [4, 3, 0],
  [6, 5, 4],
  [0, 3, 2],
  [6, 0, 4],
  [3, 2, 1],
  [5, 0, 3],
  [4, 6, 2],
  [0, 6, 3]
];

let sampleStep = 4;
let baseBlock = 4.0;
let focalLength = 460;

const FPS = 60;
const PATTERN_HOLD = 12;

// keep the sped-up motion from before
const SPEED_MULT = 1.69;

// now only ONE full rotation before hold/dissolve
const ROTATION_TURNS = 1;

// same angular speed as before, but half the spin duration
const ROTATE_FRAMES = Math.round((180 * ROTATION_TURNS) / SPEED_MULT);
const RGB_HOLD_FRAMES = Math.round(36 / SPEED_MULT);
const DISSOLVE_FRAMES = Math.round(84 / SPEED_MULT);
const RISE_FRAMES = Math.round(96 / SPEED_MULT);

const TOTAL_FRAMES = ROTATE_FRAMES + RGB_HOLD_FRAMES + DISSOLVE_FRAMES;

function preload() {
  swirlImg = loadImage('swirl.png');
}

function setup() {
  createCanvas(560, 560);
  pixelDensity(1);
  frameRate(FPS);
  rectMode(CENTER);
  noStroke();

  palette = BASE_PALETTE.map(c => boostSaturation(c, SAT_MULT));

  buildPointCloud();
}

function draw() {
  background(BG);
  drawSubtleBackground();

  const loopFrame = frameCount % TOTAL_FRAMES;
  const patternIndex = floor(loopFrame / PATTERN_HOLD);

  let phase = 'rotate';

  if (loopFrame >= ROTATE_FRAMES && loopFrame < ROTATE_FRAMES + RGB_HOLD_FRAMES) {
    phase = 'hold';
  } else if (loopFrame >= ROTATE_FRAMES + RGB_HOLD_FRAMES) {
    phase = 'dissolve';
  }

  let tiltX;
  let spinY;

  if (phase === 'rotate') {
    spinY = map(loopFrame, 0, ROTATE_FRAMES, 0, TWO_PI * ROTATION_TURNS);

    const riseT = constrain(loopFrame / RISE_FRAMES, 0, 1);
    tiltX = lerp(HALF_PI * 0.94, 0, easeOutCubic(riseT));
  } else {
    spinY = TWO_PI * ROTATION_TURNS;
    tiltX = 0;
  }

  push();
  translate(width * 0.5, height * 0.5 + 2);

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];

    let v = rotatePoint3D(p.x, p.y, 0, tiltX, spinY);

    const persp = focalLength / (focalLength + v.z);

    let sx = v.x * persp;
    let sy = v.y * persp;

    const band = floor((sy + height * 0.5) / 16.0);

    sx += (hash(i * 1.93 + band * 9.17 + patternIndex * 2.71) - 0.5) * 1.25;
    sy += (hash(i * 4.31 + band * 6.71 + patternIndex * 1.81) - 0.5) * 0.75;

    let block = baseBlock * persp;
    let alpha = 236;
    let visible = true;

    if (phase === 'rotate') {
      block *= 0.92 + 0.26 * hash(i * 6.13 + patternIndex * 7.77);
      alpha = 228 + 18 * hash(i * 2.83 + patternIndex * 3.21);
    }

    if (phase === 'hold') {
      block *= 1.00 + 0.24 * hash(i * 5.01 + patternIndex * 3.41);
      alpha = 245;
    }

    if (phase === 'dissolve') {
      const t = constrain(
        (loopFrame - ROTATE_FRAMES - RGB_HOLD_FRAMES) / DISSOLVE_FRAMES,
        0,
        1
      );

      const e = easeInQuad(t);

      const keepProb = lerp(1.0, 0.02, e);

      if (hash(i * 9.11 + patternIndex * 5.33 + 77.0) > keepProb) {
        visible = false;
      }

      const ang = TWO_PI * hash(i * 2.73 + 99.0);
      const drift = (8 + 70 * hash(i * 7.19 + 31.0)) * e;

      sx += cos(ang) * drift;
      sy += sin(ang) * drift - 24 * e;

      block *= lerp(1.05, 0.48, e);
      alpha = lerp(238, 8, e);
    }

    if (!visible) continue;

    const tex = sampleSurfaceTexture(p, i, patternIndex, phase);

    fill(tex.main[0], tex.main[1], tex.main[2], alpha);
    rect(sx, sy, block, block);

    if (tex.useSecondary) {
      fill(tex.secondary[0], tex.secondary[1], tex.secondary[2], alpha * 0.78);

      rect(
        sx + tex.offx * block * 0.52,
        sy + tex.offy * block * 0.52,
        block * tex.scale2,
        block * tex.scale2
      );
    }

    if (tex.useTertiary) {
      fill(tex.tertiary[0], tex.tertiary[1], tex.tertiary[2], alpha * 0.50);

      rect(
        sx + tex.offx2 * block * 0.74,
        sy + tex.offy2 * block * 0.74,
        block * tex.scale3,
        block * tex.scale3
      );
    }

    if (hash(i * 8.27 + patternIndex * 4.83) < 0.18 && phase !== 'dissolve') {
      const g1 = palette[0];
      const g2 = palette[4];

      fill(g1[0], g1[1], g1[2], alpha * 0.18);
      rect(sx + 1.2, sy, block * 0.90, block * 0.90);

      fill(g2[0], g2[1], g2[2], alpha * 0.15);
      rect(sx - 1.0, sy + 0.5, block * 0.80, block * 0.80);
    }
  }

  pop();
}

function sampleSurfaceTexture(p, i, patternIndex, phase) {
  const regionSize = 34;
  const microSize = 4;

  const rgx = floor((p.x + 1000) / regionSize);
  const rgy = floor((p.y + 1000) / regionSize);
  const mx = floor((p.x + 3000) / microSize);
  const my = floor((p.y + 3000) / microSize);

  const macroSeed = floor(
    hash(rgx * 17.31 + rgy * 61.17 + patternIndex * 5.11) * textureCombos.length
  );

  const combo = textureCombos[macroSeed];

  const cA = palette[combo[0]];
  const cB = palette[combo[1]];
  const cC = palette[combo[2]];

  const neutral = palette[6];
  const warm = palette[8];

  const patternType = floor(hash(rgx * 11.9 + rgy * 7.3 + patternIndex * 3.1) * 6);
  const orient = floor(hash(rgx * 4.7 + rgy * 13.1 + patternIndex * 2.7) * 4);

  let main = cA;
  let secondary = cB;
  let tertiary = cC;

  if (patternType === 0) {
    let v;

    if (orient === 0) v = (mx + my + patternIndex) % 5;
    else if (orient === 1) v = (mx - my + 1000 + patternIndex) % 5;
    else if (orient === 2) v = (mx + patternIndex) % 5;
    else v = (my + patternIndex) % 5;

    if (v <= 1) main = cA;
    else if (v <= 3) main = cB;
    else main = neutral;

    secondary = cC;
    tertiary = warm;

  } else if (patternType === 1) {
    const v = ((mx * 2 + my + patternIndex) % 6 + 6) % 6;

    if (v <= 1) main = cA;
    else if (v <= 3) main = cB;
    else if (v === 4) main = cC;
    else main = neutral;

    secondary = warm;
    tertiary = cB;

  } else if (patternType === 2) {
    const h = hash(mx * 7.17 + my * 13.03 + patternIndex * 19.1);

    if (h < 0.35) main = cA;
    else if (h < 0.65) main = cB;
    else if (h < 0.86) main = cC;
    else main = neutral;

    secondary = h < 0.5 ? cB : cC;
    tertiary = warm;

  } else if (patternType === 3) {
    const cx = floor(mx / 2);
    const cy = floor(my / 2);
    const h = hash(cx * 5.21 + cy * 9.91 + patternIndex * 3.77);

    if (h < 0.28) main = cA;
    else if (h < 0.55) main = cB;
    else if (h < 0.78) main = cC;
    else main = neutral;

    secondary = cA;
    tertiary = cB;

  } else if (patternType === 4) {
    const wave = sin((p.y + patternIndex * 8.0) * 0.18 + rgx * 0.55);
    const h = hash(mx * 2.17 + my * 5.17 + patternIndex * 7.13);

    if (wave > 0.34) main = cA;
    else if (wave < -0.34) main = cB;
    else main = h < 0.5 ? cC : neutral;

    secondary = h < 0.4 ? warm : cA;
    tertiary = cB;

  } else {
    const v = ((mx + my * 3 + floor(hash(rgx * 2.1 + rgy * 7.2) * 9)) % 7 + 7) % 7;

    if (v <= 1) main = cA;
    else if (v <= 3) main = cB;
    else if (v <= 4) main = cC;
    else if (v === 5) main = neutral;
    else main = warm;

    secondary = cB;
    tertiary = cC;
  }

  if (phase !== 'rotate') {
    const h2 = hash(i * 1.71 + patternIndex * 7.4);

    if (h2 < 0.26) main = palette[4];
    else if (h2 < 0.48) main = palette[0];
    else if (h2 < 0.68) main = palette[3];
    else if (h2 < 0.84) main = palette[2];
    else main = palette[6];

    secondary = h2 < 0.5 ? palette[0] : palette[4];
    tertiary = h2 < 0.5 ? palette[3] : palette[2];
  }

  return {
    main,
    secondary,
    tertiary,
    useSecondary: hash(i * 3.77 + patternIndex * 11.07) < 0.70,
    useTertiary: hash(i * 9.13 + patternIndex * 4.27) < 0.34,
    offx: hash(i * 5.17 + patternIndex * 1.9) - 0.5,
    offy: hash(i * 2.31 + patternIndex * 3.7) - 0.5,
    offx2: hash(i * 7.61 + patternIndex * 8.1) - 0.5,
    offy2: hash(i * 6.43 + patternIndex * 5.4) - 0.5,
    scale2: 0.52 + 0.12 * hash(i * 2.73 + patternIndex * 6.02),
    scale3: 0.24 + 0.12 * hash(i * 8.31 + patternIndex * 3.91)
  };
}

function buildPointCloud() {
  swirlImg.loadPixels();

  sampleStep = max(2, floor(max(swirlImg.width, swirlImg.height) / 220));

  let minX = swirlImg.width;
  let minY = swirlImg.height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < swirlImg.height; y += sampleStep) {
    for (let x = 0; x < swirlImg.width; x += sampleStep) {
      if (cellOccupied(x, y, sampleStep)) {
        minX = min(minX, x);
        minY = min(minY, y);
        maxX = max(maxX, x);
        maxY = max(maxY, y);
      }
    }
  }

  const bw = maxX - minX;
  const bh = maxY - minY;
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  const fit = min(width * 0.64 / max(1, bw), height * 0.64 / max(1, bh));

  baseBlock = max(2.4, sampleStep * fit * 0.88);

  pts = [];

  for (let y = minY; y <= maxY; y += sampleStep) {
    for (let x = minX; x <= maxX; x += sampleStep) {
      if (cellOccupied(x, y, sampleStep)) {
        const px = (x - cx) * fit;
        const py = (y - cy) * fit;

        pts.push({ x: px, y: py });

        if (hash(x * 0.13 + y * 0.19) < 0.58) {
          pts.push({
            x: px + (hash(x * 0.41 + y * 0.29) - 0.5) * baseBlock * 0.48,
            y: py + (hash(x * 0.27 + y * 0.37) - 0.5) * baseBlock * 0.48
          });
        }

        if (hash(x * 0.21 + y * 0.11 + 99) < 0.23) {
          pts.push({
            x: px + (hash(x * 0.17 + y * 0.15) - 0.5) * baseBlock * 0.85,
            y: py + (hash(x * 0.25 + y * 0.09) - 0.5) * baseBlock * 0.85
          });
        }
      }
    }
  }
}

function cellOccupied(x0, y0, step) {
  let lumSum = 0;
  let alphaSum = 0;
  let n = 0;

  const x1 = min(x0 + step, swirlImg.width);
  const y1 = min(y0 + step, swirlImg.height);

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = 4 * (y * swirlImg.width + x);

      const r = swirlImg.pixels[idx + 0];
      const g = swirlImg.pixels[idx + 1];
      const b = swirlImg.pixels[idx + 2];
      const a = swirlImg.pixels[idx + 3];

      lumSum += (r + g + b) / 3;
      alphaSum += a;
      n++;
    }
  }

  const avgLum = lumSum / max(1, n);
  const avgA = alphaSum / max(1, n);

  return (avgA > 18 && avgLum > 10) || avgLum > 18;
}

function drawSubtleBackground() {
  noStroke();

  for (let y = 0; y < height; y += 4) {
    const a = 3 + 1.5 * sin(frameCount * 0.02 + y * 0.03);
    fill(255, 255, 255, a * 0.18);
    rect(width * 0.5, y, width, 1);
  }

  for (let i = 0; i < 75; i++) {
    const x = (i * 73.21 + frameCount * 0.07) % width;
    const y = (i * 41.93 + frameCount * 0.05) % height;

    fill(0, 0, 0, 7);
    rect(x, y, 1, 1);
  }
}

function rotatePoint3D(x, y, z, ax, ay) {
  const cx1 = cos(ax);
  const sx1 = sin(ax);

  let y1 = y * cx1 - z * sx1;
  let z1 = y * sx1 + z * cx1;

  const cy = cos(ay);
  const sy = sin(ay);

  let x2 = x * cy + z1 * sy;
  let z2 = -x * sy + z1 * cy;

  return { x: x2, y: y1, z: z2 };
}

function boostSaturation(col, amt) {
  const r = col[0];
  const g = col[1];
  const b = col[2];

  const avg = (r + g + b) / 3;

  return [
    constrain(avg + (r - avg) * amt, 0, 255),
    constrain(avg + (g - avg) * amt, 0, 255),
    constrain(avg + (b - avg) * amt, 0, 255)
  ];
}

function easeOutCubic(t) {
  return 1 - pow(1 - t, 3);
}

function easeInQuad(t) {
  return t * t;
}

function hash(n) {
  return fract(sin(n * 12.9898) * 43758.5453123);
}

function fract(v) {
  return v - floor(v);
}
