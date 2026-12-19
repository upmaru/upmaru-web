// Draws the app icons and renders the browser icons from src/brand/orb.mjs.
// Run with `npm run design:icons`. Needs the Chromium that Playwright installs.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { EYE, POSES, orbParts, orbSvg } from "../src/brand/orb.mjs";

const root = new URL("../", import.meta.url);
const write = (path, data) => writeFileSync(new URL(path, root), data);
const SQUIRCLE = "M383.41 100L640.59 100C722.19 100 763 100 806.92 113.89C854.88 131.34 892.66 169.12 910.11 217.08C924 261 924 301.81 924 383.41L924 640.59C924 722.19 924 763 910.11 806.92C892.66 854.88 854.88 892.66 806.92 910.11C763 924 722.19 924 640.59 924L383.41 924C301.81 924 261 924 217.08 910.11C169.12 892.66 131.34 854.88 113.89 806.92C100 763 100 722.19 100 640.59L100 383.41C100 301.81 100 261 113.89 217.08C131.34 169.12 169.12 131.34 217.08 113.89C261 100 301.81 100 383.41 100Z";
const stops = (list) => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("");
const down = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(list)}</linearGradient>`;
const HOUSING = {
  macus: { body: [[0, "#fafbfd"], [0.45, "#dde2e9"], [1, "#a9b2c0"]], rim: [[0, "#ffffff", 1], [0.4, "#ffffff", 0.25], [0.75, "#4b5568", 0.12], [1, "#3d475a", 0.5]], lip: [[0, "#77839a"], [0.5, "#b4bdca"], [1, "#ffffff"]] },
  omacus: { body: [[0, "#384a68"], [0.5, "#1f2a3d"], [1, "#121926"]], rim: [[0, "#b9ceff", 0.75], [0.4, "#8fa9d8", 0.3], [1, "#6f86b0", 0.35]], lip: [[0, "#0a0e16"], [0.5, "#1a2333"], [1, "#566a8d"]] },
};
// The orb sits in a round seat in the housing: aluminium for Macus, graphite for Omacus.
const appIcon = (name) => {
  const h = HOUSING[name];
  const { defs, body } = orbParts("o", { halo: 0 });
  const scale = 600 / 229;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img" aria-label="${name === "macus" ? "Macus" : "Omacus"}"><defs>${down("hb", h.body)}${down("hr", h.rim)}${down("hl", h.lip)}<filter id="hs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="13"/></filter>${defs}</defs><path d="${SQUIRCLE}" transform="translate(0 12)" fill="#0a1220" opacity=".3" filter="url(#hs)"/><path d="${SQUIRCLE}" fill="url(#hb)"/><path d="${SQUIRCLE}" fill="none" stroke="url(#hr)" stroke-width="4"/><circle cx="512" cy="512" r="324" fill="url(#hl)"/><circle cx="512" cy="512" r="313" fill="#070b14"/><g transform="translate(212 212) scale(${scale.toFixed(5)})">${body}</g></svg>`;
};
for (const name of Object.keys(HOUSING)) write(`design/logo/${name}-icon.svg`, appIcon(name));

// One ink, with the eyes cut out, for menu bars and pinned tabs.
const holes = POSES.awake.map(([x, y, , len]) => {
  const r = EYE / 2, left = 114.5 + x - r, top = 114.5 + y - len / 2;
  return `M${left} ${top + r}a${r} ${r} 0 0 1 ${EYE} 0v${len - EYE}a${r} ${r} 0 0 1 ${-EYE} 0z`;
}).join("");
const mono = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 229 229"><path fill-rule="evenodd" d="M114.5 .5a114 114 0 1 0 0 228a114 114 0 0 0 0-228z${holes}"/></svg>`;
write("design/logo/mark-mono.svg", mono);
write("public/safari-pinned-tab.svg", mono);

const browser = await chromium.launch();
const page = await browser.newPage();
const render = async (svg, width, height = width, scale = 1, ground = "transparent") => {
  await page.setViewportSize({ width, height });
  const size = Math.round(Math.min(width, height) * scale);
  await page.setContent(`<style>*{margin:0}body{width:${width}px;height:${height}px;display:grid;place-items:center;background:${ground}}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`);
  return page.screenshot({ omitBackground: ground === "transparent" });
};
const mark = orbSvg("m", { flat: true });
const orb = orbSvg("o", { halo: 0.4 });
const files = { "favicon-16x16": [mark, 16], "favicon-32x32": [mark, 32], "android-chrome-192x192": [mark, 192], "android-chrome-512x512": [mark, 512], "mstile-70x70": [mark, 70], "mstile-144x144": [mark, 144], "mstile-150x150": [mark, 150], "mstile-310x150": [mark, 310, 150], "mstile-310x310": [mark, 310], "apple-touch-icon": [orb, 180, 180, 0.98, "#0e131f"] };
for (const [name, args] of Object.entries(files)) write(`public/${name}.png`, await render(...args));
for (const name of Object.keys(HOUSING)) write(`design/logo/${name}-icon-1024.png`, await render(appIcon(name), 1024));

// favicon.ico holds PNGs at 16, 32 and 48
const sizes = [16, 32, 48];
const images = [];
for (const size of sizes) images.push(await render(mark, size));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(sizes[i], at);
  head.writeUInt8(sizes[i], at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(image.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
write("public/favicon.ico", Buffer.concat([head, ...images]));
await browser.close();
console.log("App icons, browser icons and favicon.ico written.");
