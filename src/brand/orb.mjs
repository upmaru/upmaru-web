// The Upmaru orb. One drawing feeds the logo files, the site and the app icons.
// Geometry sits in a 229 unit box. A pose is [x, y, rotation, length] for each eye.
export const POSES = {
  rest: [[-21.5, -5, 45, 97], [21.5, -5, -45, 97]],
  awake: [[-28, 0, 0, 68], [28, 0, 0, 68]],
  look: [[-6, -12, 0, 64], [44, -11, 0, 54]],
  think: [[-26, -20, 0, 37], [26, -20, 0, 37]],
  ask: [[-28, -4, 0, 86], [28, -4, 0, 86]],
};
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

/**
 * @typedef {object} OrbOptions
 * @property {"rest" | "awake" | "look" | "think" | "ask"} [pose]
 * @property {boolean} [flat] The small mark, without glass.
 * @property {number} [halo] Glow strength around the ball, 0 to 1.
 * @property {boolean} [live] Adds class names for animating the eyes.
 */

/**
 * Everything inside the 229 box: defs first, then the drawing.
 * @param {string} id
 * @param {OrbOptions} [options]
 */
export function orbParts(id, { pose = "awake", flat = false, halo = 0.5, live = false } = {}) {
  const [left, right] = POSES[pose];
  const eye = ([x, y, rot, len], fill, side) =>
    `<rect${live ? ` class="orb-eye orb-${side}"` : ""} x="${-EYE / 2}" y="${-len / 2}" width="${EYE}" height="${len}" rx="${EYE / 2}" fill="url(#${id}${fill})" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  const eyes = () => eye(right, "r", "right") + eye(left, "l", "left");
  const defs =
    across(`${id}a`, RING.a) + across(`${id}b`, RING.b) + down(`${id}l`, RING.l) + down(`${id}r`, RING.r) +
    (flat ? "" :
      blur(`${id}f2`, 2.6) + blur(`${id}f6`, 6) + blur(`${id}f12`, 12) + blur(`${id}f18`, 18) +
      `<radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="98" cy="74" r="150"><stop offset="0" stop-color="#2c3f78"/><stop offset=".42" stop-color="#121a38"/><stop offset="1" stop-color="#050812"/></radialGradient>` +
      `<linearGradient id="${id}h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".36"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>` +
      `<linearGradient id="${id}g" x1="1" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>` +
      `<clipPath id="${id}c"><circle ${C} r="113"/></clipPath>`);
  const shell = flat
    ? `<circle ${C} r="114" fill="#0c1226"/>${halves(id, 106, 17, "round")}`
    : (halo ? `<g class="orb-halo" opacity="${halo}" filter="url(#${id}f18)">${halves(id, 106, 18)}</g>` : "") +
      `<g clip-path="url(#${id}c)"><circle ${C} r="114" fill="url(#${id}w)"/>` +
      `<g class="orb-light"><g filter="url(#${id}f18)" opacity=".95">${halves(id, 112, 46)}</g><g filter="url(#${id}f6)">${halves(id, 114, 12)}</g></g>` +
      // Gloss: a faint dome reflection, a crisp light on the shoulder and a soft return along the lower edge.
      `<path d="M22 100C22 50 63 12 114.5 12S207 50 207 100C190 76 154 66 114.5 66S39 76 22 100Z" fill="url(#${id}h)"/>` +
      `<path d="M28 101A88 88 0 0 1 90 30C98 27 103 35 96 39A94 94 0 0 0 43 102C40 111 27 110 28 101Z" fill="url(#${id}g)"/>` +
      `<ellipse cx="117" cy="27.5" rx="8.5" ry="5" transform="rotate(3 117 27.5)" fill="#fff" opacity=".95"/>` +
      `<path d="M134 211A99 99 0 0 0 200 163Q201 157 196 161A110 110 0 0 1 134 207Q129 210 134 211Z" fill="#fff" opacity=".5" filter="url(#${id}f2)"/></g>`;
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
