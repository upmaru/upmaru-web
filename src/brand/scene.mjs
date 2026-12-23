// Isometric scenes for the site. Ground x runs down-right, y runs down-left and z is up.
// Colors come from the scene tokens, so one drawing works in both themes.
import { RING } from "../design/orb.mjs";

const C = 0.866;
const S = 0.46;
export const n = (v) => +v.toFixed(1);
export const P = (x, y, z = 0) => [n((x - y) * C), n((x + y) * S - z)];
/** The ground point drawn at a given place on screen. */
export const ground = (a, b) => [(a / C + b / S) / 2, (b / S - a / C) / 2];
export const path = (points) => points.map((p) => p.join(" ")).join("L");
export const v = (name) => `var(--scene-${name})`;
const INK = "var(--ink)";
export const PLAIN = [v("top"), v("left"), v("right"), v("edge")];
export const CORE = [v("core-top"), v("core-left"), v("core-right"), v("core-edge")];

export const face = (points, fill, edge, width = 0.8) =>
  `<path d="M${path(points)}Z" fill="${fill}" stroke="${edge}" stroke-width="${width}" stroke-linejoin="round"/>`;

export const line = (points, color, width, extra = "") =>
  `<path d="M${path(points.map((p) => P(...p)))}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;

export function box(x, y, hx, hy, h, z = 0, [top, left, right, edge] = PLAIN) {
  const a = x - hx, b = x + hx, c = y - hy, d = y + hy;
  return (
    face([P(a, d, z), P(b, d, z), P(b, d, z + h), P(a, d, z + h)], left, edge) +
    face([P(b, c, z), P(b, d, z), P(b, d, z + h), P(b, c, z + h)], right, edge) +
    face([P(a, c, z + h), P(b, c, z + h), P(b, d, z + h), P(a, d, z + h)], top, edge)
  );
}

function rounded(x, y, h, r) {
  const points = [];
  for (const [i, j, start] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) {
    for (let k = 0; k <= 4; k++) {
      const a = ((start + k * 22.5) * Math.PI) / 180;
      points.push([x + i * (h - r) + r * Math.cos(a), y + j * (h - r) + r * Math.sin(a)]);
    }
  }
  return points;
}

/** A rounded platform. Each side face is shaded by the direction it points. */
export function tile(x, y, h, z = 0, height = 10) {
  const outline = rounded(x, y, h, 16);
  let sides = "";
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const nx = q[1] - p[1];
    const ny = p[0] - q[0];
    if (nx + ny <= 0) return;
    const k = Math.round(Math.max(0, Math.min(1, nx / Math.hypot(nx, ny))) * 100);
    const fill = `color-mix(in srgb, ${v("right")} ${k}%, ${v("left")})`;
    sides += face([P(...p, z), P(...q, z), P(...q, z + height), P(...p, z + height)], fill, fill, 0.7);
  });
  return (
    sides +
    face(outline.map((p) => P(...p, z + height)), v("top"), v("edge"), 0.9) +
    `<path d="M${path(rounded(x, y, h - 9, 10).map((p) => P(...p, z + height)))}Z" fill="none" stroke="${v("edge")}" stroke-opacity=".35"/>`
  );
}

export function rack(x, y, h, w = 27, z = 10) {
  let s = box(x, y, w, w, h, z, CORE);
  let seams = "";
  let lights = "";
  for (let k = z + 11; k < z + h - 4; k += 13) {
    seams += `M${path([P(x - w + 5, y + w, k), P(x + w - 5, y + w, k)])}M${path([P(x + w, y + w - 5, k), P(x + w, y - w + 5, k)])}`;
    lights += `M${path([P(x - w + 9, y + w, k + 5), P(x - w + 17, y + w, k + 5)])}`;
  }
  return (
    s +
    `<path d="${seams}" stroke="${v("core-edge")}" stroke-opacity=".45"/>` +
    `<path d="${lights}" stroke="${v("led")}" stroke-width="2.6" stroke-linecap="round"/>`
  );
}

function mark(name, x, y, z, size, fill) {
  const [a, b] = P(x, y, z);
  return `<use href="#mark-${name}" width="${size}" height="${size}" transform="matrix(${C} ${S} 0 1 ${n(a - (size * C) / 2)} ${n(b - size / 2 - (size * S) / 2)})" fill="${fill}"/>`;
}

/** A glass container with the mark of the agent that works inside it. */
export function container(x, y, h, height, name, z = 10) {
  const a = x - h, b = x + h, c = y - h, d = y + h;
  const top = z + height;
  const edge = `color-mix(in srgb, ${v("glass")} 80%, ${v("edge")})`;
  const pane = (points, opacity) =>
    `<path d="M${path(points)}Z" fill="${v("glass")}" fill-opacity="${opacity}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return (
    pane([P(a, c, z), P(b, c, z), P(b, d, z), P(a, d, z)], 0.17) +
    (name && mark(name, x, y, z + height * 0.46, h * 1.15, INK)) +
    pane([P(a, d, z), P(b, d, z), P(b, d, top), P(a, d, top)], 0.11) +
    pane([P(b, c, z), P(b, d, z), P(b, d, top), P(b, c, top)], 0.22) +
    pane([P(a, c, top), P(b, c, top), P(b, d, top), P(a, d, top)], 0.09)
  );
}

