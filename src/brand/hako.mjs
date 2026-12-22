// The hako mark: an open box (箱, hako) with one glowing orb inside, the one process it runs.
// The rim takes the Upmaru ring colors, cyan above and orchid below. Geometry sits in a 229 unit box.
import { RING } from "../design/orb.mjs";

const c = 114.5;
const R = 100;
const h = R * 0.866;
const T = [c, c - R], UR = [c + h, c - R / 2], LR = [c + h, c + R / 2];
const B = [c, c + R], LL = [c - h, c + R / 2], UL = [c - h, c - R / 2], O = [c, c];
const path = (points) => "M" + points.map((p) => p.map((v) => +v.toFixed(1)).join(" ")).join("L");
const stops = (list) => list.map(([o, color]) => `<stop offset="${o}" stop-color="${color}"/>`).join("");

/** Gradients for a glowing orb: a bright core that falls off to blue at the edge. */
export const ORB = (id) =>
  `<radialGradient id="${id}o" cx=".4" cy=".36" r=".66"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#b8f7ff"/><stop offset=".55" stop-color="#35beff"/><stop offset="1" stop-color="#3a5fe0"/></radialGradient>` +
  `<radialGradient id="${id}h"><stop offset="0" stop-color="#5fe3ff" stop-opacity=".85"/><stop offset=".45" stop-color="#24bcff" stop-opacity=".35"/><stop offset="1" stop-color="#24bcff" stop-opacity="0"/></radialGradient>`;

/** A glowing orb of radius r at (x, y), with its halo. */
export const orb = (id, x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="url(#${id}h)"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}o)"/>` +
  `<ellipse cx="${x - r * 0.3}" cy="${y - r * 0.42}" rx="${r * 0.34}" ry="${r * 0.2}" fill="#fff" opacity=".55"/>`;

/**
 * Everything inside the 229 box: defs first, then the drawing.
 * @param {string} id Prefix for gradient ids, unique on the page.
 */
