import type { StoneShape } from "./graves";

export type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export const ink = {
  outline: "#0d0b1f",
  night: "#14122a",
  dusk: "#1f1c47",
  far: "#211f4a",
  near: "#1a183a",
  moon: "#b9b8dc",
  moonShade: "#8583bd",
  moonDeep: "#6b69a0",
  stoneLight: "#a3a2c4",
  stone: "#7f7da6",
  stoneDark: "#5b5985",
  earth: "#2b2138",
  earthDark: "#1f182b",
  grass: "#3d5638",
  grassLight: "#5d7d3b",
  moss: "#7a9a3f",
  lamp: "#ff8127",
  lampLight: "#ffd27a",
  wood: "#5a3b2e",
  skin: "#c68f68",
};

/** Same seed, same cemetery: nothing should shuffle between renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const dot = (ctx: CanvasRenderingContext2D, colour: string, x: number, y: number, w = 1, h = 1) => {
  ctx.fillStyle = colour;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};

type Inside = (x: number, y: number) => boolean;

/** Room above the stone for the "I'm not dead" bell and its bracket. */
const BELL_HEIGHT = 18;

function insideStone(shape: StoneShape, w: number, h: number): Inside {
  const cx = (w - 1) / 2;
  const box = (x: number, y: number) => x >= 0 && x < w && y >= 0 && y < h;
  switch (shape) {
    case "round": {
      const r = w / 2;
      return (x, y) => box(x, y) && (y >= r || (x - cx) ** 2 + (y - r) ** 2 <= r * r);
    }
    case "obelisk":
      return (x, y) => {
        if (!box(x, y)) return false;
        if (y > h - 7) return true;
        const cap = 12;
        const half = y < cap ? 3 + (y / cap) * (w / 2 - 9) : w / 2 - 6 + (y / h) * 3;
        return Math.abs(x - cx) <= half;
      };
    case "turd": {
      const tiers = [
        { y: h * 0.8, rx: w * 0.5, ry: h * 0.21 },
        { y: h * 0.54, rx: w * 0.41, ry: h * 0.2 },
        { y: h * 0.31, rx: w * 0.27, ry: h * 0.17 },
      ];
      return (x, y) =>
        box(x, y) &&
        (tiers.some((t) => ((x - cx) / t.rx) ** 2 + ((y - t.y) / t.ry) ** 2 <= 1) ||
          (y < h * 0.24 && Math.abs(x - cx - (h * 0.2 - y) * 0.35) <= 1 + y * 0.32));
    }
    case "trophy": {
      const bowl = h * 0.42;
      return (x, y) => {
        if (!box(x, y)) return false;
        const off = Math.abs(x - cx);
        if (y >= h * 0.5) return y < h * 0.56 ? off <= w * 0.36 : true;
        if (y >= bowl) return off <= 4;
        const cup = off <= w * 0.3 * Math.sqrt(Math.max(0, 1 - (y / bowl) ** 3));
        const handle = Math.hypot((off - w * 0.29) / (w * 0.15), (y - h * 0.13) / (h * 0.1));
        return cup || (handle <= 1 && handle >= 0.55);
      };
    }
    case "tomb":
      return (x, y) => {
        if (!box(x, y)) return false;
        if (y < 14) return Math.abs(x - cx) <= (y / 14) * (w / 2);
        if (y < 19 || y > h - 6) return true;
        return x >= 4 && x < w - 4;
      };
    case "bell": {
      const slab = insideStone("slab", w, h - BELL_HEIGHT);
      return (x, y) => slab(x, y - BELL_HEIGHT);
    }
    default:
      return (x, y) => box(x, y) && !(y < 3 && (x < 3 - y || x >= w - 3 + y));
  }
}

