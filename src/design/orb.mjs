// The Upmaru orb. One drawing feeds the logo files, the site and the app icons.
// Geometry sits in a 229 unit box. A pose is [x, y, rotation, length, width] for each eye.
// Open eyes are ovals that lean outward. Without a width the eye is a pill, which only the folded chevron uses.
export const POSES = {
  rest: [[-21.5, -5, 45, 97], [21.5, -5, -45, 97]],
  awake: [[-36, 0, -14, 62, 42], [36, 0, 14, 62, 42]],
  look: [[-12, -12, -10, 62, 42], [47, -11, 12, 54, 33]],
  think: [[-34, -20, 0, 40, 40], [34, -20, 0, 40, 40]],
  ask: [[-39, -4, -12, 80, 52], [39, -4, 12, 80, 52]],
};
// The flat mark is awake with larger eyes set further apart, so they stay two shapes at 16px.
export const MARK = [[-41, 0, -14, 72, 46], [41, 0, 14, 72, 46]];
export const EYE = 36.8;
export const RING = {
  a: [[0, "#4e84ff"], [0.54, "#24bcff"], [1, "#00f0ff"]],
  b: [[0, "#5d66c0"], [0.2, "#8468d0"], [0.41, "#a76ae0"], [0.67, "#ce6cf0"], [1, "#ef6fff"]],
  l: [[0, "#8ff8ff"], [0.5, "#35beff"], [1, "#4e84ff"]],
  r: [[0, "#ffc2ff"], [0.5, "#dc7bf7"], [1, "#a06de0"]],
};
const C = 'cx="114.5" cy="114.5"';
const stops = (list) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
const across = (id, list) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="229" y1="0" y2="0">${stops(list)}</linearGradient>`;
const down = (id, list) => `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${stops(list)}</linearGradient>`;
const blur = (id, d) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
const halves = (id, r, w, cap = "butt") =>
  `<path d="M${114.5 - r} 114.5a${r} ${r} 0 0 1 ${2 * r} 0" stroke="url(#${id}a)" stroke-width="${w}" fill="none"/>` +
  `<path d="M${114.5 - r} 114.5a${r} ${r} 0 0 0 ${2 * r} 0" stroke="url(#${id}b)" stroke-width="${w}" fill="none" stroke-linecap="${cap}"/>`;

// A grid of dots wrapped around a smaller ball inside the glass. Dots shrink toward its edge, and fade
// there and behind the eyes. Each band is one path of round caps, which keeps the SVG small.
const DOTS = { radius: 92, gap: 11, opacity: 0.36 };
// [distance from the center up to, dot size, strength]
const BANDS = [[0.3, 2.5, 0.5], [0.48, 2.4, 0.7], [0.68, 2.1, 1], [0.82, 1.7, 0.9], [0.91, 1.3, 0.55], [0.97, 0.9, 0.25]];
const dots = (id) => {
  const paths = BANDS.map(() => "");
  const { radius, gap } = DOTS;
  // Half steps keep a line of dots from running down the middle of the face.
  for (let i = -11.5; i < 12; i++)
    for (let j = -11.5; j < 12; j++) {
      const angle = (Math.hypot(i, j) * gap) / radius;
      const out = Math.sin(angle);
      const band = angle < Math.PI / 2 ? BANDS.findIndex(([limit]) => out <= limit) : -1;
      if (band < 0) continue;
      const at = (n) => +(114.5 + (n * gap * out) / angle).toFixed(1);
      paths[band] += `M${at(i)} ${at(j)}h.01`;
    }
  return `<g fill="none" stroke="url(#${id}d)" stroke-linecap="round" opacity="${DOTS.opacity}">` +
    paths.map((d, i) => `<path d="${d}" stroke-width="${BANDS[i][1]}" opacity="${BANDS[i][2]}"/>`).join("") + "</g>";
};

/**
 * @typedef {object} OrbOptions
 * @property {"rest" | "awake" | "look" | "think" | "ask"} [pose] Awake unless set.
 * @property {boolean} [flat] The small mark, without glass.
 * @property {number} [halo] Glow strength around the ball, 0 to 1.
 * @property {boolean} [live] Adds class names for animating the eyes.
 */

/**
 * Everything inside the 229 box: defs first, then the drawing.
 * @param {string} id
 * @param {OrbOptions} [options]
 */
export function orbParts(id, { pose, flat = false, halo = 0.5, live = false } = {}) {
  const [left, right] = pose ? POSES[pose] : flat ? MARK : POSES.awake;
  const eye = ([x, y, rot, len, oval], fill, side, width = oval ?? EYE) =>
    `<rect${live ? ` class="orb-eye orb-${side}"` : ""} x="${-width / 2}" y="${-len / 2}" width="${width}" height="${len}" rx="${width / 2}"${oval ? ` ry="${len / 2}"` : ""} fill="url(#${id}${fill})" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  const eyes = () => eye(right, "r", "right") + eye(left, "l", "left");
  const defs =
    across(`${id}a`, RING.a) + across(`${id}b`, RING.b) + down(`${id}l`, RING.l) + down(`${id}r`, RING.r) +
    (flat ? "" :
      blur(`${id}f6`, 6) + blur(`${id}f18`, 18) +
      // The eye glow covers the whole ball, so it is not cut off when the eyes close.
      `<filter id="${id}f12" filterUnits="userSpaceOnUse" x="-114.5" y="-114.5" width="229" height="229"><feGaussianBlur stdDeviation="12"/></filter>` +
      `<radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="98" cy="74" r="150"><stop offset="0" stop-color="#2c3f78"/><stop offset=".42" stop-color="#121a38"/><stop offset="1" stop-color="#050812"/></radialGradient>` +
      `<linearGradient id="${id}h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".36"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>` +
      `<linearGradient id="${id}d" gradientUnits="userSpaceOnUse" x1="80" x2="150" y1="22" y2="207"><stop offset="0" stop-color="#8fd8ff" stop-opacity=".5"/><stop offset=".5" stop-color="#a9b4ff"/><stop offset="1" stop-color="#f0a8ff"/></linearGradient>` +
      `<clipPath id="${id}c"><circle ${C} r="113"/></clipPath>`);
  const shell = flat
    ? `<circle ${C} r="114" fill="#0c1226"/>${halves(id, 106, 17, "round")}`
    : (halo ? `<g class="orb-halo" opacity="${halo}" filter="url(#${id}f18)">${halves(id, 106, 18)}</g>` : "") +
      `<g clip-path="url(#${id}c)"><circle ${C} r="114" fill="url(#${id}w)"/>` +
      `<g class="orb-light"><g filter="url(#${id}f18)" opacity=".95">${halves(id, 112, 46)}</g><g filter="url(#${id}f6)">${halves(id, 114, 12)}</g></g>` +
      dots(id) +
      // A faint dome reflection makes the ball read as glass.
      `<path d="M22 100C22 50 63 12 114.5 12S207 50 207 100C190 76 154 66 114.5 66S39 76 22 100Z" fill="url(#${id}h)"/></g>`;
  const glow = flat ? "" : `<g opacity=".7" filter="url(#${id}f12)">${eyes()}</g>`;
  return { defs, body: `${shell}<g transform="translate(114.5 114.5)"><g class="orb-gaze">${glow}${eyes()}</g></g>` };
}

/**
 * A complete SVG. Pass label="" when the name is written beside it.
 * @param {string} id
 * @param {OrbOptions & { size?: number, label?: string, className?: string }} [options]
 */
export function orbSvg(id, { size, label = "", className = "", ...options } = {}) {
  const { defs, body } = orbParts(id, options);
  const box = options.flat ? "0 0 229 229" : "-34 -34 297 297";
  const dims = size ? ` width="${size}" height="${size}"` : "";
  const name = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const cls = className ? ` class="${className}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${dims}${cls}${name}><defs>${defs}</defs>${body}</svg>`;
}
