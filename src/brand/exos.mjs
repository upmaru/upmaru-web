// The ExOS mark: a round shell whose four plates guard one glowing orb, the machine.
// The light between the plates draws an X, and it is the only way in. The rim takes the Upmaru ring colors, cyan above and orchid below.
// Geometry sits in a 229 unit box.
import { RING } from "../design/orb.mjs";
import { box, container, CORE, face, ground, laptop, line, makeKit, memoryStack, n, P, path, PLAIN, rack, tile, v, workflow } from "./scene.mjs";

const c = 114.5;
/** The radius of the shell and of the opening, and half the gap between plates. */
const SHELL = 98, OPEN = 42, GAP = 5.5;
const stops = (list) => list.map(([o, color, a]) => `<stop offset="${o}" stop-color="${color}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("");

/** Points along part of a circle. Angles are in radians, clockwise from the right. */
const arc = (r, from, to, count = 16) =>
  Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count).map((t) => [r * Math.cos(t), r * Math.sin(t)]);

/** One plate, turned a quarter at a time from the top. The gaps between plates keep the same width. */
function plate(shell, open, gap, quarter) {
  const middle = ((quarter - 1) * Math.PI) / 2;
  const outer = Math.PI / 4 - gap / shell, inner = Math.PI / 4 - gap / open;
  return [...arc(shell, middle - outer, middle + outer), ...arc(open, middle + inner, middle - inner)];
}

/** Gradients for the orb: a bright core that falls off to blue at the edge. */
const ORB = (id) =>
  `<radialGradient id="${id}o" cx=".4" cy=".36" r=".66">${stops([[0, "#ffffff"], [0.22, "#b8f7ff"], [0.55, "#35beff"], [1, "#3a5fe0"]])}</radialGradient>` +
  `<radialGradient id="${id}h">${stops([[0, "#5fe3ff", 0.85], [0.45, "#24bcff", 0.35], [1, "#24bcff", 0]])}</radialGradient>`;
const orb = (id, x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${n(r * 1.8)}" fill="url(#${id}h)"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}o)"/>` +
  `<ellipse cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.42)}" rx="${n(r * 0.34)}" ry="${n(r * 0.2)}" fill="#fff" opacity=".55"/>`;

/**
 * Everything inside the 229 box: defs first, then the drawing.
 * @param {string} id Prefix for gradient ids, unique on the page.
 */
export function exosParts(id) {
  const at = (points) => points.map(([x, y]) => [n(c + x), n(c + y)]);
  const across = (name, list) => `<linearGradient id="${id}${name}" gradientUnits="userSpaceOnUse" x1="0" x2="229" y1="0" y2="0">${stops(list)}</linearGradient>`;
  const glow = (name, r, list) => `<radialGradient id="${id}${name}" gradientUnits="userSpaceOnUse" cx="${c}" cy="${c}" r="${r}">${stops(list)}</radialGradient>`;
  const defs =
    across("a", RING.a) + across("b", RING.b) + ORB(id) +
    glow("x", 112, [[0, "#ffffff"], [0.36, "#b8f7ff"], [0.62, "#35beff"], [1, "#2a5bd8"]]) +
    glow("p", 92, [[0.3, "#5fe3ff", 0.75], [0.55, "#24bcff", 0.25], [1, "#24bcff", 0]]) +
    `<filter id="${id}f" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>`;
  // Each plate is lit from above, then catches the light from the opening.
  const plates = ["#2b3c82", "#111a3c", "#0b1128", "#18224c"].map((fill, i) => {
    const d = `M${path(at(plate(SHELL, OPEN, GAP, i)))}Z`;
    return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${id}p)"/>`;
  }).join("");
  const body =
    `<circle cx="${c}" cy="${c}" r="${SHELL}" fill="url(#${id}x)"/>` + plates +
    `<circle cx="${c}" cy="${c}" r="${OPEN}" fill="#071230"/>` +
    `<circle cx="${c}" cy="${c}" r="${OPEN + 2}" fill="#38d4ff" opacity=".4" filter="url(#${id}f)"/>` +
    orb(id, c, c, 33) +
    `<path d="M${c - SHELL} ${c}a${SHELL} ${SHELL} 0 0 1 ${2 * SHELL} 0" stroke="url(#${id}a)" stroke-width="15" fill="none"/>` +
    `<path d="M${c - SHELL} ${c}a${SHELL} ${SHELL} 0 0 0 ${2 * SHELL} 0" stroke="url(#${id}b)" stroke-width="15" fill="none" stroke-linecap="round"/>`;
  return { defs, body };
}

/**
 * A whole SVG of the mark.
 * @param {string} id
 * @param {{ size?: number, label?: string }} [options]
 */
export function exosSvg(id, { size, label = "ExOS" } = {}) {
  const { defs, body } = exosParts(id);
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 229 229"${dims} role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;
}