export function hakoParts(id) {
  const defs =
    `<linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="0" x2="229" y1="0" y2="0">${stops(RING.a)}</linearGradient>` +
    `<linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" x2="229" y1="0" y2="0">${stops(RING.b)}</linearGradient>` +
    ORB(id) +
    `<radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="${c}" cy="${c - 30}" r="78"><stop offset="0" stop-color="#5fe3ff" stop-opacity=".7"/><stop offset=".55" stop-color="#24bcff" stop-opacity=".18"/><stop offset="1" stop-color="#24bcff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${id}w" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${c - R / 2}" y2="${c + 46}"><stop offset="0" stop-color="#5fe3ff" stop-opacity=".34"/><stop offset="1" stop-color="#5fe3ff" stop-opacity="0"/></linearGradient>` +
    `<filter id="${id}f" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>` +
    // The orb shows only above the front rim, so it sits inside the box.
    `<clipPath id="${id}c"><path d="${path([UL, [UL[0], 0], [UR[0], 0], UR, O])}Z"/></clipPath>`;
  const left = [c - h, c];
  const right = [c + h, c];
  const body =
    `<path d="${path([T, UR, LR, B, LL, UL])}Z" fill="#0c1226"/>` +
    `<path d="${path([T, UR, O, UL])}Z" fill="#050812"/>` +
    `<path d="${path([T, UR, O, UL])}Z" fill="url(#${id}g)"/>` +
    `<path d="${path([UL, O, B, LL])}Z" fill="#141d3d"/>` +
    // The front walls catch the light from the opening.
    `<path d="${path([UL, O, UR, LR, B, LL])}Z" fill="url(#${id}w)"/>` +
    `<g clip-path="url(#${id}c)">${orb(id, c, c - 34, 38)}</g>` +
    `<path d="${path([UL, O, UR])}" stroke="#4a6fb8" stroke-width="4" fill="none" stroke-linejoin="round"/>` +
    // Light spills over the rim and out of the opening.
    `<ellipse cx="${c}" cy="${c - 40}" rx="58" ry="36" fill="#38d4ff" opacity=".42" filter="url(#${id}f)"/>` +
    `<path d="${path([left, UL, T, UR, right])}" stroke="url(#${id}a)" stroke-width="15" fill="none" stroke-linejoin="round"/>` +
    `<path d="${path([left, LL, B, LR, right])}" stroke="url(#${id}b)" stroke-width="15" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  return { defs, body };
}

/** A whole SVG of the mark. */
export function hakoSvg(id, { size, label = "hako" } = {}) {
  const { defs, body } = hakoParts(id);
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 229 229"${dims} role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;
}

// An image pulled apart into its layers, drawn in the same isometric frame as the home page scenes.
const IC = 0.866, IS = 0.46;
const iso = (x, y, z = 0) => [+((x - y) * IC).toFixed(1), +((x + y) * IS - z).toFixed(1)];
const v = (name) => `var(--scene-${name})`;
const PLAIN = [v("top"), v("left"), v("right"), v("edge")];
const CORE = [v("core-top"), v("core-left"), v("core-right"), v("core-edge")];
const face = (points, fill, edge) =>
  `<path d="${path(points)}Z" fill="${fill}" stroke="${edge}" stroke-width=".9" stroke-linejoin="round"/>`;

function slab(a, z, height, [top, left, right, edge] = PLAIN, x = 0, y = 0) {
  const [x0, x1, y0, y1] = [x - a, x + a, y - a, y + a];
  return (
    face([iso(x0, y1, z), iso(x1, y1, z), iso(x1, y1, z + height), iso(x0, y1, z + height)], left, edge) +
    face([iso(x1, y0, z), iso(x1, y1, z), iso(x1, y1, z + height), iso(x1, y0, z + height)], right, edge) +
    face([iso(x0, y0, z + height), iso(x1, y0, z + height), iso(x1, y1, z + height), iso(x0, y1, z + height)], top, edge)
  );
}

/** Layer heights, from the bottom. The page lines its labels up with these. */
export const LAYERS = [0, 100, 200, 300];
/** Half the width of the glass box that holds the app. */
export const GLASS = 72;

/**
 * The image, pulled apart: runtime base, /bin/hako, extra libraries, then your app in a glass box.
 * @param {string} id
 */
export function hakoImage(id) {
  const a = 104, t = 14;
  const [base, launcher, libs, app] = LAYERS;
  // Dashed corners join each layer to the one above it.
  const guides = (from, to) => [[-a, -a], [a, -a], [a, a], [-a, a]]
    .map(([x, y]) => `<path d="M${iso(x, y, from).join(" ")}L${iso(x, y, to).join(" ")}" stroke="${v("edge")}" stroke-width="1.2" stroke-dasharray="2 5" fill="none"/>`)
    .join("");
  const led = (z) => `<path d="M${iso(-a + 18, a, z).join(" ")}L${iso(-a + 58, a, z).join(" ")}" stroke="${v("led")}" stroke-width="3" stroke-linecap="round"/>`;
  // Three libraries sit on their layer like small blocks.
  const blocks = [[-50, -40], [10, -46], [-46, 22]].map(([x, y]) => slab(18, libs + t, 20, PLAIN, x, y)).join("");
  // The app layer is glass, with the one process glowing inside it.
  const g = GLASS, h = 64, z = app;
  const pane = (points, opacity) =>
    `<path d="${path(points)}Z" fill="${v("glass")}" fill-opacity="${opacity}" stroke="color-mix(in srgb, ${v("glass")} 80%, ${v("edge")})" stroke-width="1.4" stroke-linejoin="round"/>`;
  const [px, py] = iso(0, 0, z);
  const glass =
    pane([iso(-g, -g, z), iso(g, -g, z), iso(g, g, z), iso(-g, g, z)], 0.14) +
    orb(id, px, py - 30, 26) +
    pane([iso(-g, g, z), iso(g, g, z), iso(g, g, z + h), iso(-g, g, z + h)], 0.1) +
    pane([iso(g, -g, z), iso(g, g, z), iso(g, g, z + h), iso(g, -g, z + h)], 0.18) +
    pane([iso(-g, -g, z + h), iso(g, -g, z + h), iso(g, g, z + h), iso(-g, g, z + h)], 0.07);
  const shadow = `<ellipse class="scene-shadow" cx="12" cy="${(2 * a * IS) / 2 + 26}" rx="${a * 1.75}" ry="${a * 0.62}" filter="url(#${id}blur)"/>`;
  const defs =
    `<filter id="${id}blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>` +
    ORB(id);
  const body =
    shadow +
    slab(a, base, t) + guides(base + t, launcher) +
    slab(a, launcher, t, CORE) + led(launcher + t / 2) + guides(launcher + t, libs) +
    slab(a, libs, t) + blocks +
    glass;
  return { defs, body };
}