/** What each desktop looks like: a floating window on macOS, tiled windows on Omarchy. Values are shares of the screen. */
const DESKTOPS = {
  macos: [[0, 1, 0.93, 1, "#33415f"], [0.14, 0.8, 0.24, 0.82, "#3b4a6c"], [0.14, 0.8, 0.74, 0.82, "#c9d3e8"], [0.3, 0.7, 0.05, 0.14, "#52648c"]],
  omarchy: [[0, 1, 0.94, 1, "#33415f"], [0.04, 0.48, 0.06, 0.88, "#3b4a6c", "#24bcff"], [0.53, 0.96, 0.5, 0.88, "#3b4a6c"], [0.53, 0.96, 0.06, 0.44, "#3b4a6c"]],
};

/** `show` is an agent's name or one of DESKTOPS. */
export function laptop(x, y, w, show, z = 10) {
  const d = w * 0.7, h = w * 1.3;
  const back = y - d * 0.62;
  const screen = [P(x - w + 5, back + 3, z + 10), P(x + w - 5, back + 3, z + 10), P(x + w - 5, back + 3, z + h), P(x - w + 5, back + 3, z + h)];
  const at = (u, t) => P(x - w + 5 + u * (2 * w - 10), back + 3, z + 10 + t * (h - 10));
  const keys = [0, 1, 2]
    .map((i) => `M${path([P(x - w + 9, y + w * 0.02 + i * w * 0.24, z + 5), P(x + w - 9, y + w * 0.02 + i * w * 0.24, z + 5)])}`)
    .join("");
  return (
    box(x, y + w * 0.35, w, d, 5, z) +
    box(x, back, w, 3, h, z + 5) +
    face(screen, "var(--code)", "var(--code)") +
    (DESKTOPS[show]
      ? DESKTOPS[show].map(([a, b, c, e, fill, edge = fill]) => face([at(a, c), at(b, c), at(b, e), at(a, e)], fill, edge, 1.2)).join("")
      : mark(show, x, back + 3, z + h * 0.54, w * 0.86, "#fff")) +
    `<path d="${keys}" stroke="${v("edge")}" stroke-width="${n(w * 0.1)}" stroke-opacity=".5" stroke-dasharray="${n(w * 0.12)} ${n(w * 0.1)}"/>`
  );
}