/** Shades the side of a disc from left to right. */
const SIDE = (id) => `<linearGradient id="${id}side"><stop stop-color="${CORE[1]}"/><stop offset="1" stop-color="${CORE[2]}"/></linearGradient>`;

/** The mark lying flat as a disc, so other things can stand on it. */
function disc(id, x, y, r, z = 0, height = 14) {
  const lift = (points, k) => points.map(([a, b]) => P(x + a, y + b, k));
  const near = arc(r, -Math.PI / 4, (3 * Math.PI) / 4, 32);
  return (
    face([...lift(near, z), ...lift(near, z + height).reverse()], `url(#${id}side)`, CORE[3]) +
    face(lift(arc(r, 0, 2 * Math.PI, 64), z + height), v("led"), CORE[3]) +
    [0, 1, 2, 3].map((i) => `<path d="M${path(lift(plate(r, r * 0.3, r * 0.05, i), z + height))}Z" fill="${CORE[0]}"/>`).join("")
  );
}

/** Layer heights in the stack, from the machine up to the agents. */
export const STACK = [0, 165, 288, 440];
/** Half the width of each layer. The page starts its leads at their right corners. */
export const HALVES = [100, 98, 66, 84];

/** A request on its way down: agents, the gateway, ExOS, then the machine it protects. */
export function exosStack(id) {
  const kit = makeKit(id);
  const [machine, core, gateway, agents] = STACK;
  const drop = (from, to) =>
    line([[0, 0, from], [0, 0, to]], v("road"), 8) + line([[0, 0, from], [0, 0, to]], "var(--page)", 4) +
    line([[0, 0, from], [0, 0, to]], v("wire"), 2, ' stroke-dasharray="3 11" class="flow"');
  const [ox, oy] = P(0, 0, core + 14);
  const arch = (z) =>
    box(-32, 0, 7, 15, 46, z, CORE) + box(32, 0, 7, 15, 46, z, CORE) + box(0, 0, 39, 15, 11, z + 46, CORE) +
    line([[-24, 15, z + 51.5], [24, 15, z + 51.5]], v("led"), 3);
  const body =
    kit.shadow(0, 0, HALVES[0]) + tile(0, 0, HALVES[0], machine, 12) +
    rack(-48, -48, 34, 25, 12) + kit.drum(50, -48, 22, 3, 12) + container(-46, 46, 30, 46, "", 12) + box(48, 48, 15, 15, 22, 12, PLAIN) + box(48, 48, 15, 15, 22, 34, PLAIN) +
    drop(machine + 12, core) +
    disc(id, 0, 0, HALVES[1], core) + orb(id, ox, n(oy - 13), 19) +
    drop(core + 48, gateway) +
    tile(0, 0, HALVES[2], gateway, 10) + arch(gateway + 10) +
    drop(gateway + 67, agents) +
    tile(0, 0, HALVES[3], agents, 8) +
    [["claude", -112, 0], ["codex", 0, 0], ["pi", 112, 0]].map(([name, a]) => laptop(...ground(a * 0.62, 8), 24, name, agents + 8)).join("");
  return { defs: kit.defs + ORB(id) + SIDE(id), body };
}

/**
 * The products together. ExOS lies under every machine, on a Mac, on Omarchy and in the cloud,
 * with memory and orchestration behind them. The ring marks what your organization owns.
 */
export function exosEcosystem(id) {
  const kit = makeKit(id);
  const ring = kit.ring(424, 386, 22);
  const mac = ground(-250, 44), linux = ground(0, 106), cloud = ground(250, 44);
  const memory = ground(-136, -112), flow = ground(136, -112);
  const road = (points) =>
    line(points, v("road"), 8) + line(points, "var(--scene-floor)", 4) + line(points, v("wire"), 2, ' stroke-dasharray="3 11" class="flow"');
  const straight = (a, b) => road([a, b]);
  const host = ([x, y], parts) => kit.shadow(x, y, 66) + disc(id, x, y, 76, 0, 12) + parts;
  const [cx, cy] = cloud;
  const body =
    ring.back +
    straight(memory, flow) + straight(memory, mac) + straight(memory, linux) + straight(flow, linux) + straight(flow, cloud) +
    memoryStack(kit, ...memory) + workflow(kit, ...flow) +
    host(mac, laptop(mac[0] - 4, mac[1] - 4, 38, "macos", 12)) +
    host(cloud, rack(cx - 26, cy - 26, 78, 22, 12) + rack(cx + 26, cy - 26, 52, 22, 12) + rack(cx - 26, cy + 26, 52, 22, 12) + rack(cx + 26, cy + 26, 34, 22, 12)) +
    host(linux, laptop(linux[0] - 4, linux[1] - 4, 38, "omarchy", 12)) +
    ring.front;
  return { defs: kit.defs + ring.defs + SIDE(id), body };
}