export const stone =
  (shape: StoneShape, moss: number, seed: number): Paint =>
  (ctx, w, h) => {
    if (shape === "open") return openGrave(ctx, w, h);
    const rnd = seeded(seed);
    const inside = insideStone(shape, w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1);
        const lit = !inside(x - 3, y) || !inside(x, y - 3);
        const shaded = !inside(x + 5, y);
        const speck = rnd();
        let colour = shaded ? ink.stoneDark : lit ? ink.stoneLight : ink.stone;
        if (!edge && speck > 0.965) colour = ink.stoneDark;
        const fromBottom = (h - y) / h;
        if (speck < moss * (fromBottom < 0.25 ? 0.5 : lit ? 0.4 : 0.035)) colour = speck < moss * 0.02 ? ink.grassLight : ink.moss;
        dot(ctx, edge ? ink.outline : colour, x, y);
      }
    }
    if (shape === "bell") bell(ctx, w);
    if (shape === "turd") {
      for (const at of [0.42, 0.66]) {
        for (let x = w * 0.2; x < w * 0.8; x++) {
          const y = h * at + Math.sin((x / w) * Math.PI) * 4;
          if (inside(x, y)) dot(ctx, ink.stoneDark, x, y);
        }
      }
    }
    if (moss > 0.3) crack(ctx, inside, w * 0.89, h * 0.74, h * 0.24, rnd);
  };

function bell(ctx: CanvasRenderingContext2D, w: number) {
  const x = w / 2 - 5;
  dot(ctx, ink.stoneDark, x - 8, 1, 2, BELL_HEIGHT);
  dot(ctx, ink.stoneDark, x - 8, 1, 14, 2);
  dot(ctx, ink.stoneDark, x + 3, 3, 4, 2);
  dot(ctx, ink.outline, x + 1, 5, 8, 8);
  dot(ctx, ink.outline, x - 1, 11, 12, 3);
  dot(ctx, ink.lamp, x + 2, 6, 6, 6);
  dot(ctx, ink.lampLight, x + 2, 6, 2, 6);
  dot(ctx, ink.lamp, x, 12, 10, 1);
  dot(ctx, ink.outline, x + 4, 14, 2, 2);
  // The string runs down inside the stone, to whoever's holding it.
  dot(ctx, ink.moon, x + 12, 13, 1, 7);
  dot(ctx, ink.moon, x + 9, 13, 3, 1);
}

function crack(ctx: CanvasRenderingContext2D, inside: Inside, x: number, y: number, length: number, rnd: () => number) {
  let cx = x;
  for (let i = 0; i < length; i++) {
    if (inside(cx, y + i)) dot(ctx, ink.outline, cx, y + i);
    cx += Math.round(rnd() * 2 - 1.15);
  }
}

function openGrave(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const board = { x: 4, w: 48, h: 26 };
  dot(ctx, ink.outline, board.x + 21, 0, 6, h - 8);
  dot(ctx, ink.wood, board.x + 22, 0, 4, h - 8);
  dot(ctx, ink.outline, board.x, 3, board.w, board.h);
  dot(ctx, ink.wood, board.x + 1, 4, board.w - 2, board.h - 2);
  dot(ctx, "#7a5340", board.x + 1, 4, board.w - 2, 2);
  dot(ctx, ink.outline, 0, h - 9, w - 14, 9);
  dot(ctx, "#050410", 2, h - 7, w - 18, 7);
  for (let i = 0; i < 9; i++) dot(ctx, i < 3 ? "#4a3a5c" : ink.earth, w - 18 + Math.abs(4 - i), h - 9 + i, 18 - Math.abs(4 - i) * 2, 1);
  // The spade, left where I dropped it.
  dot(ctx, ink.wood, w - 9, h - 36, 2, 26);
  dot(ctx, ink.wood, w - 12, h - 37, 8, 2);
  dot(ctx, ink.stoneLight, w - 11, h - 14, 6, 7);
}

export const signpost: Paint = (ctx, w, h) => {
  dot(ctx, ink.outline, w / 2 - 3, 4, 6, h);
  dot(ctx, ink.wood, w / 2 - 2, 5, 4, h);
  dot(ctx, ink.outline, 0, 8, w, 20);
  dot(ctx, ink.wood, 1, 9, w - 2, 18);
  dot(ctx, "#7a5340", 1, 9, w - 2, 2);
};