export function makeKit(id) {
  const shadow = (x, y, h) =>
    `<path class="scene-shadow" d="M${path(rounded(x + 14, y + 14, h, 16).map((p) => P(...p)))}Z" filter="url(#${id}blur)"/>`;

  const drum = (x, y, r, count, z = 10) => {
    const rx = r * C * 1.414, ry = r * S * 1.414, h = 16;
    let s = "";
    for (let i = 0; i < count; i++) {
      const [a, b] = P(x, y, z + i * 21);
      s +=
        `<path d="M${n(a - rx)} ${n(b - h)}v${h}a${n(rx)} ${n(ry)} 0 0 0 ${n(2 * rx)} 0v-${h}" fill="url(#${id}drum)" stroke="${v("edge")}"/>` +
        `<ellipse cx="${a}" cy="${n(b - h)}" rx="${n(rx)}" ry="${n(ry)}" fill="${v("top")}" stroke="${v("edge")}"/>` +
        `<path d="M${n(a - rx * 0.62)} ${n(b - h * 0.2 + ry * 0.72)}l10 2.4" stroke="${v("wire")}" stroke-width="2.6" stroke-linecap="round"/>`;
      if (i === count - 1) s += `<ellipse cx="${a}" cy="${n(b - h)}" rx="${n(rx * 0.45)}" ry="${n(ry * 0.45)}" fill="none" stroke="${v("wire")}" stroke-width="2"/>`;
    }
    return s;
  };

  /** The ring from the logo, lying flat. It marks what the organization owns. */
  const ring = (outer, inner, h) => {
    const ellipse = (r) => ({ rx: n(r * C * Math.SQRT2), ry: n(r * S * Math.SQRT2) });
    const o = ellipse(outer), i = ellipse(inner), m = ellipse((outer - inner) / 2);
    const across = (name, stops, r) =>
      `<linearGradient id="${id}${name}" gradientUnits="userSpaceOnUse" x1="${-r}" x2="${r}">${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join("")}</linearGradient>`;
    return {
      defs:
        across("top", RING.a, o.rx) +
        across("low", RING.b, o.rx) +
        across("lowSide", [[0, "#3d459a"], [0.5, "#7a3fb4"], [1, "#b545c6"]], o.rx) +
        across("topSide", [[0, "#2c55bd"], [1, "#0aa3bf"]], i.rx),
      back:
        `<ellipse class="scene-shadow deep" cy="${h + 16}" rx="${n(o.rx * 1.02)}" ry="${n(o.ry * 1.03)}" filter="url(#${id}soft)"/>` +
        `<ellipse rx="${i.rx}" ry="${i.ry}" fill="${v("floor")}"/>` +
        `<path d="M${-i.rx} ${-h}A${i.rx} ${i.ry} 0 0 1 ${i.rx} ${-h}V0A${i.rx} ${i.ry} 0 0 0 ${-i.rx} 0Z" fill="url(#${id}topSide)"/>` +
        `<path d="M${-o.rx} ${-h}A${o.rx} ${o.ry} 0 0 1 ${o.rx} ${-h}H${i.rx}A${i.rx} ${i.ry} 0 0 0 ${-i.rx} ${-h}Z" fill="url(#${id}top)"/>`,
      front:
        `<path d="M${-o.rx} ${-h}A${o.rx} ${o.ry} 0 0 0 ${o.rx} ${-h}V0A${o.rx} ${o.ry} 0 0 1 ${-o.rx} 0Z" fill="url(#${id}lowSide)"/>` +
        `<g fill="url(#${id}low)" stroke="url(#${id}low)" stroke-width=".9"><path d="M${-o.rx} ${-h}A${o.rx} ${o.ry} 0 0 0 ${o.rx} ${-h}H${i.rx}A${i.rx} ${i.ry} 0 0 1 ${-i.rx} ${-h}Z"/>` +
        `<path d="M${-o.rx} ${-h}a${m.rx} ${n(m.ry * 1.5)} 0 0 1 ${n(2 * m.rx)} 0ZM${i.rx} ${-h}a${m.rx} ${n(m.ry * 1.5)} 0 0 1 ${n(2 * m.rx)} 0Z"/></g>`,
    };
  };

  const defs =
    `<filter id="${id}blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>` +
    `<filter id="${id}soft" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>` +
    `<linearGradient id="${id}drum"><stop stop-color="${v("left")}"/><stop offset=".45" stop-color="${v("top")}"/><stop offset="1" stop-color="${v("right")}"/></linearGradient>`;

  return { shadow, drum, ring, defs };
}

/** The grid on the floor of a ring with this inner radius. */
export function floorGrid(inner) {
  let grid = "";
  for (let g = -300; g <= 300; g += 60) {
    const e = Math.sqrt(inner * inner - g * g) - 4;
    grid += `M${path([P(g, -e), P(g, e)])}M${path([P(-e, g), P(e, g)])}`;
  }
  return `<path d="${grid}" stroke="${v("grid")}"/>`;
}

export const AGENTS = ["claude", "codex", "pi"];

export const memoryStack = (kit, x, y) =>
  kit.shadow(x, y, 76) + tile(x, y, 76) +
  kit.drum(x - 28, y - 28, 25, 4) + kit.drum(x + 34, y - 30, 25, 3) + kit.drum(x - 30, y + 34, 25, 3) + kit.drum(x + 32, y + 32, 25, 2);

