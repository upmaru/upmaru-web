// Writes the ExOS mark to public/products/exos as an SVG and PNGs. Run it after changing src/brand/exos.mjs.
import { writeFileSync, mkdirSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { exosSvg } from "../src/brand/exos.mjs";

const out = new URL("../public/products/exos/", import.meta.url);
mkdirSync(out, { recursive: true });
const svg = exosSvg("exos-");
writeFileSync(new URL("mark.svg", out), svg + "\n");
for (const size of [512, 180, 32]) {
  const png = new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
  writeFileSync(new URL(`mark-${size}.png`, out), png);
}