export const gate: Paint = (ctx, w, h) => {
  const pillar = (x: number) => {
    dot(ctx, ink.outline, x, 24, 18, h - 24);
    dot(ctx, ink.stone, x + 1, 25, 16, h - 25);
    dot(ctx, ink.stoneLight, x + 1, 25, 3, h - 25);
    dot(ctx, ink.stoneDark, x + 13, 25, 4, h - 25);
    for (let y = 36; y < h; y += 11) dot(ctx, ink.stoneDark, x + 1, y, 16, 1);
    dot(ctx, ink.outline, x - 2, 20, 22, 5);
    dot(ctx, ink.stoneLight, x - 1, 21, 20, 3);
    dot(ctx, ink.outline, x + 5, 11, 8, 9);
    dot(ctx, ink.lampLight, x + 6, 12, 6, 7);
    dot(ctx, ink.lamp, x + 6, 16, 6, 3);
  };
  for (let x = 16; x < w - 16; x++) {
    const t = (x - 16) / (w - 32);
    const y = 26 - Math.sin(t * Math.PI) * 20;
    dot(ctx, ink.outline, x, y, 1, 3);
    if (x % 8 === 0) dot(ctx, ink.outline, x, y - 5, 1, 5);
  }
  pillar(2);
  pillar(w - 20);
  // Left open. Nothing in here is trying to get out.
  for (const x of [22, 27, 32]) dot(ctx, ink.outline, x, 40 + (x - 22) / 2, 2, h - 40);
  for (const x of [w - 24, w - 29, w - 34]) dot(ctx, ink.outline, x, 45 - (x - (w - 34)) / 2, 2, h - 40);
  for (const y of [52, h - 12]) {
    dot(ctx, ink.outline, 20, y, 14, 2);
    dot(ctx, ink.outline, w - 34, y, 14, 2);
  }
};

export const chapelArt: Paint = (ctx, w, h) => {
  const wall = { x: 26, y: 58, w: w - 30 };
  dot(ctx, ink.outline, wall.x, wall.y, wall.w, h - wall.y);
  dot(ctx, ink.stoneDark, wall.x + 1, wall.y, wall.w - 2, h - wall.y);
  const rnd = seeded(77);
  for (let i = 0; i < 90; i++) dot(ctx, ink.stone, wall.x + 2 + rnd() * (wall.w - 8), wall.y + 3 + rnd() * (h - wall.y - 5), 3, 1);
  for (let i = 0; i < 24; i++) {
    dot(ctx, ink.outline, wall.x - 4 + i, wall.y - i, wall.w + 8 - i * 2, 1);
    dot(ctx, i % 4 === 0 ? ink.night : "#38346b", wall.x - 3 + i, wall.y - i, wall.w + 6 - i * 2, 1);
  }
  dot(ctx, ink.outline, 4, 34, 28, h - 34);
  dot(ctx, ink.stone, 5, 35, 26, h - 35);
  dot(ctx, ink.stoneLight, 5, 35, 3, h - 35);
  dot(ctx, ink.stoneDark, 26, 35, 5, h - 35);
  for (let i = 0; i < 24; i++) dot(ctx, ink.outline, 18 - (i * 17) / 24, 10 + i, Math.max(1, (i * 34) / 24), 1);
  dot(ctx, ink.moon, 17, 0, 2, 12);
  dot(ctx, ink.moon, 12, 4, 12, 1);
  dot(ctx, ink.moon, 22, 3, 1, 3);
  dot(ctx, ink.moon, 12, 3, 2, 3);
  const lit = (x: number, y: number, ww: number, hh: number) => {
    dot(ctx, ink.outline, x - 1, y - 1, ww + 2, hh + 2);
    dot(ctx, ink.lamp, x, y, ww, hh);
    dot(ctx, ink.lampLight, x + 1, y + 2, ww - 2, hh - 4);
    dot(ctx, ink.outline, x + Math.floor(ww / 2), y, 1, hh);
    dot(ctx, ink.outline, x, y + Math.floor(hh / 2), ww, 1);
  };
  lit(13, 48, 9, 15);
  lit(46, 72, 13, 22);
  lit(94, 72, 13, 22);
  dot(ctx, ink.outline, 66, 80, 22, h - 80);
  dot(ctx, ink.lampLight, 68, 82, 18, h - 82);
  dot(ctx, ink.wood, 68, 82, 7, h - 82);
};