export function workflow(kit, x, y, middle = CORE) {
  const nodes = [[-44, -44], [44, -44], [0, 0], [-44, 44], [44, 44]];
  const z = 62;
  const at = ([a, b], h) => [x + a, y + b, h];
  return (
    kit.shadow(x, y, 76) + tile(x, y, 76) +
    nodes.map((p) => line([at(p, 10), at(p, z)], v("edge"), 1.4, ' stroke-dasharray="2 4"')).join("") +
    [[0, 1], [0, 3], [1, 2], [3, 2], [2, 4]].map(([a, b]) => line([at(nodes[a], z + 10), at(nodes[b], z + 10)], v("wire"), 2.6)).join("") +
    nodes.map(([a, b], i) => box(x + a, y + b, 14, 14, 22, z, i === 2 ? middle : PLAIN)).join("")
  );
}

/** Memory and orchestration, small enough to stand beside a product's name. */
export function productMark(name, id) {
  const kit = makeKit(id);
  const nodes = [[-46, -46], [46, -46], [0, 0], [-46, 46], [46, 46]];
  const body = name === "memory"
    ? kit.drum(0, 0, 52, 3, 0)
    : [[0, 1], [0, 3], [1, 2], [3, 2], [2, 4]].map(([a, b]) => line([[...nodes[a], 12], [...nodes[b], 12]], v("wire"), 6)).join("") +
      nodes.map(([x, y], i) => box(x, y, 19, 19, 28, 0, i === 2 ? CORE : PLAIN)).join("");
  return `<svg viewBox="${name === "memory" ? "-74 -98 148 148" : "-100 -110 200 200"}" fill="none" aria-hidden="true"><defs>${kit.defs}</defs>${body}</svg>`;
}

/** Hero: agents outside the ring connect through one gateway. */
export function hero(id) {
  const kit = makeKit(id);
  const outer = 420, inner = 366, h = 24, at = 236;
  const ring = kit.ring(outer, inner, h);
  const road = (points) =>
    line(points, v("road"), 9) + line(points, "var(--page)", 4.5) + line(points, v("wire"), 2, ' stroke-dasharray="3 11" class="flow"');
  const agentX = [-140, 0, 140], agentY = 574;
  const route = (i) => [[agentX[i], agentY - 44], [agentX[i], agentY - 82], [0, agentY - 82], [0, outer + 6]];

  let s = AGENTS.map((_, i) => line(route(i), v("road"), 2, ' stroke-dasharray="2 7"')).join("");
  s += AGENTS.map((name, i) =>
    `<g class="route" data-agent="${name}">${line(route(i), v("wire"), 3.5)}${line(route(i), "#fff", 1.6, ' stroke-dasharray="8 22" class="flow"')}</g>`,
  ).join("");
  s += ring.back + floorGrid(inner);
  s += road([[0, inner - 10], [0, 80]]) + road([[-80, 0], [-at + 70, 0]]) + road([[0, -80], [0, -at + 70]]) + road([[80, 0], [at - 70, 0]]);
  s += road([[-at, -70], [-at, -at + 40], [-at + 40, -at], [-70, -at]].map(([x, y]) => [x * 0.93, y * 0.93]));
  s += memoryStack(kit, -at, 0) + workflow(kit, 0, -at);
  s += kit.shadow(0, 0, 84) + tile(0, 0, 84) + rack(-36, -36, 138) + rack(36, -36, 92) + rack(-36, 36, 112) + rack(36, 36, 60);
  s += kit.shadow(at, 0, 84) + tile(at, 0, 84) + container(at - 36, -36, 30, 62, "codex") + container(at + 38, -34, 30, 62, "pi") + container(at - 34, 38, 30, 62, "claude");
  s += ring.front;
  const gate = (outer + inner) / 2;
  s +=
    box(0, gate, 38, 36, h + 3) + line([[0, outer + 8, h + 3], [0, inner - 8, h + 3]], v("wire"), 3) +
    box(-40, gate, 7, 15, 88, h + 3, CORE) + box(40, gate, 7, 15, 88, h + 3, CORE) + box(0, gate, 47, 15, 12, h + 91, CORE) +
    line([[-30, gate + 15, h + 97], [30, gate + 15, h + 97]], v("led"), 3);
  s += AGENTS.map((name, i) =>
    `<g class="device" data-agent="${name}">${kit.shadow(agentX[i], agentY, 48)}${tile(agentX[i], agentY, 48, 0, 8)}${laptop(agentX[i], agentY, 32, name, 8)}</g>`,
  ).join("");
  return { defs: kit.defs + ring.defs, body: s };
}

