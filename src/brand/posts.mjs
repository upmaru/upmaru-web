// The scenes in the ring at the top of a blog post. A post picks one by name with `scene` in its front matter.
import { ORB, orb } from "./hako.mjs";
import { box, CORE, face, FIX, floorGrid, GATE, ground, line, makeKit, memoryStack, P, PLAIN, rack, tile, v, workflow } from "./scene.mjs";

const OUTER = 420, INNER = 366;
/** Where three platforms stand in a row, left to right. */
const ROW = [ground(-254, 46), ground(0, 46), ground(254, 46)];

const road = (points) =>
  line(points, v("road"), 9) + line(points, "var(--scene-floor)", 4.5) + line(points, v("wire"), 2, ' stroke-dasharray="3 11"');
/** Roads that join the row. Each follows the ground axes, so it dips in front of the platforms. */
const joinRow = () => [[ROW[0], ROW[1]], [ROW[1], ROW[2]]].map(([a, b]) => road([a, [b[0], a[1]], b])).join("");
const platform = (kit, [x, y], half = 76) => kit.shadow(x, y, half) + tile(x, y, half);

/** The outline of a box that is not there. */
function missing(x, y, half) {
  const corners = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([i, j]) => [x + i, y + j]);
  const height = half * 1.7;
  const dashed = (points) => line(points, v("edge"), 1.4, ' stroke-dasharray="4 4"');
  const loop = (z) => dashed([...corners, corners[0]].map((p) => [...p, z]));
  return loop(0) + loop(height) + corners.map((p) => dashed([[...p, 0], [...p, height]])).join("");
}

/** The hako mark standing up: an open box with one orb inside. The dashed boxes are what the image leaves out. */
function hako(kit, id) {
  const [x, y] = ground(0, 40);
  const half = 88, z = 10, top = z + 128, edge = "#5d6b96";
  const [a, b, c, d] = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([i, j]) => [x + i, y + j]);
  const wall = (p, q, fill) => face([P(...p, z), P(...q, z), P(...q, top), P(...p, top)], fill, edge, 1.4);
  const [cx, cy] = P(x, y, top - 8);
  const left = [[-272, 64, 20], [-216, -34, 15], [-214, 126, 14], [262, -22, 18], [238, 100, 22], [300, 60, 12]];
  return (
    left.map(([i, j, size]) => missing(...ground(i, j), size)).join("") +
    platform(kit, [x, y], 128) +
    face([a, b, c, d].map((p) => P(...p, top)), "#080f24", edge) +
    line([[...a, top], [...a, z + 60]], edge, 1.2) +
    orb(id, cx, cy, 54) +
    wall(d, c, "#1c2850") + wall(b, c, "#121a38") +
    line([[...d, top], [...c, top], [...b, top]], "#5fd4ff", 3.5)
  );
}

/** Retrieval, a workflow and the machines that run it: intelligence comes from the layers together. */
function architecture(kit) {
  const [memory, flow, [x, y]] = ROW;
  const racks = [[-33, -33, 112], [33, -33, 72], [-33, 33, 86], [33, 33, 46]];
  return (
    joinRow() + memoryStack(kit, ...memory) + workflow(kit, ...flow, FIX) +
    platform(kit, [x, y]) + racks.map(([i, j, height]) => rack(x + i, y + j, height)).join("")
  );
}

/** From discovery to execution: loose pieces, then a workflow, then a stack where every piece has its place. */
function spectrum(kit) {
  const [[lx, ly], flow, [x, y]] = ROW;
  const loose = [[-44, -40, 70, GATE], [30, -52, 118, PLAIN], [-8, -4, 34, FIX], [48, 6, 82, GATE], [-50, 38, 104, PLAIN], [12, 48, 52, FIX]];
  const places = [-38, 0, 38];
  const stack = [0, 1, 2].flatMap((level) => places.flatMap((j) => places.map((i) => box(x + i, y + j, 17, 17, 24, 10 + level * 27, FIX))));
  return (
    joinRow() + platform(kit, [lx, ly]) +
    loose.map(([i, j, z, colors]) =>
      line([[lx + i, ly + j, 10], [lx + i, ly + j, z]], v("edge"), 1.3, ' stroke-dasharray="2 4"') + box(lx + i, ly + j, 12, 12, 21, z, colors)).join("") +
    workflow(kit, ...flow, GATE) + platform(kit, [x, y]) + stack.join("")
  );
}

/** A stack of written pages, for a post without a scene of its own. */
function pages(kit) {
  const [x, y] = ground(0, 40);
  const wide = 78, deep = 100;
  const sheets = [[8, -6, 10], [-7, 5, 32], [0, 0, 54]];
  const [, , last] = sheets[2];
  const top = last + 12;
  // Text runs along the ground's x axis. Each row is [distance down the page, length as a share of the line].
  const text = (at, share, color, width) => line([[x - wide + 18, y + at, top], [x - wide + 18 + share * (2 * wide - 36), y + at, top]], color, width);
  return (
    platform(kit, [x, y], 132) +
    sheets.map(([i, j, z]) => box(x + i, y + j, wide, deep, 12, z)).join("") +
    text(-76, 0.62, v("wire"), 9) +
    [[-46, 1], [-30, 0.92], [-14, 0.7], [58, 1], [74, 0.55]].map(([at, share]) => text(at, share, v("edge"), 3.5)).join("") +
    box(x - 28, y + 22, 32, 18, 5, top, CORE) + box(x + 38, y + 22, 17, 17, 28, top, FIX)
  );
}

const SCENES = { hako, architecture, spectrum, pages };
/** @typedef {keyof typeof SCENES} PostScene */
export const POST_SCENES = /** @type {[PostScene, ...PostScene[]]} */ (Object.keys(SCENES));

/**
 * A post's scene inside the ring, for a viewBox of -560 -330 1120 660.
 * @param {PostScene} name
 * @param {string} id Prefix for gradient ids, unique on the page.
 */
export function postScene(name, id) {
  const kit = makeKit(id);
  const ring = kit.ring(OUTER, INNER, 24);
  return {
    defs: kit.defs + ring.defs + ORB(id),
    body: ring.back + floorGrid(INNER) + SCENES[name](kit, id) + ring.front,
  };
}