export const walker =
  (step: 0 | 1): Paint =>
  (ctx) => {
    dot(ctx, ink.outline, 6, 0, 9, 9);
    dot(ctx, "#2a1d1a", 7, 1, 7, 3);
    dot(ctx, ink.skin, 7, 4, 7, 4);
    dot(ctx, ink.outline, 12, 5, 1, 1);
    dot(ctx, "#2a1d1a", 9, 7, 5, 1);
    // A chore jacket, naturally.
    dot(ctx, ink.outline, 4, 9, 13, 12);
    dot(ctx, "#3f6ea8", 5, 10, 11, 10);
    dot(ctx, "#5a8bc7", 5, 10, 2, 10);
    dot(ctx, "#2f5482", 11, 15, 4, 3);
    dot(ctx, ink.outline, 16, 11, 7, 4);
    dot(ctx, "#3f6ea8", 15, 12, 6, 2);
    dot(ctx, ink.skin, 21, 12, 1, 2);
    dot(ctx, ink.outline, 21, 15, 5, 1);
    dot(ctx, ink.lamp, 21, 16, 5, 5);
    dot(ctx, ink.lampLight, 22, 17, 3, 3);
    dot(ctx, ink.outline, 21, 21, 5, 1);
    const legs = step === 0 ? [6, 11] : [3, 14];
    legs.forEach((x, i) => {
      dot(ctx, ink.outline, i === 0 ? 5 : 10, 20, 5, 4);
      dot(ctx, "#b7a383", i === 0 ? 6 : 11, 20, 3, 4);
      dot(ctx, "#b7a383", x, 23, 3, 5);
      dot(ctx, "#6d3f28", x, 28, 5, 2);
    });
  };

export const moon: Paint = (ctx, w) => {
  const r = w / 2;
  for (let y = 0; y < w; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot(x - r + 0.5, y - r + 0.5);
      if (d > r) continue;
      const shade = Math.hypot(x - r * 0.72, y - r * 0.68);
      dot(ctx, shade > r * 1.12 ? ink.moonDeep : shade > r * 0.95 ? ink.moonShade : ink.moon, x, y);
    }
  }
  for (const [x, y, s] of [[0.3, 0.32, 5], [0.55, 0.24, 3], [0.42, 0.62, 7], [0.68, 0.5, 4]] as const) {
    dot(ctx, ink.moonShade, x * w, y * w, s, s - 1);
    dot(ctx, ink.moonShade, x * w - 1, y * w + 1, s + 2, s - 3);
  }
};

export const stars: Paint = (ctx, w, h) => {
  const rnd = seeded(8851);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    dot(ctx, rnd() > 0.7 ? ink.moon : ink.moonDeep, x, y);
    if (rnd() > 0.93) {
      dot(ctx, ink.moonShade, x - 1, y, 3, 1);
      dot(ctx, ink.moonShade, x, y - 1, 1, 3);
    }
  }
};

/** One row of the cemetery grid: empty air, then turf for the stones to stand on. */
export const turf: Paint = (ctx, w, h) => {
  const rnd = seeded(6);
  dot(ctx, ink.earth, 0, h - 12, w, 12);
  for (let x = 0; x < w; x++) {
    const blade = Math.floor(rnd() * 4);
    dot(ctx, ink.grass, x, h - 13 - blade, 1, 5 + blade);
    if (rnd() > 0.6) dot(ctx, ink.grassLight, x, h - 13 - blade, 1, 2);
  }
  for (let i = 0; i < 14; i++) dot(ctx, ink.earthDark, rnd() * (w - 5), h - 7 + rnd() * 6, 4, 1);
};