/** The one thing to follow through the story: a fix the team keeps. */
export const FIX = ["#a5f0ff", "#24bcff", "#1584d8", "#e0fbff"];
/** The ring's orchid, for the step that waits for a person. */
export const GATE = ["#f0a8ff", "#ce6cf0", "#a06de0", "#f8d4ff"];
const fix = (x, y, z, size = 11) => box(x, y, size, size, size * 1.7, z, FIX);

/**
 * One bug fix in three parts that join up: saved on a laptop, made into a workflow, run on a fleet.
 * Each part is centered in a box STORY_WIDTH wide. `links` join the parts and belong to the first.
 */
export const STORY_WIDTH = 430;
export function story(id) {
  const kit = makeKit(id);
  const road = (points) =>
    line(points, v("road"), 8) + line(points, "var(--page)", 4) + line(points, v("wire"), 2, ' stroke-dasharray="3 11" class="flow"');
  // Leaves along one ground axis, runs level and arrives along the other.
  const over = ([ax, ay], [bx, by], rise) => road([[ax, ay], [ax, ay - rise], [ax + ay - rise - by, by], [bx, by]]);
  const under = ([ax, ay], [bx, by], drop) => road([[ax, ay], [ax, ay + drop], [ax + ay + drop - by, by], [bx, by]]);

  const laptopAt = ground(-148, 34), memory = ground(76, 0), desk = ground(-148, 34), flow = ground(66, 0), fleet = ground(34, 0);
  const next = (point, parts) => ground((point[0] - point[1]) * C + parts * STORY_WIDTH, (point[0] + point[1]) * S);

  const save = over(laptopAt, memory, 130) + kit.shadow(...laptopAt, 44) + tile(...laptopAt, 44, 0, 8) +
    laptop(laptopAt[0] - 8, laptopAt[1] - 10, 28, "claude", 8) + fix(laptopAt[0] + 27, laptopAt[1] + 27, 8, 8) + memoryStack(kit, ...memory) + fix(memory[0] + 32, memory[1] + 32, 47);

  const plan = over(desk, flow, 130) + kit.shadow(...desk, 38) + tile(...desk, 38, 0, 8) +
    rack(...desk, 84, 25, 8) + workflow(kit, ...flow, FIX);

  const hosts = [[-62, -62, 80], [62, -62, 58], [-62, 62, 58], [62, 62, 36]];
  const [fx, fy] = fleet;
  const gate = [fx - 176, fy];
  const run =
    road([[fx - 222, fy], [fx - 90, fy]]) +
    box(gate[0], gate[1] - 24, 8, 5, 48, 0, CORE) +
    box(gate[0], gate[1] + 24, 8, 5, 48, 0, CORE) +
    box(...gate, 8, 31, 9, 48, GATE) +
    line([[fx - 62, fy - 62], [fx + 62, fy - 62], [fx + 62, fy + 62], [fx - 62, fy + 62], [fx - 62, fy - 62]], v("wire"), 2.4) +
    hosts.map(([x, y, h]) => kit.shadow(fx + x, fy + y, 32) + tile(fx + x, fy + y, 38, 0, 7) + rack(fx + x, fy + y, h, 25, 7) + fix(fx + x, fy + y, h + 7, 9)).join("");

  const farFleet = next(fleet, 2);
  const links = over(memory, next(flow, 1), 130) + over(next(flow, 1), [farFleet[0] - 222, farFleet[1]], 222) + under(farFleet, memory, 178);
  return { defs: kit.defs, links, parts: [save, plan, run] };
}

/**
 * Macus and Omacus side by side in one ring. On each, Docker and Incus have a lane of their own,
 * and both lanes pass through the gateway to the containers behind it.
 */
