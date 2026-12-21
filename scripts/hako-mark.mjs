// Writes the hako mark to public/products/hako as an SVG and PNGs. Run it after changing src/brand/hako.mjs.
import { writeFileSync, mkdirSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { hakoSvg } from "../src/brand/hako.mjs";

const out = new URL("../public/products/hako/", import.meta.url);
mkdirSync(out, { recursive: true });
const svg = hakoSvg("hako-");
writeFileSync(new URL("mark.svg", out), svg + "\n");
for (const size of [512, 180, 32]) {
  const png = new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
  writeFileSync(new URL(`mark-${size}.png`, out), png);
}