/** The deleted ones. Nobody remembers their names, including me. */
export const unmarked: Paint = (ctx, w, h) => {
  const rnd = seeded(404);
  turf(ctx, w, h);
  for (let x = 3; x < w - 9; x += 12) {
    const tall = 7 + Math.floor(rnd() * 5);
    const y = h - 12 - tall;
    dot(ctx, ink.outline, x, y, 8, tall + 1);
    dot(ctx, ink.stoneDark, x + 1, y + 1, 6, tall);
    dot(ctx, ink.stone, x + 1, y + 1, 1, tall);
  }
};

/** Every wave completes a whole number of cycles, so the tile repeats without a seam. */
export const hills =
  (colour: string, seed: number, rise: number, trees: number): Paint =>
  (ctx, w, h) => {
    const top = (x: number) => {
      const t = (x / w) * Math.PI * 2;
      return h - rise * (0.62 + 0.24 * Math.sin(t * 2 + seed) + 0.14 * Math.sin(t * 5 + seed * 2));
    };
    for (let x = 0; x < w; x++) dot(ctx, colour, x, top(x), 1, h);
    const rnd = seeded(seed * 97);
    for (let i = 0; i < trees; i++) {
      const x = 24 + rnd() * (w - 48);
      branch(ctx, colour, x, top(x) + 2, -Math.PI / 2, 12 + rnd() * 8, 3, rnd);
    }
  };

function branch(
  ctx: CanvasRenderingContext2D,
  colour: string,
  x: number,
  y: number,
  angle: number,
  length: number,
  thick: number,
  rnd: () => number,
) {
  if (length < 3) return;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  for (let i = 0; i < length; i++) dot(ctx, colour, x + dx * i, y + dy * i, thick, 1);
  for (const side of [-1, 1]) {
    branch(ctx, colour, x + dx * length, y + dy * length, angle + side * (0.35 + rnd() * 0.45), length * (0.6 + rnd() * 0.12), Math.max(1, thick - 1), rnd);
  }
}

export const tree =
  (seed: number): Paint =>
  (ctx, w, h) =>
    branch(ctx, ink.outline, w / 2, h, -Math.PI / 2 + 0.08, h * 0.3, 5, seeded(seed));

export const fence: Paint = (ctx, w, h) => {
  for (let x = 2; x < w; x += 8) {
    dot(ctx, ink.outline, x, 3, 2, h);
    dot(ctx, ink.outline, x - 1, 4, 4, 1);
    dot(ctx, ink.outline, x, 0, 1, 3);
  }
  dot(ctx, ink.outline, 0, 8, w, 2);
  dot(ctx, ink.outline, 0, h - 6, w, 2);
};

export const ground: Paint = (ctx, w, h) => {
  const rnd = seeded(40);
  dot(ctx, ink.earth, 0, 4, w, h);
  for (let x = 0; x < w; x++) {
    // The grass gets longer the further back nobody has been.
    const wild = x / w;
    const blade = Math.floor(rnd() * (2 + wild * 6));
    dot(ctx, ink.grass, x, 6 - blade, 1, 6 + blade);
    if (rnd() > 0.6) dot(ctx, ink.grassLight, x, 6 - blade, 1, 2);
    if (rnd() > 0.5) dot(ctx, ink.grass, x, 12, 1, 1 + rnd() * 3);
  }
  for (let i = 0; i < w * 0.5; i++) dot(ctx, ink.earthDark, rnd() * w, 17 + rnd() * (h - 17), 2 + rnd() * 4, 1);
  for (let i = 0; i < w * 0.05; i++) {
    const x = rnd() * w;
    const y = 20 + rnd() * (h - 22);
    dot(ctx, ink.stoneDark, x, y, 4, 2);
    dot(ctx, ink.stone, x, y, 3, 1);
  }
};