export function desktop(id) {
  const kit = makeKit(id);
  const ring = kit.ring(304, 274, 17);
  const lane = (from, to, color) =>
    line([from, to], v("road"), 8) + line([from, to], "var(--scene-floor)", 4.5) + line([from, to], color, 2.6, ' stroke-dasharray="5 9" class="flow"');
  const machine = ([x, y], os, agent) => {
    const gate = x + 104, yard = x + 192;
    const lanes = (from, to) =>
      lane([x + from, y - 19], [x + to, y - 19], "var(--docker)") + lane([x + from, y + 19], [x + to, y + 19], "var(--incus)");
    return (
      kit.shadow(x, y, 50) + lanes(36, 150) + laptop(x, y, 48, os, 0) +
      box(gate, y - 40, 7, 6, 48, 0, CORE) +
      kit.shadow(yard, y, 44) + tile(yard, y, 46, 0, 8) +
      container(yard, y - 21, 17, 36, "", 8) + fix(yard, y - 21, 8, 9) + container(yard, y + 21, 17, 36, agent, 8) +
      box(gate, y + 40, 7, 6, 48, 0, CORE) + box(gate, y, 7, 46, 9, 48, CORE) +
      line([[gate + 7, y - 36, 52.5], [gate + 7, y + 36, 52.5]], v("led"), 2.6)
    );
  };
  return {
    defs: kit.defs + ring.defs,
    body: ring.back + machine(ground(-217, -24), "macos", "claude") + machine(ground(45, -24), "omarchy", "codex") + ring.front,
  };
}

const MIDDLE = 185, TOP = 385;
const SLICE = 34, CLOSED = 115, SIZE = 1.15, POINTS = 120;
const CLOUDS = [ground(-196, 22), ground(0, 96), ground(196, 22)];
const PUFFS = [[-88, 24, 46], [-30, -34, 66], [48, -14, 56], [96, 30, 40]];
const inCloud = (x, y) =>
  y < 70 && (PUFFS.some(([a, b, r]) => Math.hypot(x - a, y - b) < r) || (Math.abs(x) < 96 && y > 20));

/** A shape's edge, as distances from its center at evenly spaced angles. Any two can then be blended. */
function radii(inside) {
  return Array.from({ length: POINTS }, (_, i) => {
    const t = (i / POINTS) * 2 * Math.PI;
    const hit = (r) => inside(r * Math.cos(t), r * Math.sin(t));
    let r = 200;
    while (r > 0 && !hit(r)) r -= 2;
    while (hit(r + 0.1)) r += 0.1;
    return r;
  });
}

/**
 * The cloud in the Opsmaru scene, broken into the platforms its parts stand on. The cloud is the usual icon lying flat:
 * the top slice becomes the desktop, the middle one Opsmaru, and the bottom one splits into three groups of machines.
 */
export function cloudPieces() {
  const whole = { center: [0, 20], from: -200, to: 200 };
  const platform = (h) => (x, y) => {
    const a = Math.abs(x) - h + 16, b = Math.abs(y) - h + 16;
    return a < 16 && b < 16 && (a < 0 || b < 0 || Math.hypot(a, b) < 16);
  };
  return [
    { center: [-78, 25], from: -200, to: -40, level: 0, end: [...CLOUDS[0], 0], half: 64, height: 8 },
    { center: [4, 14], from: -40, to: 48, level: 0, end: [...CLOUDS[1], 0], half: 64, height: 8 },
    { center: [84, 28], from: 48, to: 200, level: 0, end: [...CLOUDS[2], 0], half: 64, height: 8 },
    { ...whole, level: 1, end: [0, 0, MIDDLE], half: 84, height: 10 },
    { ...whole, level: 2, end: [0, 0, TOP], half: 84, height: 8 },
  ].map(({ center: [cx, cy], from, to, level, end, half, height }) => ({
    end,
    height,
    start: [cx * SIZE, cy * SIZE, CLOSED + level * SLICE],
    cloud: radii((x, y) => x + cx >= from && x + cx <= to && inCloud(x + cx, y + cy)).map((r) => r * SIZE),
    tile: radii(platform(half)),
  }));
}

/** One piece on its way from cloud to platform. `rise`, `spread` and `shape` run from 0 to 1. */
export function cloudPiece({ start, end, cloud, tile: flat, height }, rise, spread, shape) {
  const mix = (a, b, t) => a + (b - a) * t;
  const x = mix(start[0], end[0], spread), y = mix(start[1], end[1], spread), z = mix(start[2], end[2], rise);
  const h = mix(SLICE, height, shape);
  // The cloud is pale in both themes.
  const color = (name) => `color-mix(in srgb, ${v(name)} ${Math.round(shape * 100)}%, light-dark(${v(name)}, ${v(`core-${name}`)}))`;
  const outline = cloud.map((r, i) => {
    const t = (i / POINTS) * 2 * Math.PI, d = mix(r, flat[i], shape);
    return [x + d * Math.cos(t), y + d * Math.sin(t)];
  });
  // Neighboring sides that face nearly the same way become one, so no seams show.
  const sides = [];
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % POINTS];
    const nx = q[1] - p[1], ny = p[0] - q[0];
    if (nx + ny <= 0) return;
    const shade = Math.round(Math.max(0, Math.min(1, nx / Math.hypot(nx, ny))) * 12);
    const last = sides.at(-1);
    if (last?.shade === shade && last.points.at(-1) === p) last.points.push(q);
    else sides.push({ shade, points: [p, q] });
  });
  return (
    sides.map(({ shade, points }) => {
      const fill = `color-mix(in srgb, ${color("right")} ${Math.round(shade / 0.12)}%, ${color("left")})`;
      return face([...points.map((p) => P(...p, z)), ...points.map((p) => P(...p, z + h)).reverse()], fill, fill, 0.7);
    }).join("") +
    face(outline.map((p) => P(...p, z + h)), color("top"), `color-mix(in srgb, ${v("edge")} ${Math.round(shape * 100)}%, ${v("wire")})`, 1.2)
  );
}

/**
 * Opsmaru in three layers: you ask from a desktop, Opsmaru places the work, and virtual machines in the cloud run it.
 * This is the finished scene. The page redraws each "piece" to start from the closed cloud, then shows the "parts" and "wires".
 */
export function fleet(id) {
  const kit = makeKit(id);
  const middle = MIDDLE, top = TOP, clouds = CLOUDS;
  const group = (name, body) => `<g class="${name}">${body}</g>`;
  const flow = (points) =>
    line(points, v("road"), 8) + line(points, "var(--page)", 4) + line(points, v("wire"), 2, ' stroke-dasharray="3 11" class="flow"');
  const hub = [0, 0];
  // Each machine is [x, y, height, runs an app]. No height means it is still starting.
  const machines = [
    [[-28, -28, 66, 1], [28, -28, 46, 0], [-28, 28, 46, 1], [28, 28, 0, 0]],
    [[-28, -28, 30, 0], [28, -28, 46, 1], [-28, 28, 46, 0], [28, 28, 30, 1]],
    [[-28, -28, 46, 0], [28, -28, 66, 1], [-28, 28, 30, 0], [28, 28, 46, 1]],
  ];
  const starting = (x, y) => {
    const [a, b, c, d] = [[-20, -20], [20, -20], [20, 20], [-20, 20]].map(([i, j]) => [x + i, y + j]);
    const up = (points, z) => points.map((p) => [...p, z]);
    const dash = ' stroke-dasharray="4 4"';
    return line(up([a, b, c, d, a], 8), v("wire"), 1.5, dash) + line(up([a, b, c, d, a], 46), v("wire"), 1.5, dash) +
      [a, b, c, d].map((p) => line([[...p, 8], [...p, 46]], v("wire"), 1.5, dash)).join("");
  };
  let s = group("wires", flow([hub, [0, clouds[0][1]], clouds[0]]) + flow([hub, [clouds[2][0], 0], clouds[2]]) + flow([hub, clouds[1]]));
  s += clouds.map(([x, y], i) =>
    group("parts", kit.shadow(x, y, 62)) + group("piece", tile(x, y, 64, 0, 8)) +
    group("parts", machines[i].map(([a, b, h, app]) =>
      h ? rack(x + a, y + b, h, 20, 8) + (app ? fix(x + a, y + b, h + 8, 8) : "") : starting(x + a, y + b)).join("")),
  ).join("");
  s += group("wires", flow([[0, 0, 0], [0, 0, middle]]));
  s += group("piece", tile(0, 0, 84, middle, 10)) +
    group("parts", box(0, 0, 46, 46, 30, middle + 10, CORE) + fix(0, 0, middle + 40, 13) + line([[-30, 46, middle + 25], [30, 46, middle + 25]], v("led"), 3));
  s += group("wires", flow([[0, 0, middle + 62], [0, 0, top]]));
  const [mx, my] = ground(-54, 12), [ox, oy] = ground(50, 12);
  s += group("piece", tile(0, 0, 84, top, 8)) +
    group("parts", laptop(mx, my, 32, "macos", top + 8) + laptop(ox, oy, 32, "omarchy", top + 8));
  return { defs: kit.defs, body: s };
}
